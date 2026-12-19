import { useEffect, useMemo, useState } from "react";
import { useUnitProfile } from "@/lib/unitProfile";
import { supabase } from "@/integrations/supabase/client";
import { usePostingPeriod, fetchUnlockedPeriods, periodIdForDate } from "@/lib/treasurer/periods";
import PeriodPicker from "@/components/members/treasurer/PeriodPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Loader2, Check, AlertTriangle, Save, Plus } from "lucide-react";
import {
  isHostLodge,
  meetingTypeLabel,
  paymentMethodLabel,
} from "@/lib/festiveBoard";

type Meeting = {
  id: string;
  meeting_date: string;
  meeting_type: string;
  cancelled_at: string | null;
};

type AttRow = {
  meeting_id: string;
  member_id: string | null;
  visitor_lodge_name: string | null;
  attendance_status: string;
  payment_method: string | null;
  amount_pence: number | null;
  is_meeting_only: boolean | null;
};

type BookingRow = {
  id: string;
  meeting_id: string | null;
  payment_status: string;
  contact_name: string | null;
  event_label: string | null;
  paid_at: string | null;
  subtotal_pence: number | null;
  fee_pence: number | null;
  total_pence: number | null;
  stripe_fee_pence: number | null;
  stripe_net_pence: number | null;
  stripe_payment_intent_id: string | null;
  journal_entry_id: string | null;
};


type Invoice = {
  id: string;
  meeting_id: string;
  invoice_headcount: number | null;
  per_head_pence: number | null;
  override_total_pence: number | null;
  notes: string | null;
  transaction_id: string | null;
  journal_entry_id: string | null;
  invoice_number: string | null;
  invoice_date: string | null;
};


const gbp = (pence: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);

function invoiceTotalPence(inv: {
  invoice_headcount: number | null;
  per_head_pence: number | null;
  override_total_pence: number | null;
}): number | null {
  if (inv.override_total_pence != null) return inv.override_total_pence;
  if (inv.invoice_headcount != null && inv.per_head_pence != null)
    return Math.round(inv.invoice_headcount * inv.per_head_pence);
  return null;
}

function MeetingPanel({
  meeting,
  rows,
  bookings,
  invoice,
  canEdit,
  onChanged,
}: {
  meeting: Meeting;
  rows: AttRow[];
  bookings: BookingRow[];
  invoice: Invoice | null;
  canEdit: boolean;
  onChanged: () => void;
}) {

  const unit = useUnitProfile();
  const [headcount, setHeadcount] = useState("");
  const [perHead, setPerHead] = useState("");
  const [override, setOverride] = useState("");
  const [notes, setNotes] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const invoicePosting = usePostingPeriod((invoiceDate || meeting.meeting_date || "").slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    setHeadcount(invoice?.invoice_headcount != null ? String(invoice.invoice_headcount) : "");
    setPerHead(invoice?.per_head_pence != null ? (invoice.per_head_pence / 100).toFixed(2) : "");
    setOverride(invoice?.override_total_pence != null ? (invoice.override_total_pence / 100).toFixed(2) : "");
    setNotes(invoice?.notes ?? "");
    setInvoiceNumber(invoice?.invoice_number ?? "");
    setInvoiceDate(invoice?.invoice_date ?? "");
  }, [invoice]);

  // ── Portal-side dining figures (dining only, excludes meeting-only) ──
  const summary = useMemo(() => {
    const diners = rows.filter(
      (r) =>
        (r.attendance_status === "attended" || r.attendance_status === "booked") &&
        !r.is_meeting_only
    );
    let members = 0;
    let visitors = 0;
    const byMethod = new Map<string, { count: number; pence: number }>();
    let collected = 0;
    for (const r of diners) {
      if (r.member_id || isHostLodge(r.visitor_lodge_name, unit)) members += 1;
      else visitors += 1;
      const key = r.payment_method ?? "unknown";
      const cur = byMethod.get(key) ?? { count: 0, pence: 0 };
      cur.count += 1;
      cur.pence += r.amount_pence ?? 0;
      byMethod.set(key, cur);
      collected += r.amount_pence ?? 0;
    }
    return {
      total: diners.length,
      members,
      visitors,
      collected,
      byMethod: [...byMethod.entries()].sort((a, b) => b[1].count - a[1].count),
    };
  }, [rows, unit]);

  // ── Stripe side: actual charged / fees / net from the bookings ledger ──
  const stripeSummary = useMemo(() => {
    const paid = bookings.filter((b) => b.payment_status === "paid" && b.stripe_payment_intent_id);
    const refunded = bookings.filter((b) => b.payment_status === "refunded" && b.stripe_payment_intent_id);
    let charged = 0;
    let fees = 0;
    let known = 0;
    for (const b of paid) {
      charged += b.total_pence ?? 0;
      if (b.stripe_fee_pence != null) {
        fees += b.stripe_fee_pence;
        known += 1;
      }
    }
    // Stripe retains its processing fee on a refunded charge even though the
    // gross amount is returned to the payer — that fee is a real sunk cost,
    // so it must still reduce net dining income, even though the refunded
    // booking itself contributes no income or headcount.
    for (const b of refunded) {
      if (b.stripe_fee_pence != null) {
        fees += b.stripe_fee_pence;
      }
    }
    return {
      count: paid.length,
      charged,
      fees,
      net: charged - fees,
      complete: paid.length > 0 && known === paid.length,
      known,
    };
  }, [bookings]);

  const nonStripeCollected = useMemo(
    () => summary.byMethod.filter(([m]) => m !== "stripe").reduce((s, [, v]) => s + v.pence, 0),
    [summary]
  );

  const netIncome = stripeSummary.net + nonStripeCollected;

  // ── Stripe receipt ledger posting (dining bookings only: meeting_id is set) ──
  const receiptSets = useMemo(() => {
    const syncable = bookings.filter(
      (b) =>
        b.meeting_id != null &&
        b.payment_status === "paid" &&
        !!b.stripe_payment_intent_id &&
        b.stripe_fee_pence != null &&
        b.stripe_net_pence != null
    );
    return {
      syncable,
      posted: syncable.filter((b) => b.journal_entry_id != null),
      postable: syncable.filter((b) => b.journal_entry_id == null),
    };
  }, [bookings]);

  const postStripeReceipts = async () => {
    if (receiptSets.postable.length === 0) return;
    setPosting(true);
    const [{ data: u }, accounts, unlockedPeriods] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("chart_of_accounts" as any).select("id,code").in("code", ["1010", "4100", "4120", "5420"]),
      fetchUnlockedPeriods(),
    ]);
    const accRows = (accounts.data as any[]) ?? [];
    const acct = (code: string) => accRows.find((a) => a.code === code)?.id as string | undefined;
    const suspense = acct("1010");
    const diningIncome = acct("4100");
    const feeCover = acct("4120");
    const cardFees = acct("5420");
    if (!suspense || !diningIncome || !feeCover || !cardFees) {
      setPosting(false);
      toast({ title: "Accounts 1010 / 4100 / 4120 / 5420 not found", variant: "destructive" });
      return;
    }
    let ok = 0;
    let failed = 0;

    for (const b of receiptSets.postable) {
      const periodId = periodIdForDate(unlockedPeriods, (b.paid_at ?? meeting.meeting_date).slice(0, 10));
      if (!periodId) { failed += 1; continue; }
      const label = `Stripe dining receipt — ${b.contact_name ?? "Unknown"} — ${b.event_label ?? meetingTypeLabel(meeting.meeting_type)}`;
      const { data: entry, error: entryErr } = await supabase
        .from("journal_entries" as any)
        .insert({
          entry_date: (b.paid_at ?? meeting.meeting_date).slice(0, 10),
          description: label,
          source_type: "stripe_receipt",
          source_id: b.id,
          period_id: periodId,
          created_by: u.user?.id ?? null,
        })
        .select("id")
        .single();
      if (entryErr || !entry) {
        failed += 1;
        continue;
      }
      const entryId = (entry as any).id as string;
      const lines: any[] = [
        { entry_id: entryId, account_id: suspense, debit_pence: b.stripe_net_pence, credit_pence: 0, description: label },
        { entry_id: entryId, account_id: cardFees, debit_pence: b.stripe_fee_pence, credit_pence: 0, description: label },
        { entry_id: entryId, account_id: diningIncome, debit_pence: 0, credit_pence: b.subtotal_pence ?? 0, description: label },
      ];
      if ((b.fee_pence ?? 0) > 0) {
        lines.push({ entry_id: entryId, account_id: feeCover, debit_pence: 0, credit_pence: b.fee_pence, description: label });
      }
      const { error: lineErr } = await supabase.from("journal_lines" as any).insert(lines);
      if (lineErr) {
        await supabase.from("journal_entries" as any).delete().eq("id", entryId);
        failed += 1;
        continue;
      }
      const { error: linkErr } = await (supabase as any).rpc("link_booking_journal_entry", {
        _booking_id: b.id,
        _entry_id: entryId,
      });
      if (linkErr) {
        await supabase.from("journal_entries" as any).delete().eq("id", entryId);
        failed += 1;
        continue;
      }
      ok += 1;
    }

    setPosting(false);
    toast({
      title: failed === 0 ? `${ok} Stripe receipt${ok === 1 ? "" : "s"} posted to ledger` : `${ok} posted, ${failed} failed`,
      description: failed > 0 ? "Failed receipts were rolled back — check the figures balance and that the payment date falls in an unlocked period." : undefined,
      variant: failed > 0 ? "destructive" : undefined,
    });
    onChanged();
  };





  const draftTotal = useMemo(() => {
    const ov = override.trim() ? Math.round(parseFloat(override) * 100) : null;
    const hc = headcount.trim() ? parseInt(headcount, 10) : null;
    const ph = perHead.trim() ? Math.round(parseFloat(perHead) * 100) : null;
    return invoiceTotalPence({
      invoice_headcount: Number.isFinite(hc as number) ? hc : null,
      per_head_pence: Number.isFinite(ph as number) ? ph : null,
      override_total_pence: Number.isFinite(ov as number) ? ov : null,
    });
  }, [headcount, perHead, override]);

  const invHc = headcount.trim() ? parseInt(headcount, 10) : null;
  const diff = invHc != null && Number.isFinite(invHc) ? invHc - summary.total : null;
  const fullyReconciled = diff === 0 && receiptSets.postable.length === 0 && invoice?.journal_entry_id != null;

  const save = async () => {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    const payload = {
      meeting_id: meeting.id,
      invoice_headcount: headcount.trim() ? parseInt(headcount, 10) : null,
      per_head_pence: perHead.trim() ? Math.round(parseFloat(perHead) * 100) : null,
      override_total_pence: override.trim() ? Math.round(parseFloat(override) * 100) : null,
      notes: notes.trim() || null,
      invoice_number: invoiceNumber.trim() || null,
      invoice_date: invoiceDate || null,
      created_by: u.user?.id ?? null,
    };
    const { error } = await supabase
      .from("treasurer_dining_invoices" as any)
      .upsert(payload as any, { onConflict: "meeting_id" });
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "GMC invoice saved" });
    onChanged();
  };

  const postingDescription = `GMC dining invoice${invoiceNumber.trim() ? ` ${invoiceNumber.trim()}` : ""} — ${new Date(meeting.meeting_date).toLocaleDateString("en-GB")} ${meetingTypeLabel(meeting.meeting_type)}${
    invHc != null ? ` (${invHc} diners)` : ""
  }${invoiceDate ? ` — invoiced ${new Date(invoiceDate).toLocaleDateString("en-GB")}` : ""}`;

  const createTransaction = async () => {
    if (draftTotal == null || draftTotal <= 0) {
      toast({ title: "Enter the invoice figures first", variant: "destructive" });
      return;
    }
    if (!invoicePosting.periodId) {
      toast({ title: "Choose a period to post into", variant: "destructive" });
      return;
    }
    setCreating(true);
    const [{ data: u }, accounts, unlockedPeriods] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("chart_of_accounts" as any).select("id,code").in("code", ["5210", "2000"]),
      fetchUnlockedPeriods(),
    ]);

    const accRows = (accounts.data as any[]) ?? [];
    const diningAcct = accRows.find((a) => a.code === "5210")?.id;
    const creditorsAcct = accRows.find((a) => a.code === "2000")?.id;
    if (!diningAcct || !creditorsAcct) {
      setCreating(false);
      toast({ title: "Accounts 5210 / 2000 not found", variant: "destructive" });
      return;
    }

    const invoicePayload = {
      meeting_id: meeting.id,
      invoice_headcount: headcount.trim() ? parseInt(headcount, 10) : null,
      per_head_pence: perHead.trim() ? Math.round(parseFloat(perHead) * 100) : null,
      override_total_pence: override.trim() ? Math.round(parseFloat(override) * 100) : null,
      notes: notes.trim() || null,
      invoice_number: invoiceNumber.trim() || null,
      invoice_date: invoiceDate || null,
      created_by: u.user?.id ?? null,
    };

    const { data: invRow, error: invErr } = await supabase
      .from("treasurer_dining_invoices" as any)
      .upsert(invoicePayload as any, { onConflict: "meeting_id" })
      .select("id")
      .single();
    if (invErr || !invRow) {
      setCreating(false);
      toast({ title: "Couldn't save the invoice", description: invErr?.message, variant: "destructive" });
      return;
    }
    const invoiceId = (invRow as any).id as string;

    const { data: entry, error: entryErr } = await supabase
      .from("journal_entries" as any)
      .insert({
        entry_date: invoiceDate || meeting.meeting_date,
        description: postingDescription,
        source_type: "gmc_dining_invoice",
        source_id: invoiceId,
        payee: "GMC",
        period_id: invoicePosting.periodId,
        created_by: u.user?.id ?? null,
      })
      .select("id")
      .single();

    if (entryErr || !entry) {
      setCreating(false);
      toast({ title: "Couldn't post to the ledger", description: entryErr?.message, variant: "destructive" });
      return;
    }

    const entryId = (entry as any).id as string;
    const { error: lineErr } = await supabase.from("journal_lines" as any).insert([
      { entry_id: entryId, account_id: diningAcct, debit_pence: draftTotal, credit_pence: 0, description: postingDescription },
      { entry_id: entryId, account_id: creditorsAcct, debit_pence: 0, credit_pence: draftTotal, description: postingDescription },
    ]);

    if (lineErr) {
      await supabase.from("journal_entries" as any).delete().eq("id", entryId);
      setCreating(false);
      toast({ title: "Couldn't post to the ledger", description: lineErr.message, variant: "destructive" });
      return;
    }

    const { error: linkErr } = await supabase
      .from("treasurer_dining_invoices" as any)
      .upsert({ ...invoicePayload, journal_entry_id: entryId } as any, { onConflict: "meeting_id" });
    setCreating(false);
    if (linkErr) {
      toast({ title: "Posted to ledger but not linked", description: linkErr.message, variant: "destructive" });
    } else {
      toast({ title: "GMC dining invoice posted to ledger" });
    }
    onChanged();
  };

  return (
    <div className="rounded-sm border border-gold/20 bg-navy-light/30">
      <div className="flex items-center justify-between gap-2 flex-wrap px-4 py-3 border-b border-gold/15">
        <h3 className="font-serif text-gold">
          {new Date(meeting.meeting_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          <span className="text-primary-foreground/80 text-sm ml-2">{meetingTypeLabel(meeting.meeting_type)}</span>
        </h3>
        {meeting.cancelled_at ? (
          <Badge variant="outline" className="border-primary-foreground/30 text-primary-foreground/70">
            Cancelled
          </Badge>
        ) : fullyReconciled ? (
          <Badge variant="outline" className="border-emerald-500/60 text-emerald-300">
            <Check className="w-3.5 h-3.5 mr-1" /> Meeting fully reconciled
          </Badge>
        ) : (
          <Badge variant="outline" className="border-amber-500/60 text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Meeting unreconciled
          </Badge>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 p-4">
        {/* Portal side */}
        <div className="space-y-2">
          <h4 className="text-sm uppercase tracking-wider text-primary-foreground/80">Portal dining register</h4>
          <div className="text-sm text-primary-foreground">
            <span className="text-gold font-medium tabular-nums">{summary.total}</span> dining
            <span className="text-primary-foreground/80"> ({summary.members} members, {summary.visitors} visitors)</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-primary-foreground/80 border-b border-gold/15">
                <th className="py-1">Payment method</th>
                <th className="py-1 text-right">Diners</th>
                <th className="py-1 text-right">Collected</th>
              </tr>
            </thead>
            <tbody>
              {summary.byMethod.length === 0 && (
                <tr><td colSpan={3} className="py-3 text-primary-foreground/80">No dining attendees recorded.</td></tr>
              )}
              {summary.byMethod.map(([m, v]) => (
                <tr key={m} className="border-b border-gold/10">
                  <td className="py-1">{paymentMethodLabel(m)}</td>
                  <td className="py-1 text-right tabular-nums">{v.count}</td>
                  <td className="py-1 text-right tabular-nums text-gold">{gbp(v.pence)}</td>
                </tr>
              ))}
              {summary.byMethod.length > 0 && (
                <tr>
                  <td className="py-1 font-medium">Total</td>
                  <td className="py-1 text-right tabular-nums font-medium">{summary.total}</td>
                  <td className="py-1 text-right tabular-nums font-medium text-gold">{gbp(summary.collected)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* GMC invoice side */}
        <div className="space-y-3">
          <h4 className="text-sm uppercase tracking-wider text-primary-foreground/80">GMC invoice</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Invoice number — optional</Label>
              <Input aria-label="Invoice number — optional" value={invoiceNumber} disabled={!canEdit} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="e.g. GMC-2026-014" />
            </div>
            <div>
              <Label>Invoice date — optional</Label>
              <Input aria-label="Invoice date — optional" type="date" value={invoiceDate} disabled={!canEdit} onChange={(e) => setInvoiceDate(e.target.value)} />
            </div>
            <PeriodPicker label="Posting period" periods={invoicePosting.periods} value={invoicePosting.periodId} autoId={invoicePosting.autoId} onChange={invoicePosting.setPeriodId} disabled={!canEdit} />
            <div>
              <Label>Invoice headcount</Label>
              <Input aria-label="Invoice headcount" inputMode="numeric" value={headcount} disabled={!canEdit} onChange={(e) => setHeadcount(e.target.value)} placeholder="34" />
            </div>
            <div>
              <Label>Per head (£)</Label>
              <Input aria-label="Per head (£)" inputMode="decimal" value={perHead} disabled={!canEdit} onChange={(e) => setPerHead(e.target.value)} placeholder="32.00" />
            </div>
            <div className="col-span-2">
              <Label>Override total (£) — optional</Label>
              <Input aria-label="Override total (£) — optional" inputMode="decimal" value={override} disabled={!canEdit} onChange={(e) => setOverride(e.target.value)} placeholder="Leave blank for headcount × rate" />
            </div>
            <div className="col-span-2">
              <Label>Notes</Label>
              <Input aria-label="Notes" value={notes} disabled={!canEdit} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. includes 2 complimentary covers" />
            </div>
          </div>
          <div className="flex items-baseline justify-between text-sm border-t border-gold/15 pt-2">
            <span className="text-primary-foreground/70">Invoice total</span>
            <span className="text-gold font-medium tabular-nums">{draftTotal != null ? gbp(draftTotal) : "—"}</span>
          </div>

          <div className="mt-3 rounded-sm border border-gold/15 p-3 space-y-1">
            <h5 className="text-xs uppercase tracking-wider text-primary-foreground/80 mb-1">
              Stripe fee reconciliation
            </h5>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">
                Card payments charged ({stripeSummary.count})
              </span>
              <span className="tabular-nums text-primary-foreground">{gbp(stripeSummary.charged)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">
                Less actual Stripe fees
                {stripeSummary.count > 0 && !stripeSummary.complete && (
                  <span className="text-amber-300"> ({stripeSummary.known}/{stripeSummary.count} recorded)</span>
                )}
              </span>
              <span className="tabular-nums text-red-300">−{gbp(stripeSummary.fees)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">Net received from card</span>
              <span className="tabular-nums text-primary-foreground">{gbp(stripeSummary.net)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">Other methods collected</span>
              <span className="tabular-nums text-primary-foreground">{gbp(nonStripeCollected)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm border-t border-gold/15 pt-1">
              <span className="text-primary-foreground/70">Total dining income, net of fees</span>
              <span className="tabular-nums text-gold font-medium">{gbp(netIncome)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">GMC invoice obligation</span>
              <span className="tabular-nums text-primary-foreground">{draftTotal != null ? gbp(draftTotal) : "—"}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-primary-foreground/70">Residual</span>
              <span
                className={`tabular-nums font-medium ${
                  draftTotal == null
                    ? "text-primary-foreground"
                    : netIncome - draftTotal >= 0
                      ? "text-emerald-300"
                      : "text-red-300"
                }`}
              >
                {draftTotal != null
                  ? `${netIncome - draftTotal >= 0 ? "+" : "−"}${gbp(Math.abs(netIncome - draftTotal))}`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="mt-3 rounded-sm border border-gold/15 p-3 space-y-2">
            <h5 className="text-xs uppercase tracking-wider text-primary-foreground/80">Stripe receipts in the ledger</h5>
            <div className="text-sm text-primary-foreground/70">
              <span className="tabular-nums text-primary-foreground">{receiptSets.posted.length}</span> of{" "}
              <span className="tabular-nums text-primary-foreground">{receiptSets.syncable.length}</span> Stripe receipts posted to ledger
            </div>
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                className="min-h-11 sm:min-h-0"
                disabled={posting || receiptSets.postable.length === 0}
                onClick={postStripeReceipts}
              >
                {posting ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />} Post Stripe receipts to ledger
              </Button>
            )}
          </div>





          {canEdit && (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" className="bg-gold text-navy hover:bg-gold/90 min-h-11 sm:min-h-0" disabled={saving} onClick={save}>
                {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save invoice
              </Button>
              {invoice?.journal_entry_id ? (
                <span className="inline-flex items-center text-sm text-emerald-300">
                  <Check className="w-4 h-4 mr-1" />
                  Posted to ledger — Dr GMC Dining Invoice {draftTotal != null ? gbp(draftTotal) : "—"} / Cr Creditors{" "}
                  {draftTotal != null ? gbp(draftTotal) : "—"}
                </span>
              ) : (
                <Button size="sm" variant="outline" className="min-h-11 sm:min-h-0" disabled={creating} onClick={createTransaction}>
                  {creating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />} Create GMC dining transaction
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DiningReconciliationTab({
  canEdit,
}: {
  canEdit: boolean;
}) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [rows, setRows] = useState<AttRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCancelled, setShowCancelled] = useState(false);

  const load = async () => {
    setLoading(true);
    const [m, a, i, b] = await Promise.all([
      supabase.from("festive_board_meetings" as any).select("id,meeting_date,meeting_type,cancelled_at").order("meeting_date", { ascending: false }),
      supabase.from("festive_board_attendance" as any).select("meeting_id,member_id,visitor_lodge_name,attendance_status,payment_method,amount_pence,is_meeting_only"),
      supabase.from("treasurer_dining_invoices" as any).select("*"),
      supabase.from("bookings" as any).select("id,meeting_id,payment_status,contact_name,event_label,paid_at,subtotal_pence,fee_pence,total_pence,stripe_fee_pence,stripe_net_pence,stripe_payment_intent_id,journal_entry_id"),
    ]);
    if (!m.error) setMeetings((m.data as unknown as Meeting[]) ?? []);
    if (!a.error) setRows((a.data as unknown as AttRow[]) ?? []);
    if (!i.error) setInvoices((i.data as unknown as Invoice[]) ?? []);
    if (!b.error) setBookings((b.data as unknown as BookingRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const byMeeting = useMemo(() => {
    const map = new Map<string, AttRow[]>();
    for (const r of rows) {
      const arr = map.get(r.meeting_id) ?? [];
      arr.push(r);
      map.set(r.meeting_id, arr);
    }
    return map;
  }, [rows]);

  const bookingsByMeeting = useMemo(() => {
    const map = new Map<string, BookingRow[]>();
    for (const b of bookings) {
      if (!b.meeting_id) continue;
      const arr = map.get(b.meeting_id) ?? [];
      arr.push(b);
      map.set(b.meeting_id, arr);
    }
    return map;
  }, [bookings]);


  const invMap = useMemo(() => new Map(invoices.map((i) => [i.meeting_id, i])), [invoices]);

  const hasMeetingRecords = (meeting: Meeting) =>
    (byMeeting.get(meeting.id)?.length ?? 0) > 0 ||
    (bookingsByMeeting.get(meeting.id)?.length ?? 0) > 0 ||
    invMap.has(meeting.id);
  const hiddenCancelledMeetings = meetings.filter((meeting) => meeting.cancelled_at && !hasMeetingRecords(meeting));
  const visibleMeetings = meetings.filter(
    (meeting) => !meeting.cancelled_at || hasMeetingRecords(meeting) || showCancelled
  );

  if (loading) {
    return <p className="text-primary-foreground/80"><Loader2 className="w-4 h-4 mr-1 inline animate-spin" /> Loading…</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-primary-foreground/80">
        Dining headcounts are derived from the Festive Board Register (booked or attended, dining only — meeting-only attendees are excluded).
        Enter the GMC invoice figures to check them against the register and post the invoice to the ledger.
      </p>
      {hiddenCancelledMeetings.length > 0 && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-pressed={showCancelled}
          className="min-h-11 sm:min-h-0"
          onClick={() => setShowCancelled((current) => !current)}
        >
          Show cancelled meetings ({hiddenCancelledMeetings.length})
        </Button>
      )}
      {visibleMeetings.length === 0 && <p className="text-primary-foreground/80">No Festive Board meetings recorded.</p>}
      {visibleMeetings.map((m) => (
        <MeetingPanel
          key={m.id}
          meeting={m}
          rows={byMeeting.get(m.id) ?? []}
          bookings={bookingsByMeeting.get(m.id) ?? []}
          invoice={invMap.get(m.id) ?? null}

          canEdit={canEdit}
          onChanged={load}
        />
      ))}
    </div>
  );
}
