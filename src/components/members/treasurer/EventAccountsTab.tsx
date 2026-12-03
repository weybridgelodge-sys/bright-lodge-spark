import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, FileDown, ChevronDown, ChevronRight, Pencil } from "lucide-react";
import autoTable from "jspdf-autotable";
import { reportPdfDoc, reportSection, measureTableHeight, drawTracedTable, INK, GOLD, NAVY, MUTED } from "@/lib/treasurer/reports";
import { saveJsPdfToDevice, saveText } from "@/lib/nativeDownload";
import { Link } from "react-router-dom";
import { eventActuals, eventTieOut, defaultTicketPlan, hasReceipts, receivedSplit } from "@/lib/treasurer/eventTieOut";
import EventBalancesPanel from "@/components/members/treasurer/EventBalancesPanel";
import { attendeeTypeCounts, buildAttendeeRows, buildChildrenGiftRows, childAgeError, countedGuests, countsForHeadcount, amountDue, lodgeDisplay, paidTicketTotal, pdfSafe, reportGroup, statusLabel } from "@/lib/treasurer/eventBookingReport";
import { guestRequestsPreview } from "@/lib/guestRequests";
import { unitTitle, useUnitProfile } from "@/lib/unitProfile";

export const NO_COSTS_NOTE = "Income less fees so far; no costs have been posted yet.";

const money = (pence: number) =>
  `${pence < 0 ? "-" : ""}£${(Math.abs(pence) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const toPence = (v: string) => Math.round(parseFloat(v || "0") * 100) || 0;
const fromPence = (p: number) => (p / 100).toFixed(2);

const METHODS = ["stripe", "bank_transfer", "cash"] as const;
const STATUSES = ["planning", "active", "closed"] as const;

type PreOrder = { booking_id: string; name_snapshot: string; quantity: number; line_total_pence: number };
type EventDraft = { id?: string; name: string; event_date: string; status: string };
const blankEventDraft = (): EventDraft => ({ name: "", event_date: new Date().toISOString().slice(0, 10), status: "planning" });
const eventToDraft = (e: EventAccount): EventDraft => ({ id: e.id, name: e.name, event_date: e.event_date, status: e.status });

export type EventAccount = { id: string; name: string; event_date: string; status: string; promote_publicly?: boolean; [k: string]: any };
type LineType = "income" | "expense";
type BudgetLine = {
  id: string; event_id: string; category: string; planned_pence: number;
  unit_cost_pence: number | null; quantity: number | null; line_type: LineType;
  system_key?: "ticket_sales" | "fee_contributions" | "stripe_fees" | "pre_orders" | null;
};
const SYSTEM_LINE_NOTE: Record<string, string> = {
  ticket_sales: "Actual = ticket money received (full payments, deposits and balances)",
  pre_orders: "Actual = drinks and vouchers share of money received",
  fee_contributions: "Actual = processing-fee contributions received",
  stripe_fees: "Actual = real Stripe fees (incl. refund/dispute fees)",
};
type Payout = { id: string; stripe_payout_id: string; amount_pence: number; arrival_date: string; status: string };
type Allocation = { id: string; payout_id: string; event_id: string; amount_pence: number };
type BudgetMode = "total" | "perHead";
const lineMode = (l: BudgetLine): BudgetMode => (l.unit_cost_pence != null && l.quantity != null ? "perHead" : "total");
type Booking = {
  id: string; event_id: string; payer_name: string; ticket_count: number; is_placeholder: boolean;
  deposit_pence: number; deposit_paid: boolean; deposit_method: string | null;
  balance_pence: number; balance_paid: boolean; balance_method: string | null; notes: string | null;
  reference?: string | null; payment_method?: string | null; payment_status?: string | null; source?: string | null; created_at?: string | null;
  contact_email?: string | null; lodge_label?: string | null; guest_requests?: string | null;
  subtotal_pence?: number | null; fee_pence?: number | null; total_pence?: number | null;
  stripe_payment_intent_id?: string | null; stripe_fee_pence?: number | null; stripe_other_fees_pence?: number | null;
  payment_plan?: string | null; amount_paid_pence?: number | null; balance_due_pence?: number | null; balance_due_date?: string | null;
  fees_paid_pence?: number | null; refunded_pence?: number | null; items_subtotal_pence?: number | null;
};
type Guest = {
  id: string; booking_id: string; name: string | null; seating_preference: string | null;
  menu_choice: string | null; allergies: string | null; wine_preorder: string | null;
  is_female: boolean; is_vip: boolean;
  age?: number | null; is_child?: boolean | null;
};
type ActualLine = {
  event_id: string; debit_pence: number; credit_pence: number; description: string | null;
  chart_of_accounts: { code: string; name: string; account_type: string } | null;
};

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-gold/20 bg-navy-light/30 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="font-serif text-gold text-base">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function EventAccountsTab({ canEdit }: { canEdit: boolean }) {
  const [events, setEvents] = useState<EventAccount[]>([]);
  const [eventId, setEventId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [budget, setBudget] = useState<BudgetLine[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [actuals, setActuals] = useState<ActualLine[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [allocDraft, setAllocDraft] = useState<Record<string, string>>({});
  const [stripeBalance, setStripeBalance] = useState<{ available_pence: number; pending_pence: number; checked_at: string } | null>(null);
  const [balanceBusy, setBalanceBusy] = useState(false);
  const [feesBusy, setFeesBusy] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [preOrders, setPreOrders] = useState<PreOrder[]>([]);

  const [eventDialog, setEventDialog] = useState(false);
  const [eventDraft, setEventDraft] = useState<EventDraft>(blankEventDraft());

  const [bookingDialog, setBookingDialog] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<any>(null);

  const [guestDialog, setGuestDialog] = useState(false);
  const [guestDraft, setGuestDraft] = useState<any>(null);

  const [newCategory, setNewCategory] = useState("");
  const [newPlanned, setNewPlanned] = useState("0.00");
  const [newMode, setNewMode] = useState<BudgetMode>("total");
  const [newLineType, setNewLineType] = useState<LineType>("expense");
  const [newUnitCost, setNewUnitCost] = useState("0.00");
  const [newQuantity, setNewQuantity] = useState("1");

  const loadEvents = useCallback(async () => {
    const { data, error } = await supabase
      .from("event_accounts" as any)
      .select("*")
      .order("event_date", { ascending: false });
    if (error) toast({ title: "Could not load events", description: error.message, variant: "destructive" });
    const rows = ((data as any[]) ?? []) as EventAccount[];
    setEvents(rows);
    const wanted = new URLSearchParams(window.location.search).get("event");
    setEventId((cur) => cur || (wanted && rows.some((r) => r.id === wanted) ? wanted : rows[0]?.id) || "");
    setLoading(false);
  }, []);

  const loadEventData = useCallback(async (id: string) => {
    if (!id) { setBudget([]); setBookings([]); setGuests([]); setActuals([]); return; }
    const [b, bk, ac, po, al] = await Promise.all([
      supabase.from("event_budget_lines" as any).select("*").eq("event_id", id).order("category"),
      supabase.from("event_bookings" as any).select("*").eq("event_id", id).order("payer_name"),
      supabase
        .from("journal_lines" as any)
        .select("event_id,debit_pence,credit_pence,description,chart_of_accounts(code,name,account_type)")
        .eq("event_id", id),
      supabase.from("event_stripe_payouts" as any).select("*").order("arrival_date", { ascending: false }).limit(200),
      supabase.from("event_payout_allocations" as any).select("*"),
    ]);
    setPayouts(((po.data as any[]) ?? []) as Payout[]);
    setAllocations(((al.data as any[]) ?? []) as Allocation[]);
    const bookingRows = ((bk.data as any[]) ?? []) as Booking[];
    // Manual (cash/cheque) payment rows count as cash even on a card/Pay by Bank booking.
    if (bookingRows.length) {
      const { data: pays } = await supabase.from("event_booking_payments" as any)
        .select("booking_id,method,status,amount_pence,refunded_pence").in("booking_id", bookingRows.map((r: any) => r.id)).eq("method", "manual");
      const manual: Record<string, number> = {};
      for (const p of (pays as any[]) ?? []) if (p.status === "paid" || p.status === "refunded") manual[p.booking_id] = (manual[p.booking_id] ?? 0) + Math.max(0, p.amount_pence - (p.refunded_pence ?? 0));
      for (const r of bookingRows as any[]) r.manual_received_pence = manual[r.id] ?? 0;
    }
    setBudget(((b.data as any[]) ?? []) as BudgetLine[]);
    setBookings(bookingRows);
    setActuals(((ac.data as any[]) ?? []) as ActualLine[]);
    if (bookingRows.length) {
      const { data: g } = await supabase
        .from("event_guests" as any)
        .select("*")
        .in("booking_id", bookingRows.map((r) => r.id));
      setGuests(((g as any[]) ?? []) as Guest[]);
      const { data: it } = await supabase.from("event_booking_items" as any)
        .select("booking_id,name_snapshot,quantity,line_total_pence").in("booking_id", bookingRows.map((r) => r.id)).order("created_at");
      setPreOrders(((it as any[]) ?? []) as PreOrder[]);
    } else { setGuests([]); setPreOrders([]); }
  }, []);

  useEffect(() => { loadEvents(); }, [loadEvents]);
  useEffect(() => { loadEventData(eventId); }, [eventId, loadEventData]);

  const event = events.find((e) => e.id === eventId) ?? null;
  const unit = useUnitProfile();

  // ─── Derived: catering rollup (always computed, never stored) ─────────────
  // Headcount/catering exclude lapsed, cancelled and expired bookings with no money (reportGroup "hidden") and refunded bookings.
  const countedBookings = useMemo(() => bookings.filter((b) => countsForHeadcount(b)), [bookings]);
  const headGuests = useMemo(() => countedGuests(guests, bookings), [guests, bookings]);
  const excludedCount = bookings.length - countedBookings.length;
  const rollup = useMemo(() => {
    const menu = new Map<string, number>();
    const wine = new Map<string, number>();
    for (const g of headGuests) {
      const m = (g.menu_choice || "").trim() || "Not chosen";
      menu.set(m, (menu.get(m) ?? 0) + 1);
      const w = (g.wine_preorder || "").trim() || "None";
      wine.set(w, (wine.get(w) ?? 0) + 1);
    }
    const sort = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return { menu: sort(menu), wine: sort(wine) };
  }, [headGuests]);

  const ticketTotal = countedBookings.reduce((s, b) => s + (b.ticket_count ?? 0), 0);
  const namedGuests = headGuests.filter((g) => (g.name || "").trim()).length;

  // ─── Derived: planning-stage budget totals (no ledger involvement) ────────
  const incomeLines = useMemo(() => budget.filter((b) => b.line_type === "income"), [budget]);
  const expenseLines = useMemo(() => budget.filter((b) => b.line_type !== "income"), [budget]);
  const plannedIncomeTotal = incomeLines.reduce((s, b) => s + b.planned_pence, 0);
  const plannedExpenseTotal = expenseLines.reduce((s, b) => s + b.planned_pence, 0);
  const projectedResult = plannedIncomeTotal - plannedExpenseTotal;

  // ─── Derived: budget vs actual ────────────────────────────────────────────
  const byAccount = useCallback((type: "expense" | "income") => {
    const m = new Map<string, { code: string; name: string; pence: number }>();
    for (const l of actuals) {
      const a = l.chart_of_accounts;
      if (!a || a.account_type !== type) continue;
      const cur = m.get(a.code) ?? { code: a.code, name: a.name, pence: 0 };
      cur.pence += type === "expense"
        ? (l.debit_pence ?? 0) - (l.credit_pence ?? 0)
        : (l.credit_pence ?? 0) - (l.debit_pence ?? 0);
      m.set(a.code, cur);
    }
    return [...m.values()].sort((a, b) => a.code.localeCompare(b.code));
  }, [actuals]);

  const expenseByAccount = useMemo(() => byAccount("expense"), [byAccount]);
  const incomeByAccount = useMemo(() => byAccount("income"), [byAccount]);

  // Fixed lines: actuals from paid bookings and real Stripe fees, never from lodge income accounts.
  const bookingActuals = useMemo(() => eventActuals(bookings), [bookings]);

  const budgetVsActual = useMemo(() => {
    const usedExpense = new Set<string>();
    const usedIncome = new Set<string>();
    const build = (lines: BudgetLine[], accounts: typeof expenseByAccount, used: Set<string>) =>
      lines.map((bl) => {
        if (bl.system_key) {
          const actual = bl.system_key === "ticket_sales" ? bookingActuals.ticketSales
            : bl.system_key === "pre_orders" ? bookingActuals.preOrders
            : bl.system_key === "fee_contributions" ? bookingActuals.feeContributions : bookingActuals.stripeFees;
          const variance = bl.line_type === "income" ? actual - bl.planned_pence : bl.planned_pence - actual;
          return { key: bl.id, category: bl.category, planned: bl.planned_pence, actual, variance };
        }
        const cat = bl.category.trim().toLowerCase();
        let actual = 0;
        for (const acc of accounts) {
          const hay = `${acc.name}`.toLowerCase();
          if (cat && (hay.includes(cat) || cat.includes(hay))) { actual += acc.pence; used.add(acc.code); }
        }
        // Expense: under budget is good. Income: over budget is good.
        const variance = bl.line_type === "income" ? actual - bl.planned_pence : bl.planned_pence - actual;
        return { key: bl.id, category: bl.category, planned: bl.planned_pence, actual, variance };
      });
    const expenseRows = build(expenseLines, expenseByAccount, usedExpense);
    const incomeRows = build(incomeLines, incomeByAccount, usedIncome);
    return {
      expenseRows,
      incomeRows,
      unmatchedExpense: expenseByAccount.filter((a) => !usedExpense.has(a.code)),
      unmatchedIncome: incomeByAccount.filter((a) => !usedIncome.has(a.code)),
    };
  }, [expenseLines, incomeLines, expenseByAccount, incomeByAccount, bookingActuals]);

  
  const actualExpenseTotal = budgetVsActual.expenseRows.reduce((s, r) => s + r.actual, 0) + budgetVsActual.unmatchedExpense.reduce((s, a) => s + a.pence, 0);
  // Expense actual on the Stripe-fees system line(s); the PDF note shows when nothing else is posted.
  const stripeFeeExpense = expenseLines.some((l) => l.system_key === "stripe_fees") ? bookingActuals.stripeFees * expenseLines.filter((l) => l.system_key === "stripe_fees").length : 0;
  const noCostsYet = actualExpenseTotal - stripeFeeExpense === 0;
  const owningLodge = unitTitle(unit);
  const lodgeOf = (b: Booking) => lodgeDisplay(b.lodge_label, (event as any)?.hosting_lodges, owningLodge);
  const actualIncomeTotal = budgetVsActual.incomeRows.reduce((s, r) => s + r.actual, 0) + budgetVsActual.unmatchedIncome.reduce((s, a) => s + a.pence, 0);

  // ─── Derived: event reconciliation ────────────────────────────────────────
  const expectedIncome = bookings.reduce(
    (s, b) => s + (b.deposit_paid ? b.deposit_pence : 0) + (b.balance_paid ? b.balance_pence : 0), 0);
  // Processing-fee contributions on event bookings, shown apart from ticket money (held for others, 2300).
  const feeCoverReceived = bookings.reduce((s, b) => s + (b.balance_paid ? (b.fee_pence ?? 0) : 0), 0);
  const invoicedTotal = bookings.reduce((s, b) => s + b.deposit_pence + b.balance_pence, 0);
  const bankedForEvent = useMemo(
    () => actuals
      .filter((l) => l.chart_of_accounts?.code === "1000")
      .reduce((s, l) => s + (l.debit_pence ?? 0) - (l.credit_pence ?? 0), 0),
    [actuals]);
  const gap = expectedIncome - bankedForEvent;
  const eventAllocations = allocations.filter((a) => a.event_id === eventId);
  const payoutsAllocated = eventAllocations.reduce((s, a) => s + a.amount_pence, 0);
  const tie = useMemo(() => eventTieOut(
    bookings,
    actuals.map((l) => ({ account_code: l.chart_of_accounts?.code, debit_pence: l.debit_pence, credit_pence: l.credit_pence })),
    payoutsAllocated,
  ), [bookings, actuals, payoutsAllocated]);
  const cashBookings = bookings.filter((b) => hasReceipts(b) && receivedSplit(b).cash > 0);
  const allocatedByPayout = (pid: string) => allocations.filter((a) => a.payout_id === pid).reduce((s, a) => s + a.amount_pence, 0);

  const allocatePayout = async (p: Payout) => {
    const amt = toPence(allocDraft[p.id] ?? fromPence(p.amount_pence - allocatedByPayout(p.id)));
    if (amt <= 0) { toast({ title: "Enter an amount", variant: "destructive" }); return; }
    const existing = eventAllocations.find((a) => a.payout_id === p.id);
    const { error } = existing
      ? await supabase.from("event_payout_allocations" as any).update({ amount_pence: amt }).eq("id", existing.id)
      : await supabase.from("event_payout_allocations" as any).insert({ payout_id: p.id, event_id: eventId, amount_pence: amt });
    if (error) { toast({ title: "Could not allocate", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Payout allocated" });
    loadEventData(eventId);
  };
  const removeAllocation = async (id: string) => {
    const { error } = await supabase.from("event_payout_allocations" as any).delete().eq("id", id);
    if (error) toast({ title: "Could not remove", description: error.message, variant: "destructive" });
    else loadEventData(eventId);
  };
  const checkStripeBalance = async () => {
    setBalanceBusy(true);
    const { data, error } = await supabase.functions.invoke("events-stripe-balance", { body: {} });
    setBalanceBusy(false);
    if (error || (data as any)?.error) { toast({ title: "Could not read Stripe balance", description: (data as any)?.error ?? error?.message, variant: "destructive" }); return; }
    setStripeBalance(data as any);
  };
  const refreshStripeFees = async () => {
    setFeesBusy(true);
    const { data, error } = await supabase.functions.invoke("events-backfill-fees", { body: { event_id: eventId } });
    setFeesBusy(false);
    if (error || (data as any)?.error) { toast({ title: "Could not refresh fees", description: (data as any)?.error ?? error?.message, variant: "destructive" }); return; }
    toast({ title: `Stripe fees updated for ${(data as any).updated} of ${(data as any).checked} booking(s)` });
    loadEventData(eventId);
  };

  // ─── Mutations ────────────────────────────────────────────────────────────
  const saveEvent = async () => {
    if (!eventDraft.name.trim()) { toast({ title: "Enter an event name", variant: "destructive" }); return; }
    const payload = { name: eventDraft.name.trim(), event_date: eventDraft.event_date, status: eventDraft.status };
    const { data, error } = eventDraft.id
      ? await supabase.from("event_accounts" as any).update(payload).eq("id", eventDraft.id).select("id").maybeSingle()
      : await supabase.from("event_accounts" as any).insert(payload).select("id").maybeSingle();
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    setEventDialog(false);
    await loadEvents();
    if (!eventDraft.id && (data as any)?.id) setEventId((data as any).id);
    toast({ title: "Event saved" });
  };

  const markPaid = async (b: Booking) => {
    if (!window.confirm(`Mark ${b.reference || b.payer_name} as paid (cash, cheque or other exception)?`)) return;
    const { error } = await supabase.from("event_bookings" as any)
      .update({ payment_status: "paid", balance_paid: true, balance_method: "manual", payment_method: "manual", paid_at: new Date().toISOString() })
      .eq("id", b.id);
    if (error) { toast({ title: "Could not mark paid", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Booking marked paid" });
    await loadEventData(eventId);
  };

  const addBudgetLine = async () => {
    if (!newCategory.trim()) { toast({ title: "Enter a category", variant: "destructive" }); return; }
    const unit = toPence(newUnitCost);
    const qty = Math.max(0, Math.round(parseFloat(newQuantity || "0") || 0));
    const base = { event_id: eventId, category: newCategory.trim(), line_type: newLineType };
    const payload = newMode === "perHead"
      ? { ...base, unit_cost_pence: unit, quantity: qty, planned_pence: unit * qty }
      : { ...base, planned_pence: toPence(newPlanned), unit_cost_pence: null, quantity: null };
    const { error } = await supabase.from("event_budget_lines" as any).insert(payload);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    setNewCategory(""); setNewPlanned("0.00"); setNewMode("total"); setNewUnitCost("0.00"); setNewQuantity("1");
    loadEventData(eventId);
  };

  const updateBudgetLine = async (id: string, patch: Partial<BudgetLine>) => {
    setBudget((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    const { error } = await supabase.from("event_budget_lines" as any).update(patch).eq("id", id);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
  };

  // Switch a line between Total and Per head modes, keeping planned_pence coherent.
  const setBudgetLineMode = (l: BudgetLine, mode: BudgetMode) => {
    if (mode === "perHead") {
      const unit = l.planned_pence;
      const quantity = 1;
      updateBudgetLine(l.id, { unit_cost_pence: unit, quantity, planned_pence: unit * quantity });
    } else {
      updateBudgetLine(l.id, { unit_cost_pence: null, quantity: null });
    }
  };

  // Per-head line edit: recalculate planned_pence from unit × quantity and save both.
  const updatePerHead = (l: BudgetLine, unitPence: number, qty: number) => {
    updateBudgetLine(l.id, { unit_cost_pence: unitPence, quantity: qty, planned_pence: unitPence * qty });
  };

  const deleteBudgetLine = async (id: string) => {
    const { error } = await supabase.from("event_budget_lines" as any).delete().eq("id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else loadEventData(eventId);
  };

  const openBooking = (b?: Booking) => {
    setBookingDraft(b
      ? { ...b, deposit: fromPence(b.deposit_pence), balance: fromPence(b.balance_pence) }
      : {
          event_id: eventId, payer_name: "", ticket_count: 1, is_placeholder: false,
          deposit: "0.00", deposit_paid: false, deposit_method: "bank_transfer",
          balance: "0.00", balance_paid: false, balance_method: "bank_transfer", notes: "",
        });
    setBookingDialog(true);
  };

  const saveBooking = async () => {
    const d = bookingDraft;
    if (!d?.payer_name?.trim()) { toast({ title: "Enter the payer's name", variant: "destructive" }); return; }
    const payload = {
      event_id: eventId,
      payer_name: d.payer_name.trim(),
      ticket_count: Math.max(0, Number(d.ticket_count) || 0),
      is_placeholder: !!d.is_placeholder,
      deposit_pence: toPence(d.deposit),
      deposit_paid: !!d.deposit_paid,
      deposit_method: d.deposit_method || null,
      balance_pence: toPence(d.balance),
      balance_paid: !!d.balance_paid,
      balance_method: d.balance_method || null,
      notes: (d.notes || "").trim() || null,
    };
    const { error } = d.id
      ? await supabase.from("event_bookings" as any).update(payload).eq("id", d.id)
      : await supabase.from("event_bookings" as any).insert(payload);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    setBookingDialog(false);
    loadEventData(eventId);
    toast({ title: "Booking saved" });
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("Delete this booking and its guests?")) return;
    const { error } = await supabase.from("event_bookings" as any).delete().eq("id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else loadEventData(eventId);
  };

  const openGuest = (bookingId: string, g?: Guest) => {
    setGuestDraft(g ? { ...g } : {
      booking_id: bookingId, name: "", seating_preference: "", menu_choice: "", allergies: "", wine_preorder: "",
      is_female: false, is_vip: false, is_child: false, age: null,
    });
    setGuestDialog(true);
  };

  const saveGuest = async () => {
    const d = guestDraft;
    const ageError = childAgeError(!!d.is_child, d.age);
    if (ageError) { toast({ title: ageError, variant: "destructive" }); return; }
    const payload = {
      booking_id: d.booking_id,
      name: (d.name || "").trim() || null,
      seating_preference: (d.seating_preference || "").trim() || null,
      menu_choice: (d.menu_choice || "").trim() || null,
      allergies: (d.allergies || "").trim() || null,
      wine_preorder: (d.wine_preorder || "").trim() || null,
      is_female: !!d.is_female,
      is_vip: !!d.is_vip,
      is_child: !!d.is_child,
      age: d.is_child ? Number(d.age) : null,
    };
    const { error } = d.id
      ? await supabase.from("event_guests" as any).update(payload).eq("id", d.id)
      : await supabase.from("event_guests" as any).insert(payload);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    setGuestDialog(false);
    loadEventData(eventId);
  };

  const toggleGuestFlag = async (g: Guest, field: "is_female" | "is_vip") => {
    setGuests((gs) => gs.map((x) => (x.id === g.id ? { ...x, [field]: !g[field] } : x)));
    const { error } = await supabase.from("event_guests" as any).update({ [field]: !g[field] }).eq("id", g.id);
    if (error) {
      setGuests((gs) => gs.map((x) => (x.id === g.id ? { ...x, [field]: g[field] } : x)));
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    }
  };

  // ─── CSV (PerfectTablePlan-compatible) ───────────────────────────────────
  const csvCell = (v: string | null | undefined) => {
    const s = v ?? "";
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const exportCsv = async () => {
    if (!event) return;
    const bookingById = new Map(bookings.map((b) => [b.id, b]));
    const rows = countedGuests(guests, bookings)
      .filter((g) => (g.name || "").trim())
      .map((g) => {
        const b = bookingById.get(g.booking_id);
        const notes = [
          g.wine_preorder?.trim() ? `Wine: ${g.wine_preorder.trim()}` : "",
          g.seating_preference?.trim() ? `Seating: ${g.seating_preference.trim()}` : "",
        ].filter(Boolean).join("; ");
        return [
          g.name!.trim(),
          b?.payer_name ?? "",
          g.menu_choice ?? "",
          g.allergies ?? "",
          g.is_female ? "F" : "M",
          g.is_vip ? "Y" : "",
          notes,
        ].map(csvCell).join(",");
      });
    if (!rows.length) { toast({ title: "No named guests to export yet" }); return; }
    const header = "Name,Group,Meal,Special req.,Gender,VIP,Notes";
    await saveText([header, ...rows].join("\r\n"), `event-account-${event.name.toLowerCase().replace(/\s+/g, "-")}.csv`);
    toast({ title: `Exported ${rows.length} guest${rows.length === 1 ? "" : "s"} to CSV` });
  };

  const deleteGuest = async (id: string) => {
    const { error } = await supabase.from("event_guests" as any).delete().eq("id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else loadEventData(eventId);
  };

  const toggleExpanded = (id: string) =>
    setExpanded((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  // ─── PDF ──────────────────────────────────────────────────────────────────
  const exportPdf = async () => {
    if (!event) return;
    const { doc, pageW, margin, startY, finish } = await reportPdfDoc(
      `Event Account — ${event.name}`,
      `Event date: ${new Date(event.event_date).toLocaleDateString("en-GB")}`,
    );
    
    const tableStyle = {
      margin: { top: margin, left: margin, right: margin, bottom: 60 },
      styles: { font: "helvetica" as const, fontSize: 9, cellPadding: 5, textColor: INK, lineColor: [220, 215, 200] as [number, number, number], lineWidth: 0.4 },
      headStyles: { fillColor: GOLD, textColor: NAVY, fontStyle: "bold" as const },
      footStyles: { fillColor: [250, 247, 238] as [number, number, number], textColor: INK, fontStyle: "bold" as const },
      alternateRowStyles: { fillColor: [250, 247, 238] as [number, number, number] },
      theme: "grid" as const,
      columnStyles: { 0: { cellWidth: 200 }, 1: { halign: "right" as const }, 2: { halign: "right" as const }, 3: { halign: "right" as const } },
    };

    // Planning stage — intentions only, nothing from the ledger.
    const _t0 = {
      head: [["Planned income", "", "", "Amount"]],
      body: incomeLines.length
        ? incomeLines.map((l) => [l.category, l.quantity != null ? `${money(l.unit_cost_pence ?? 0)} × ${l.quantity}` : "Total", "", money(l.planned_pence)])
        : [["No planned income lines", "", "", money(0)]],
      foot: [[{ content: "Total planned income", colSpan: 3 }, money(plannedIncomeTotal)]],
      ...tableStyle,
    };
    // Heading travels with its table (measured first).
    let y = reportSection(doc, pageW, margin, startY, "Budget plan (planning stage — not actual money)", measureTableHeight(doc, _t0));
    drawTracedTable(doc, { ..._t0, startY: y });
    y = (doc as any).lastAutoTable.finalY + 12;
    autoTable(doc, {
      startY: y,
      head: [["Planned expenditure", "", "", "Amount"]],
      body: expenseLines.length
        ? expenseLines.map((l) => [l.category, l.quantity != null ? `${money(l.unit_cost_pence ?? 0)} × ${l.quantity}` : "Total", "", money(l.planned_pence)])
        : [["No planned expenditure lines", "", "", money(0)]],
      foot: [
        [{ content: "Total planned expenditure", colSpan: 3 }, money(plannedExpenseTotal)],
        [{ content: projectedResult >= 0 ? "PROJECTED SURPLUS" : "PROJECTED DEFICIT", colSpan: 3 }, money(Math.abs(projectedResult))],
      ],
      ...tableStyle,
    });
    y = (doc as any).lastAutoTable.finalY + 8;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      "Projected figures above are the plan only. Actual money is shown in Budget vs Actual and Reconciliation below.",
      margin, y,
    );
    y += 22;

    const _t1 = {
      head: [["Income category", "Planned", "Actual", "Variance"]],
      body: budgetVsActual.incomeRows.length
        ? budgetVsActual.incomeRows.map((r) => [r.category, money(r.planned), money(r.actual), money(r.variance)])
        : [["No income budget lines", money(0), money(actualIncomeTotal), money(0)]],
      foot: [["Total income", money(plannedIncomeTotal), money(actualIncomeTotal), money(actualIncomeTotal - plannedIncomeTotal)]],
      ...tableStyle,
    };
    // Heading travels with its table (measured first).
    y = reportSection(doc, pageW, margin, y, "Budget vs Actual (posted to the ledger)", measureTableHeight(doc, _t1));
    drawTracedTable(doc, { ..._t1, startY: y });
    y = (doc as any).lastAutoTable.finalY + 12;
    autoTable(doc, {
      startY: y,
      head: [["Expense category", "Planned", "Actual", "Variance"]],
      body: budgetVsActual.expenseRows.length
        ? budgetVsActual.expenseRows.map((r) => [r.category, money(r.planned), money(r.actual), money(r.variance)])
        : [["No expense budget lines", money(0), money(actualExpenseTotal), money(0)]],
      foot: [
        ["Total expenditure", money(plannedExpenseTotal), money(actualExpenseTotal), money(plannedExpenseTotal - actualExpenseTotal)],
        ["Actual result to date", money(projectedResult), money(actualIncomeTotal - actualExpenseTotal), ""],
      ],
      ...tableStyle,
    });
    y = (doc as any).lastAutoTable.finalY + 20;
    if (noCostsYet) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(NO_COSTS_NOTE, margin, y - 8);
      y += 8;
    }

    const unmatched = [
      ...budgetVsActual.unmatchedIncome.map((a) => ({ ...a, kind: "Income" })),
      ...budgetVsActual.unmatchedExpense.map((a) => ({ ...a, kind: "Cost" })),
    ];
    if (unmatched.length) {
      const _t2 = {
        head: [["Account", "Type", "Actual"]],
        body: unmatched.map((a) => [`${a.code} — ${a.name}`, a.kind, money(a.pence)]),
        margin: { top: margin, left: margin, right: margin, bottom: 60 },
        styles: { font: "helvetica", fontSize: 9, cellPadding: 5, textColor: INK, lineColor: [220, 215, 200], lineWidth: 0.4 },
        headStyles: { fillColor: GOLD, textColor: NAVY, fontStyle: "bold" },
        theme: "grid",
        columnStyles: { 0: { cellWidth: 280 }, 2: { halign: "right" } },
      };
      // Heading travels with its table (measured first).
      y = reportSection(doc, pageW, margin, y, "Ledger amounts not matched to a budget category", measureTableHeight(doc, _t2));
      drawTracedTable(doc, { ..._t2, startY: y });
      y = (doc as any).lastAutoTable.finalY + 20;
    }


    // Paid group = money received or no charge; awaiting = money still due; cancelled/expired are left out.
    const now = Date.now();
    const paidRows = bookings.filter((b) => reportGroup(b, now) === "paid");
    const awaitingRows = bookings.filter((b) => reportGroup(b, now) === "awaiting");
    const payerCell = (b: Booking) => {
      const name = pdfSafe(b.payer_name + (b.is_placeholder ? " (names TBC)" : ""));
      const req = guestRequestsPreview(b.guest_requests);
      return req ? `${name}\nRequest: ${pdfSafe(req)}` : name;
    };
    const _t3 = {
      head: [["Payer", "Source", "Lodge", "Tickets", "Deposit", "Balance", "Received", "Status"]],
      body: paidRows.length ? paidRows.map((b) => [
        payerCell(b),
        b.source === "public" ? "Online" : "Manual",
        pdfSafe(lodgeOf(b)),
        String(b.ticket_count),
        money(b.deposit_pence),
        money(b.balance_pence),
        money((b.deposit_paid ? b.deposit_pence : 0) + (b.balance_paid ? b.balance_pence : 0)),
        statusLabel(b),
      ]) : [["No paid bookings yet", "", "", "", "", "", "", ""]],
      foot: [["Total", "", "", String(paidTicketTotal(bookings, now)), "", "", money(expectedIncome), ""]],
      margin: { top: margin, left: margin, right: margin, bottom: 60 },
      styles: { font: "helvetica", fontSize: 8, cellPadding: 4, textColor: INK, lineColor: [220, 215, 200], lineWidth: 0.4, overflow: "linebreak" },
      headStyles: { fillColor: GOLD, textColor: NAVY, fontStyle: "bold" },
      footStyles: { fillColor: [250, 247, 238], textColor: INK, fontStyle: "bold" },
      theme: "grid",
      columnStyles: {
        0: { cellWidth: 120 }, 1: { cellWidth: 45 }, 2: { cellWidth: 85 }, 3: { halign: "right", cellWidth: 35 },
        4: { halign: "right", cellWidth: 60 }, 5: { halign: "right", cellWidth: 60 }, 6: { halign: "right", cellWidth: 60 }, 7: { cellWidth: 50 },
      },
    };
    // Heading travels with its table (measured first).
    y = reportSection(doc, pageW, margin, y, "Bookings & reconciliation", measureTableHeight(doc, _t3));
    drawTracedTable(doc, { ..._t3, startY: y });
    y = (doc as any).lastAutoTable.finalY + 14;
    if (awaitingRows.length) {
      autoTable(doc, {
        startY: y,
        head: [["Awaiting payment", "Tickets", "Amount due", "Status"]],
        body: awaitingRows.map((b) => [payerCell(b), String(b.ticket_count), money(amountDue(b)), statusLabel(b)]),
        margin: { top: margin, left: margin, right: margin, bottom: 60 },
        styles: { font: "helvetica", fontSize: 8, cellPadding: 4, textColor: INK, lineColor: [220, 215, 200], lineWidth: 0.4, overflow: "linebreak" },
        headStyles: { fillColor: [250, 247, 238], textColor: NAVY, fontStyle: "bold" },
        theme: "grid",
        columnStyles: { 0: { cellWidth: 230 }, 1: { halign: "right" }, 2: { halign: "right" } },
      });
      y = (doc as any).lastAutoTable.finalY + 6;
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text("Not included in the ticket total or money received.", margin, y + 6);
      y += 20;
    } else {
      y += 6;
    }
    // Keep the closing tie-out lines together and clear of the footer.
    if (y + 50 > doc.internal.pageSize.getHeight() - 56) { doc.addPage(); y = margin; }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(`Received from bookings: ${money(tie.onlineReceived + tie.cashReceived)}  ·  Stripe fees: ${money(tie.stripeFees)}`, margin, y);
    doc.text(`Landed in Lloyds (1000) tagged to this event: ${money(tie.bankReceipts)}  ·  Still in Stripe: ${money(tie.stillInStripe)}`, margin, y + 14);
    doc.text(tie.unexplained === 0 ? "Tied out — no unexplained gap." : `Unexplained gap: ${money(tie.unexplained)}`, margin, y + 28);
    doc.setTextColor(...MUTED);
    doc.setFontSize(8);
    doc.text("Catering figures are computed live from guest entries and are not stored.", margin, y + 46);

    const attendeeRows = buildAttendeeRows(guests, bookings, (event as any)?.hosting_lodges, owningLodge, now);
    const childrenGiftRows = buildChildrenGiftRows(attendeeRows);
    const attendeeCounts = attendeeTypeCounts(attendeeRows);
    doc.addPage();
    let attendeeY = reportSection(doc, pageW, margin, margin, "Attendee list");
    autoTable(doc, {
      startY: attendeeY,
      head: [
        [{ content: "Children - Santa gifts", colSpan: 4 }],
        ["Name", "Age", "Booked by", "Allergies / requests"],
      ],
      body: childrenGiftRows.length
        ? childrenGiftRows.map((row) => [row.name, row.age, row.bookedBy, row.allergies])
        : [[{ content: "No children booked.", colSpan: 4 }]],
      foot: [[{ content: `Total children: ${attendeeCounts.children}`, colSpan: 4 }]],
      margin: { top: margin, left: margin, right: margin, bottom: 60 },
      styles: { font: "helvetica", fontSize: 8, cellPadding: 4, textColor: INK, lineColor: [220, 215, 200], lineWidth: 0.4, overflow: "linebreak" },
      headStyles: { fillColor: GOLD, textColor: NAVY, fontStyle: "bold" },
      footStyles: { fillColor: [250, 247, 238], textColor: INK, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [250, 247, 238] },
      theme: "grid",
      rowPageBreak: "avoid",
      columnStyles: {
        0: { cellWidth: 130 }, 1: { cellWidth: 35 }, 2: { cellWidth: 120 }, 3: { cellWidth: 230 },
      },
    });
    attendeeY = (doc as any).lastAutoTable.finalY + 14;
    autoTable(doc, {
      startY: attendeeY,
      head: [["Name", "Ticket", "Age", "Allergies / requests", "Booked by", "Lodge", "Menu", "F / VIP", "Wine / Seating"]],
      body: attendeeRows.map((row) => [row.name, row.ticket, row.age, row.allergies, row.bookedBy, row.lodge, row.menu, row.flags, row.wineSeating]),
      showHead: "everyPage",
      margin: { top: margin, left: margin, right: margin, bottom: 60 },
      styles: { font: "helvetica", fontSize: 7, cellPadding: 3, textColor: INK, lineColor: [220, 215, 200], lineWidth: 0.4, overflow: "linebreak" },
      headStyles: { fillColor: GOLD, textColor: NAVY, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [250, 247, 238] },
      theme: "grid",
      rowPageBreak: "avoid",
      columnStyles: {
        0: { cellWidth: 90 }, 1: { cellWidth: 58 }, 2: { cellWidth: 25 }, 3: { cellWidth: 72 },
        4: { cellWidth: 65 }, 5: { cellWidth: 55 }, 6: { cellWidth: 45 }, 7: { cellWidth: 30 }, 8: { cellWidth: 75 },
      },
    });
    let attendeeTotalY = (doc as any).lastAutoTable.finalY + 14;
    if (attendeeTotalY > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); attendeeTotalY = margin; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(pdfSafe(`Total attendees: ${attendeeRows.length}   Adults: ${attendeeCounts.adults}   Children: ${attendeeCounts.children}`), margin, attendeeTotalY);

    finish();
    await saveJsPdfToDevice(doc, `event-account-${event.name.toLowerCase().replace(/\s+/g, "-")}.pdf`);
  };

  if (loading) {
    return <p className="text-primary-foreground/80"><Loader2 className="w-4 h-4 mr-1 inline animate-spin" /> Loading…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-gold/20 bg-navy-light/30 p-4">
        <h2 className="font-serif text-lg text-gold mb-1">Event Accounts</h2>
        <p className="text-primary-foreground/80 text-sm mb-3">
          The Treasurer's own record of an event — budget, bookings, guests, catering numbers and money in.
          Nothing here is public-facing.
        </p>
        <div className="flex flex-wrap gap-2 items-end">
          <div className="min-w-[240px] flex-1">
            <Label className="text-xs">Event</Label>
            <Select value={eventId} onValueChange={setEventId}>
              <SelectTrigger aria-label="Event"><SelectValue placeholder="Choose an event" /></SelectTrigger>
              <SelectContent>
                {events.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name} — {new Date(e.event_date).toLocaleDateString("en-GB")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {canEdit && (
            <>
              <Button variant="outline" className="border-gold/30"
                onClick={() => { if (event) { setEventDraft(eventToDraft(event)); setEventDialog(true); } }}
                disabled={!event}>
                <Pencil className="w-4 h-4 mr-1" /> Edit
              </Button>
              <Button className="bg-gold text-navy hover:bg-gold/90"
                onClick={() => { setEventDraft(blankEventDraft()); setEventDialog(true); }}>
                <Plus className="w-4 h-4 mr-1" /> New event
              </Button>
            </>
          )}
          {event && (
            <Link to={`/members/public-events?event=${event.id}`} className="inline-flex items-center min-h-[40px] px-3 rounded-md border border-gold/30 text-sm text-gold">
              Public page
            </Link>
          )}
          <Button variant="outline" className="border-gold/30" onClick={exportPdf} disabled={!event}>
            <FileDown className="w-4 h-4 mr-1" /> Export PDF
          </Button>
          <Button variant="outline" className="border-gold/30" onClick={exportCsv} disabled={!event}>
            <FileDown className="w-4 h-4 mr-1" /> Export CSV
          </Button>
        </div>
        {event && /ladies festival/i.test(event.name) && (
          <label className="mt-3 flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-gold"
              checked={!!event.promote_publicly}
              disabled={!canEdit}
              onChange={async (e) => {
                const val = e.target.checked;
                const { error } = await supabase.from("event_accounts" as any).update({ promote_publicly: val }).eq("id", event.id);
                if (error) { toast({ title: "Could not update", description: error.message, variant: "destructive" }); return; }
                setEvents((list) => list.map((x) => (x.id === event.id ? { ...x, promote_publicly: val } : x)));
                toast({ title: val ? "Now shown on the public Events page" : "Hidden from the public Events page" });
              }}
            />
            <span>Ready to promote publicly <span className="text-primary-foreground/80">— shows a Ladies Festival tile on the public Events page and homepage</span></span>
          </label>
        )}
      </div>

      {!event ? (
        <p className="text-primary-foreground/80 text-sm">No event selected.</p>
      ) : (
        <>
          {/* Budget */}
          <Card title="Budget">
            <div tabIndex={0} role="region" aria-label="Scrollable table" className="overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              <table className="w-full text-sm min-w-[520px]">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-primary-foreground/80 border-b border-gold/15">
                    <th className="px-2 py-2">Category</th>
                    <th className="px-2 py-2">Mode</th>
                    <th className="px-2 py-2 text-right">Planned (£)</th>
                    {canEdit && <th className="px-2 py-2 w-12"></th>}
                  </tr>
                </thead>
                <tbody>
                  {budget.length === 0 && (
                    <tr><td colSpan={4} className="px-2 py-4 text-primary-foreground/80">No budget lines yet.</td></tr>
                  )}
                  {(["income", "expense"] as const).map((t) => {
                    const ls = t === "income" ? incomeLines : expenseLines;
                    if (ls.length === 0) return null;
                    const subtotal = t === "income" ? plannedIncomeTotal : plannedExpenseTotal;
                    return (
                      <Fragment key={t}>
                        <tr className="bg-navy/40">
                          <td colSpan={canEdit ? 4 : 3} className="px-2 py-1.5 text-xs uppercase tracking-wider text-gold">
                            {t === "income" ? "Planned income" : "Planned expenditure"}
                          </td>
                        </tr>
                        {ls.map((l) => (
                          <tr key={l.id} className="border-b border-gold/10">
                            <td className="px-2 py-1.5">
                              <div className="space-y-1">
                                {l.system_key ? (
                                  <div>
                                    <span className="font-medium text-primary-foreground">{l.category}</span>
                                    <span className="ml-2 text-[11px] uppercase tracking-wider text-gold border border-gold/30 rounded-sm px-1">Fixed</span>
                                    <p className="text-xs text-primary-foreground/80">{SYSTEM_LINE_NOTE[l.system_key]}</p>
                                    {canEdit && l.system_key === "ticket_sales" && (
                                      <Button type="button" size="sm" variant="outline" className="mt-1 border-gold/30 min-h-[44px]"
                                        disabled={!defaultTicketPlan(event?.adult_price_pence, event?.capacity)}
                                        onClick={() => updateBudgetLine(l.id, { planned_pence: defaultTicketPlan(event?.adult_price_pence, event?.capacity) })}>
                                        Use expected attendees × adult price
                                      </Button>
                                    )}
                                  </div>
                                ) : (<>
                                <Input value={l.category} disabled={!canEdit}
                                  onChange={(e) => setBudget((lsx) => lsx.map((x) => x.id === l.id ? { ...x, category: e.target.value } : x))}
                                  onBlur={(e) => updateBudgetLine(l.id, { category: e.target.value })} />
                                <div className="inline-flex rounded-sm border border-gold/20 overflow-hidden">
                                  {(["income", "expense"] as const).map((k) => (
                                    <button key={k} type="button" disabled={!canEdit}
                                      className={`px-2 py-0.5 text-xs capitalize ${l.line_type === k ? "bg-gold text-navy" : "text-primary-foreground/80 hover:text-primary-foreground"}`}
                                      onClick={() => l.line_type !== k && updateBudgetLine(l.id, { line_type: k })}>
                                      {k}
                                    </button>
                                  ))}
                                </div>
                                </>)}
                              </div>
                            </td>
                            <td className="px-2 py-1.5">
                              <div className="inline-flex rounded-sm border border-gold/20 overflow-hidden">
                                {(["total", "perHead"] as const).map((m) => (
                                  <button key={m} type="button" disabled={!canEdit}
                                    className={`px-2 py-1 text-xs ${lineMode(l) === m ? "bg-gold text-navy" : "text-primary-foreground/80 hover:text-primary-foreground"}`}
                                    onClick={() => lineMode(l) !== m && setBudgetLineMode(l, m)}>
                                    {m === "total" ? "Total" : "Per head"}
                                  </button>
                                ))}
                              </div>
                            </td>
                            <td className="px-2 py-1.5 text-right">
                              {lineMode(l) === "perHead" ? (
                                <div className="flex items-center justify-end gap-2 flex-wrap">
                                  <Input type="number" step="0.01" className="w-24 text-right" disabled={!canEdit}
                                    aria-label={l.line_type === "income" ? "Price per head (£)" : "Cost per head (£)"}
                                    defaultValue={fromPence(l.unit_cost_pence ?? 0)}
                                    key={`u-${l.id}-${l.unit_cost_pence}`}
                                    onBlur={(e) => updatePerHead(l, toPence(e.target.value), l.quantity ?? 0)} />
                                  <span className="text-primary-foreground/80">×</span>
                                  <Input type="number" min="0" step="1" className="w-20 text-right" disabled={!canEdit}
                                    aria-label="Quantity"
                                    defaultValue={String(l.quantity ?? 0)}
                                    key={`q-${l.id}-${l.quantity}`}
                                    onBlur={(e) => updatePerHead(l, l.unit_cost_pence ?? 0, Math.max(0, Math.round(parseFloat(e.target.value || "0") || 0)))} />
                                  <span className="text-primary-foreground/80">=</span>
                                  <span className="tabular-nums text-gold font-medium">{money(l.planned_pence)}</span>
                                </div>
                              ) : (
                                <Input aria-label="Planned amount (£)" type="number" step="0.01" className="text-right" disabled={!canEdit}
                                  defaultValue={fromPence(l.planned_pence)}
                                  key={`p-${l.id}-${l.planned_pence}`}
                                  onBlur={(e) => updateBudgetLine(l.id, { planned_pence: toPence(e.target.value) })} />
                              )}
                            </td>
                            {canEdit && (
                              <td className="px-2 py-1.5">
                                {!l.system_key && <Button variant="ghost" size="icon" aria-label="Delete budget line"
                                  className="text-primary-foreground/80 hover:text-destructive-foreground"
                                  onClick={() => deleteBudgetLine(l.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>}
                              </td>
                            )}
                          </tr>
                        ))}
                        <tr className="border-b border-gold/20">
                          <td className="px-2 py-1.5 text-primary-foreground font-medium" colSpan={2}>
                            {t === "income" ? "Income subtotal" : "Expenditure subtotal"}
                          </td>
                          <td className="px-2 py-1.5 text-right tabular-nums text-gold">{money(subtotal)}</td>
                          {canEdit && <td />}
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>

              </table>
            </div>
            {canEdit && (
              <div className="flex flex-wrap gap-2 items-end pt-1">
                <div className="flex-1 min-w-[180px]">
                  <Label className="text-xs">New category</Label>
                  <Input aria-label="New category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="e.g. Venue" />
                </div>
                <div>
                  <Label className="text-xs">Type</Label>
                  <div className="inline-flex rounded-sm border border-gold/20 overflow-hidden h-9">
                    {(["income", "expense"] as const).map((k) => (
                      <button key={k} type="button"
                        className={`px-2 text-xs capitalize ${newLineType === k ? "bg-gold text-navy" : "text-primary-foreground/80 hover:text-primary-foreground"}`}
                        onClick={() => setNewLineType(k)}>
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Mode</Label>
                  <div className="inline-flex rounded-sm border border-gold/20 overflow-hidden h-9">
                    {(["total", "perHead"] as const).map((m) => (
                      <button key={m} type="button"
                        className={`px-2 text-xs ${newMode === m ? "bg-gold text-navy" : "text-primary-foreground/80 hover:text-primary-foreground"}`}
                        onClick={() => setNewMode(m)}>
                        {m === "total" ? "Total" : "Per head"}
                      </button>
                    ))}
                  </div>
                </div>
                {newMode === "perHead" ? (
                  <>
                    <div className="w-28">
                      <Label className="text-xs">{newLineType === "income" ? "Price per head (£)" : "Cost per head (£)"}</Label>
                      <Input aria-label="Unit cost (£)" type="number" step="0.01" value={newUnitCost} onChange={(e) => setNewUnitCost(e.target.value)} />
                    </div>
                    <div className="w-20">
                      <Label className="text-xs">Quantity</Label>
                      <Input aria-label="Quantity" type="number" min="0" step="1" value={newQuantity} onChange={(e) => setNewQuantity(e.target.value)} />
                    </div>
                    <div className="text-sm text-primary-foreground/80 pb-2 tabular-nums">
                      = {money(toPence(newUnitCost) * Math.max(0, Math.round(parseFloat(newQuantity || "0") || 0)))}
                    </div>
                  </>
                ) : (
                  <div className="w-32">
                    <Label className="text-xs">Planned (£)</Label>
                    <Input aria-label="Planned (£)" type="number" step="0.01" value={newPlanned} onChange={(e) => setNewPlanned(e.target.value)} />
                  </div>
                )}
                <Button className="bg-gold text-navy hover:bg-gold/90" onClick={addBudgetLine}>
                  <Plus className="w-4 h-4 mr-1" /> Add
                </Button>
              </div>
            )}
            <div className="rounded-sm border border-gold/20 bg-navy/40 p-3 space-y-1">
              <div className="flex justify-between text-sm text-primary-foreground/80">
                <span>Total planned income</span><span className="tabular-nums">{money(plannedIncomeTotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-primary-foreground/80">
                <span>Total planned expenditure</span><span className="tabular-nums">{money(plannedExpenseTotal)}</span>
              </div>
              <div className={`flex justify-between text-base font-semibold pt-1 border-t border-gold/15 ${projectedResult >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                <span>{projectedResult >= 0 ? "Projected surplus" : "Projected deficit"}</span>
                <span className="tabular-nums">{money(Math.abs(projectedResult))}</span>
              </div>
              <p className="text-xs text-primary-foreground/80">
                Planning figures only — what you intend to charge and spend. Actual money received or paid appears in Budget vs Actual and Event Reconciliation below.
              </p>
            </div>
          </Card>

          <EventBalancesPanel bookings={bookings} canRegenerate={canEdit} onRecorded={() => loadEventData(eventId)} />

          {/* Bookings */}
          <Card
            title="Bookings"
            action={canEdit ? (
              <Button size="sm" className="bg-gold text-navy hover:bg-gold/90" onClick={() => openBooking()}>
                <Plus className="w-4 h-4 mr-1" /> New booking
              </Button>
            ) : undefined}
          >
            {bookings.length === 0 ? (
              <p className="text-primary-foreground/80 text-sm">No bookings recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {bookings.map((b) => {
                  const bGuests = guests.filter((g) => g.booking_id === b.id);
                  const open = expanded.has(b.id);
                  return (
                    <div key={b.id} className="rounded-sm border border-gold/15">
                      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
                        <button type="button" className="text-gold" onClick={() => toggleExpanded(b.id)} aria-label="Toggle guests">
                          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                        <span className="text-primary-foreground font-medium">{b.payer_name}</span>
                        <span className="text-primary-foreground/80 text-xs">
                          {b.ticket_count} ticket{b.ticket_count === 1 ? "" : "s"}
                          {b.is_placeholder ? " · names TBC" : ""} · {bGuests.length} guest row{bGuests.length === 1 ? "" : "s"}
                        </span>
                        {b.reference && <span className="text-xs text-gold">{b.reference}</span>}
                        {lodgeOf(b) && <span className="text-xs text-primary-foreground/80">{lodgeOf(b)}</span>}
                        {b.source === "public" && (
                          <span className="text-xs text-primary-foreground/80">
                            {b.payment_method?.replace(/_/g, " ")} · {b.payment_status === "paid" ? "paid" : b.payment_status === "deposit_paid" ? `deposit paid — ${money(b.balance_due_pence ?? 0)} due${b.balance_due_date ? ` by ${new Date(`${b.balance_due_date}T12:00:00`).toLocaleDateString("en-GB")}` : ""}` : b.payment_status === "refunded" ? "refunded" : (b.payment_status === "pending" && b.payment_method !== "bank_transfer" && b.created_at && Date.now() - new Date(b.created_at).getTime() > 30 * 60 * 1000) ? "EXPIRED — unpaid, seats released" : b.payment_status === "cancelled" ? "cancelled" : "pending payment"}
                          </span>
                        )}
                        {canEdit && b.source === "public" && b.payment_plan !== "deposit" && b.payment_status !== "paid" && (
                          <Button size="sm" variant="outline" className="border-gold/30 min-h-[44px]" onClick={() => markPaid(b)}>Mark paid</Button>
                        )}
                        <span className="ml-auto text-xs tabular-nums text-primary-foreground/80">
                          {b.source === "public"
                            ? <>Subtotal {money(b.subtotal_pence ?? (b.total_pence ?? b.balance_pence) - (b.fee_pence ?? 0))} · {b.payment_method === "card" ? "Card fee" : "Fee"} {money(b.fee_pence ?? 0)} · Total {money(b.total_pence ?? b.balance_pence)}{b.balance_paid ? " ✓" : ""}</>
                            : <>Dep {money(b.deposit_pence)}{b.deposit_paid ? " ✓" : ""} · Bal {money(b.balance_pence)}{b.balance_paid ? " ✓" : ""}</>}
                        </span>
                        {canEdit && (
                          <>
                            <Button variant="ghost" size="icon" aria-label="Edit booking" onClick={() => openBooking(b)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label="Delete booking"
                              className="text-primary-foreground/80 hover:text-destructive-foreground" onClick={() => deleteBooking(b.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                      {b.guest_requests && (
                        <p className="px-3 pb-2 text-xs text-primary-foreground/90 whitespace-pre-line break-words"><span className="font-semibold">Guest request:</span> {b.guest_requests}</p>
                      )}
                      {open && (
                        <div className="border-t border-gold/10 px-3 py-2 space-y-2">
                          {b.notes && <p className="text-xs text-primary-foreground/80">{b.notes}</p>}
                          {preOrders.some((p) => p.booking_id === b.id) && (
                            <div className="text-sm">
                              <p className="text-xs uppercase tracking-wider text-primary-foreground/80">Pre-orders (fixed at booking)</p>
                              <ul className="text-primary-foreground/90">
                                {preOrders.filter((p) => p.booking_id === b.id).map((p, i) => <li key={i}>{p.quantity} × {p.name_snapshot} · {money(p.line_total_pence)}</li>)}
                              </ul>
                            </div>
                          )}
                          <div tabIndex={0} role="region" aria-label="Scrollable table" className="overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                            <table className="w-full text-sm min-w-[640px]">
                              <thead>
                                <tr className="text-left text-xs uppercase tracking-wider text-primary-foreground/80">
                                  <th className="px-2 py-1">Guest</th>
                                  <th className="px-2 py-1">Seating</th>
                                  <th className="px-2 py-1">Menu</th>
                                  <th className="px-2 py-1">Allergies</th>
                                  <th className="px-2 py-1">Wine</th>
                                  {canEdit && <th className="px-2 py-1 w-20"></th>}
                                </tr>
                              </thead>
                              <tbody>
                                {bGuests.length === 0 && (
                                  <tr><td colSpan={6} className="px-2 py-2 text-primary-foreground/80">No guests entered.</td></tr>
                                )}
                                {bGuests.map((g) => (
                                  <tr key={g.id} className="border-t border-gold/10">
                                    <td className="px-2 py-1">
                                      {g.name || <span className="text-primary-foreground/80">TBC</span>}
                                      {g.is_child && (
                                        <span className="ml-2 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold border border-gold/30 text-gold">
                                          Child{g.age !== null && g.age !== undefined ? `, ${g.age}` : ""}
                                        </span>
                                      )}
                                      {canEdit ? (
                                        <>
                                          <button type="button" title="Toggle female"
                                            className={`ml-2 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold border ${g.is_female ? "bg-gold text-navy border-gold" : "border-gold/30 text-primary-foreground/80"}`}
                                            onClick={() => toggleGuestFlag(g, "is_female")}>F</button>
                                          <button type="button" title="Toggle VIP"
                                            className={`ml-1 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold border ${g.is_vip ? "bg-gold text-navy border-gold" : "border-gold/30 text-primary-foreground/80"}`}
                                            onClick={() => toggleGuestFlag(g, "is_vip")}>VIP</button>
                                        </>
                                      ) : (
                                        <>
                                          {g.is_female && <span className="ml-2 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold bg-gold text-navy">F</span>}
                                          {g.is_vip && <span className="ml-1 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold bg-gold text-navy">VIP</span>}
                                        </>
                                      )}
                                    </td>
                                    <td className="px-2 py-1">{g.seating_preference || "—"}</td>
                                    <td className="px-2 py-1">{g.menu_choice || "—"}</td>
                                    <td className="px-2 py-1">{g.allergies || "—"}</td>
                                    <td className="px-2 py-1">{g.wine_preorder || "—"}</td>
                                    {canEdit && (
                                      <td className="px-2 py-1 whitespace-nowrap">
                                        <Button variant="ghost" size="icon" aria-label="Edit guest" onClick={() => openGuest(b.id, g)}>
                                          <Pencil className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" aria-label="Delete guest"
                                          className="text-primary-foreground/80 hover:text-destructive-foreground" onClick={() => deleteGuest(g.id)}>
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </td>
                                    )}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {canEdit && (
                            <Button variant="outline" size="sm" className="border-gold/30" onClick={() => openGuest(b.id)}>
                              <Plus className="w-4 h-4 mr-1" /> Add guest
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-sm text-primary-foreground/80">
              {countedBookings.length} booking{countedBookings.length === 1 ? "" : "s"} · {ticketTotal} ticket{ticketTotal === 1 ? "" : "s"} · {namedGuests} named guest{namedGuests === 1 ? "" : "s"}
              {excludedCount > 0 && ` (${excludedCount} expired, cancelled or refunded not counted)`}
            </p>
          </Card>

          {/* Catering rollup */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Catering — menu choices">
              {rollup.menu.length === 0 ? <p className="text-primary-foreground/80 text-sm">No guests entered.</p> : (
                <ul className="text-sm space-y-1">
                  {rollup.menu.map(([k, v]) => (
                    <li key={k} className="flex justify-between"><span className="text-primary-foreground/80">{k}</span><span className="text-gold tabular-nums">{v}</span></li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Catering — wine pre-orders">
              {rollup.wine.length === 0 ? <p className="text-primary-foreground/80 text-sm">No guests entered.</p> : (
                <ul className="text-sm space-y-1">
                  {rollup.wine.map(([k, v]) => (
                    <li key={k} className="flex justify-between"><span className="text-primary-foreground/80">{k}</span><span className="text-gold tabular-nums">{v}</span></li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Budget vs actual */}
          <Card title="Budget vs Actual">
            <div tabIndex={0} role="region" aria-label="Scrollable table" className="overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-primary-foreground/80 border-b border-gold/15">
                    <th className="px-2 py-2">Category</th>
                    <th className="px-2 py-2 text-right">Planned</th>
                    <th className="px-2 py-2 text-right">Actual</th>
                    <th className="px-2 py-2 text-right">Variance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-navy/40">
                    <td colSpan={4} className="px-2 py-1.5 text-xs uppercase tracking-wider text-gold">Income actually received</td>
                  </tr>
                  {budgetVsActual.incomeRows.length === 0 && (
                    <tr><td colSpan={4} className="px-2 py-2 text-primary-foreground/80">No income budget lines.</td></tr>
                  )}
                  {budgetVsActual.incomeRows.map((r) => (
                    <tr key={r.key} className="border-b border-gold/10">
                      <td className="px-2 py-1.5">{r.category}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{money(r.planned)}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{money(r.actual)}</td>
                      <td className={`px-2 py-1.5 text-right tabular-nums ${r.variance < 0 ? "text-red-400" : "text-emerald-400"}`}>{money(r.variance)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-gold/20">
                    <td className="px-2 py-1.5 font-medium text-primary-foreground">Total income</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(plannedIncomeTotal)}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(actualIncomeTotal)}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(actualIncomeTotal - plannedIncomeTotal)}</td>
                  </tr>
                  <tr className="bg-navy/40">
                    <td colSpan={4} className="px-2 py-1.5 text-xs uppercase tracking-wider text-gold">Costs actually incurred</td>
                  </tr>
                  {budgetVsActual.expenseRows.length === 0 && (
                    <tr><td colSpan={4} className="px-2 py-2 text-primary-foreground/80">No expense budget lines.</td></tr>
                  )}
                  {budgetVsActual.expenseRows.map((r) => (
                    <tr key={r.key} className="border-b border-gold/10">
                      <td className="px-2 py-1.5">{r.category}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{money(r.planned)}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{money(r.actual)}</td>
                      <td className={`px-2 py-1.5 text-right tabular-nums ${r.variance < 0 ? "text-red-400" : "text-emerald-400"}`}>{money(r.variance)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-gold/20">
                    <td className="px-2 py-1.5 font-medium text-primary-foreground">Total expenditure</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(plannedExpenseTotal)}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(actualExpenseTotal)}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{money(plannedExpenseTotal - actualExpenseTotal)}</td>
                  </tr>
                  <tr>
                    <td className="px-2 py-2 font-medium text-gold">Result (income less costs)</td>
                    <td className="px-2 py-2 text-right tabular-nums text-gold">{money(projectedResult)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-gold">{money(actualIncomeTotal - actualExpenseTotal)}</td>
                    <td className="px-2 py-2"></td>
                  </tr>
                </tbody>
              </table>
            </div>
            {(budgetVsActual.unmatchedIncome.length > 0 || budgetVsActual.unmatchedExpense.length > 0) && (
              <div className="pt-2">
                <p className="text-xs uppercase tracking-wider text-primary-foreground/80 mb-1">Ledger amounts not matched to a budget category</p>
                <ul className="text-sm space-y-1">
                  {budgetVsActual.unmatchedIncome.map((a) => (
                    <li key={`i-${a.code}`} className="flex justify-between">
                      <span className="text-primary-foreground/80">{a.code} — {a.name} <span className="text-primary-foreground/80">(income)</span></span>
                      <span className="tabular-nums">{money(a.pence)}</span>
                    </li>
                  ))}
                  {budgetVsActual.unmatchedExpense.map((a) => (
                    <li key={`e-${a.code}`} className="flex justify-between">
                      <span className="text-primary-foreground/80">{a.code} — {a.name} <span className="text-primary-foreground/80">(cost)</span></span>
                      <span className="tabular-nums">{money(a.pence)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs text-primary-foreground/80">
              Fixed lines come from paid bookings and real Stripe fees. Other lines are journal lines tagged to this event (Transaction Detail). Event money is held for others (2300), never lodge income.
            </p>
          </Card>

          {/* Reconciliation — tie-out */}
          <Card title="Event reconciliation">
            <ul className="text-sm space-y-1">
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">Received from online bookings (ticket + fee)</span><span className="tabular-nums shrink-0">{money(tie.onlineReceived)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">…of which processing-fee contributions</span><span className="tabular-nums shrink-0">{money(feeCoverReceived)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">− Stripe fees (actual)</span><span className="tabular-nums shrink-0">{money(tie.stripeFees)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">− Landed in Lloyds (1000), tagged to this event</span><span className="tabular-nums shrink-0">{money(tie.bankReceipts)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">− Still in Stripe for this event</span><span className="tabular-nums shrink-0">{money(tie.stillInStripe)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">− Payouts allocated but not yet tagged in Lloyds</span><span className="tabular-nums shrink-0">{money(tie.payoutsNotYetInBank)}</span></li>
              <li className="flex justify-between gap-3 pt-1 border-t border-gold/10"><span className="text-primary-foreground/70">Cash/cheque received</span><span className="tabular-nums shrink-0">{money(tie.cashReceived)}</span></li>
              <li className="flex justify-between gap-3"><span className="text-primary-foreground/70">− Cash/cheque awaiting banking</span><span className="tabular-nums shrink-0">{money(tie.cashAwaitingBanking)}</span></li>
            </ul>
            <p className={`text-sm font-semibold ${tie.unexplained === 0 ? "text-emerald-400" : "text-amber-400"}`}>
              {tie.unexplained === 0 ? "Tied out — no unexplained gap." : `Unexplained gap of ${money(Math.abs(tie.unexplained))} — ${tie.unexplained > 0 ? "received but not accounted for" : "more tagged in Lloyds than explained by payouts and banked cash"}.`}
            </p>
            {tie.feesMissing > 0 && (
              <p className="text-sm text-amber-400">{tie.feesMissing} paid booking{tie.feesMissing === 1 ? "" : "s"} still waiting for the actual Stripe fee — “Still in Stripe” is overstated until fetched.</p>
            )}
            <div className="flex flex-wrap gap-2">
              {canEdit && (
                <Button size="sm" variant="outline" className="border-gold/30 min-h-[44px]" onClick={refreshStripeFees} disabled={feesBusy}>
                  {feesBusy && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}Refresh Stripe fees
                </Button>
              )}
              {canEdit && (
                <Button size="sm" variant="outline" className="border-gold/30 min-h-[44px]" onClick={checkStripeBalance} disabled={balanceBusy}>
                  {balanceBusy && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}Check events Stripe balance
                </Button>
              )}
            </div>
            {stripeBalance && (
              <p className="text-sm text-primary-foreground/80">
                Events Stripe account (all events): available {money(stripeBalance.available_pence)} + pending {money(stripeBalance.pending_pence)} = <strong>{money(stripeBalance.available_pence + stripeBalance.pending_pence)}</strong>
                <span className="text-primary-foreground/80"> · checked {new Date(stripeBalance.checked_at).toLocaleString("en-GB")}</span>
              </p>
            )}
            <p className="text-xs text-primary-foreground/80">Tag each Lloyds payout credit to this event as Dr 1000 / Cr 2300 in Transaction Detail; vendor payments out as Dr 2300 / Cr 1000.</p>
          </Card>

          <Card title="Cash/cheque awaiting banking">
            {cashBookings.length === 0 ? <p className="text-sm text-primary-foreground/80">No cash or cheque bookings.</p> : (
              <ul className="text-sm space-y-1">
                {cashBookings.map((b) => (
                  <li key={b.id} className="flex justify-between gap-3"><span className="text-primary-foreground/80 break-words min-w-0">{b.reference || b.payer_name || "Booking"}</span><span className="tabular-nums shrink-0">{money(receivedSplit(b).cash)}</span></li>
                ))}
              </ul>
            )}
            <p className="text-xs text-primary-foreground/80">Recorded only — nothing is posted when marked paid. When banked, tag the Lloyds credit to this event (Dr 1000 / Cr 2300). Still to bank: {money(tie.cashAwaitingBanking)}.</p>
          </Card>

          <Card title="Events Stripe payouts">
            {payouts.length === 0 ? <p className="text-sm text-primary-foreground/80">No payouts received from the events Stripe account yet.</p> : (
              <ul className="space-y-2">
                {payouts.map((p) => {
                  const used = allocatedByPayout(p.id);
                  const mine = eventAllocations.find((a) => a.payout_id === p.id);
                  return (
                    <li key={p.id} className="rounded-sm border border-gold/15 p-3 text-sm space-y-2">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="text-primary-foreground">{new Date(`${p.arrival_date}T12:00:00`).toLocaleDateString("en-GB")} · <span className="tabular-nums">{money(p.amount_pence)}</span></span>
                        <span className="text-primary-foreground/80 break-all">{p.stripe_payout_id}</span>
                      </div>
                      <p className="text-primary-foreground/70">Allocated: {money(used)} · Unallocated: {money(p.amount_pence - used)}{mine ? ` · This event: ${money(mine.amount_pence)}` : ""}</p>
                      {canEdit && (
                        <div className="flex flex-wrap items-end gap-2">
                          <div className="w-32">
                            <Label className="text-xs">Allocate to this event (£)</Label>
                            <Input aria-label="Allocate to this event (£)" type="number" step="0.01" value={allocDraft[p.id] ?? fromPence(mine?.amount_pence ?? Math.max(0, p.amount_pence - used))}
                              onChange={(e) => setAllocDraft((d) => ({ ...d, [p.id]: e.target.value }))} />
                          </div>
                          <Button size="sm" className="min-h-[44px]" onClick={() => allocatePayout(p)}>{mine ? "Update" : "Allocate"}</Button>
                          {mine && <Button size="sm" variant="outline" className="border-gold/30 min-h-[44px]" onClick={() => removeAllocation(mine.id)}>Remove</Button>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </>
      )}

      {/* Event dialog */}
      <Dialog open={eventDialog} onOpenChange={setEventDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{eventDraft.id ? "Edit event" : "New event"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input aria-label="Name" value={eventDraft.name} onChange={(e) => setEventDraft({ ...eventDraft, name: e.target.value })} />
            </div>
            <div>
              <Label>Date</Label>
              <Input aria-label="Date" type="date" value={eventDraft.event_date} onChange={(e) => setEventDraft({ ...eventDraft, event_date: e.target.value })} />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={eventDraft.status} onValueChange={(v) => setEventDraft({ ...eventDraft, status: v })}>
                <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button className="bg-gold text-navy hover:bg-gold/90" onClick={saveEvent}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking dialog */}
      <Dialog open={bookingDialog} onOpenChange={setBookingDialog}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{bookingDraft?.id ? "Edit booking" : "New booking"}</DialogTitle></DialogHeader>
          {bookingDraft && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Payer name</Label>
                  <Input aria-label="Payer name" value={bookingDraft.payer_name} onChange={(e) => setBookingDraft({ ...bookingDraft, payer_name: e.target.value })} />
                </div>
                <div>
                  <Label>Tickets</Label>
                  <Input aria-label="Tickets" type="number" min="0" value={bookingDraft.ticket_count}
                    onChange={(e) => setBookingDraft({ ...bookingDraft, ticket_count: e.target.value })} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-primary-foreground/80">
                <Checkbox checked={!!bookingDraft.is_placeholder}
                  onCheckedChange={(v) => setBookingDraft({ ...bookingDraft, is_placeholder: !!v })} />
                Placeholder — guest names to be confirmed
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label>Deposit (£)</Label>
                  <Input aria-label="Deposit (£)" type="number" step="0.01" value={bookingDraft.deposit}
                    onChange={(e) => setBookingDraft({ ...bookingDraft, deposit: e.target.value })} />
                </div>
                <div>
                  <Label>Deposit method</Label>
                  <Select value={bookingDraft.deposit_method ?? "bank_transfer"}
                    onValueChange={(v) => setBookingDraft({ ...bookingDraft, deposit_method: v })}>
                    <SelectTrigger aria-label="Deposit method"><SelectValue /></SelectTrigger>
                    <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <label className="flex items-end gap-2 text-sm text-primary-foreground/80 pb-2">
                  <Checkbox checked={!!bookingDraft.deposit_paid}
                    onCheckedChange={(v) => setBookingDraft({ ...bookingDraft, deposit_paid: !!v })} />
                  Deposit paid
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label>Balance (£)</Label>
                  <Input aria-label="Balance (£)" type="number" step="0.01" value={bookingDraft.balance}
                    onChange={(e) => setBookingDraft({ ...bookingDraft, balance: e.target.value })} />
                </div>
                <div>
                  <Label>Balance method</Label>
                  <Select value={bookingDraft.balance_method ?? "bank_transfer"}
                    onValueChange={(v) => setBookingDraft({ ...bookingDraft, balance_method: v })}>
                    <SelectTrigger aria-label="Balance method"><SelectValue /></SelectTrigger>
                    <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <label className="flex items-end gap-2 text-sm text-primary-foreground/80 pb-2">
                  <Checkbox checked={!!bookingDraft.balance_paid}
                    onCheckedChange={(v) => setBookingDraft({ ...bookingDraft, balance_paid: !!v })} />
                  Balance paid
                </label>
              </div>
              <div>
                <Label>Notes</Label>
                <Textarea aria-label="Notes" value={bookingDraft.notes ?? ""} onChange={(e) => setBookingDraft({ ...bookingDraft, notes: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button className="bg-gold text-navy hover:bg-gold/90" onClick={saveBooking}>Save booking</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Guest dialog */}
      <Dialog open={guestDialog} onOpenChange={setGuestDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{guestDraft?.id ? "Edit guest" : "Add guest"}</DialogTitle></DialogHeader>
          {guestDraft && (
            <div className="space-y-3">
              <div>
                <Label>Name (leave blank while TBC)</Label>
                <Input aria-label="Name (leave blank while TBC)" value={guestDraft.name ?? ""} onChange={(e) => setGuestDraft({ ...guestDraft, name: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="guest-ticket-type" className="font-sans">Ticket type</Label>
                <Select
                  value={guestDraft.is_child ? "child" : "adult"}
                  onValueChange={(v) => setGuestDraft({ ...guestDraft, is_child: v === "child", age: v === "child" ? (guestDraft.age ?? "") : null })}
                >
                  <SelectTrigger id="guest-ticket-type" aria-label="Ticket type" className="min-h-[48px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="adult" className="min-h-[48px]">Adult</SelectItem>
                    <SelectItem value="child" className="min-h-[48px]">Child (12 and under)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {guestDraft.is_child && (
                <div>
                  <Label htmlFor="guest-age" className="font-sans">Please give this child's age (12 and under).</Label>
                  <Input
                    id="guest-age"
                    aria-label="Please give this child's age (12 and under)."
                    type="number"
                    min="0"
                    max="12"
                    step="1"
                    required
                    className="min-h-[48px]"
                    value={guestDraft.age ?? ""}
                    onChange={(e) => setGuestDraft({ ...guestDraft, age: e.target.value })}
                  />
                </div>
              )}
              <div>
                <Label>Seating preference</Label>
                <Input aria-label="Seating preference" value={guestDraft.seating_preference ?? ""} onChange={(e) => setGuestDraft({ ...guestDraft, seating_preference: e.target.value })} />
              </div>
              <div>
                <Label>Menu choice</Label>
                <Input aria-label="Menu choice" value={guestDraft.menu_choice ?? ""} onChange={(e) => setGuestDraft({ ...guestDraft, menu_choice: e.target.value })} />
              </div>
              <div>
                <Label>Allergies / dietary</Label>
                <Input aria-label="Allergies / dietary" value={guestDraft.allergies ?? ""} onChange={(e) => setGuestDraft({ ...guestDraft, allergies: e.target.value })} />
              </div>
              <div>
                <Label>Wine pre-order</Label>
                <Input aria-label="Wine pre-order" value={guestDraft.wine_preorder ?? ""} onChange={(e) => setGuestDraft({ ...guestDraft, wine_preorder: e.target.value })} />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={!!guestDraft.is_female} onCheckedChange={(v) => setGuestDraft({ ...guestDraft, is_female: !!v })} />
                  Female
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={!!guestDraft.is_vip} onCheckedChange={(v) => setGuestDraft({ ...guestDraft, is_vip: !!v })} />
                  VIP
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button className="bg-gold text-navy hover:bg-gold/90" onClick={saveGuest}>Save guest</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
