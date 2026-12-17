import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import MemberImport from "@/components/members/MemberImport";
import SignatureCapture from "@/components/members/SignatureCapture";
import { useOfficerSignaturesEnabled } from "@/hooks/useOfficerSignaturesEnabled";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MembersLayout from "@/components/members/MembersLayout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, X, ShieldPlus, ShieldMinus, Plus, Trash2, Pencil, HeartHandshake, FileCheck, Download, MailPlus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { formatMemberLine } from "@/lib/summons";
import { useNavigate } from "react-router-dom";
import { readFunctionError } from "@/lib/functionError";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Statuses that look final; changing to these always asks for confirmation.
const CONFIRM_STATUSES: Status[] = ["resigned", "excluded", "deceased"];

type Degree = "entered_apprentice" | "fellow_craft" | "master_mason" | "installed_master";
type Title = "Bro" | "W Bro" | "VW Bro" | "RW Bro";
type Status = "pending" | "active" | "suspended" | "year_out" | "resigned" | "excluded" | "deceased";

const SECRETARY_RETURN_LABELS: Record<string, string> = {
  form_p: "Form P",
  lp_a5_certificate: "LP&A5 certificate application",
  candidate_letter: "Candidate letter",
  clearance_letter: "Clearance letter",
  change_of_status: "Change of status",
  installation_return: "Installation Return",
  provincial_return: "Provincial Return",
  other: "Other",
};

const TITLES: Title[] = ["Bro", "W Bro", "VW Bro", "RW Bro"];
const STATUSES: { value: Status; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "year_out", label: "Year Out" },
  { value: "suspended", label: "Suspended" },
  { value: "resigned", label: "Resigned" },
  { value: "excluded", label: "Excluded" },
  { value: "deceased", label: "Deceased" },
];

const DEGREE_LABEL: Record<Degree, string> = {
  entered_apprentice: "Entered Apprentice",
  fellow_craft: "Fellow Craft",
  master_mason: "Master Mason",
  installed_master: "Installed Master",
};

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  title: Title | null;
  first_name: string | null;
  middle_name: string | null;
  last_name: string | null;
  preferred_name: string | null;
  post_nominals: string | null;
  provincial_rank: string | null;
  grand_rank: string | null;
  date_of_birth: string | null;
  initiation_date: string | null;
  rank: string | null;
  ugle_reg_number: string | null;
  mmh_number?: string | null;
  rose_croix_number?: string | null;
  mother_lodge: string | null;
  status: Status;
  status_changed_at: string | null;
  degree: Degree;
  is_past_master: boolean;
  is_royal_arch: boolean;
  is_honorary_member: boolean;
  is_ugle_portal_registered: boolean;
  passing_date: string | null;
  raising_date: string | null;
  joined_lodge_date: string | null;
  address_line1: string | null;
  address_line2: string | null;
  address_line3: string | null;
  town: string | null;
  county: string | null;
  postcode: string | null;
  phone?: string | null;
  dietary_requirements?: string | null;
  created_at: string;
};

type Role = { user_id: string; role: "member" | "admin" | "almoner" | "secretary" | "assistant_secretary" | "worshipful_master" | "director_of_ceremonies" };

type Notice = {
  id: string;
  title: string;
  body: string;
  event_date: string | null;
  created_at: string;
};

const EMPTY_FORM = {
  id: "" as string,
  email: "",
  title: "" as "" | Title,
  first_name: "",
  middle_name: "",
  last_name: "",
  preferred_name: "",
  post_nominals: "",
  provincial_rank: "",
  grand_rank: "",
  date_of_birth: "",
  initiation_date: "",
  degree: "master_mason" as Degree,
  is_past_master: false,
  is_royal_arch: false,
  is_honorary_member: false,
  rank: "",
  status: "active" as Status,
  status_changed_at: "",
  is_ugle_portal_registered: false,
  passing_date: "",
  raising_date: "",
  joined_lodge_date: "",
  address_line1: "",
  address_line2: "",
  address_line3: "",
  town: "",
  county: "",
  postcode: "",
  phone: "",
  dietary_requirements: "",
  ugle_reg_number: "",
  mmh_number: "",
  rose_croix_number: "",
};

export default function MembersAdmin() {
  const { user, isAdmin, isSecretary, isCurrentSecretary } = useAuth();
  // Admin, or the Secretary (role or current office). Not the WM.
  const canManageMembers = isAdmin || isSecretary || isCurrentSecretary;
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [lastSignIn, setLastSignIn] = useState<Record<string, string | null>>({});
  // Ids of members invited but never claimed (ids only; no sign-in data reaches the browser).
  const [unclaimed, setUnclaimed] = useState<Set<string>>(new Set());
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [tab, setTab] = useState<"users" | "add" | "import" | "notices">("users");
  // Use ordinary elements on phones: changing table cells to grid/block can
  // leave anonymous table boxes in mobile WebViews. Keep one set of controls.
  const [stackedMembers, setStackedMembers] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const update = () => setStackedMembers(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const MemberTable = stackedMembers ? "div" : "table";
  const MemberBody = stackedMembers ? "div" : "tbody";
  const MemberRow = stackedMembers ? "div" : "tr";
  const MemberCell = stackedMembers ? "div" : "td";

  const [nTitle, setNTitle] = useState("");
  const [nBody, setNBody] = useState("");
  const [nDate, setNDate] = useState("");

  // Member form (create + edit)
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const isEdit = !!form.id;
  const signaturesOn = useOfficerSignaturesEnabled();
  const [sigOpen, setSigOpen] = useState(false);
  const navigate = useNavigate();
  const [memberReturns, setMemberReturns] = useState<any[]>([]);

  useEffect(() => {
    if (!form.id) {
      setMemberReturns([]);
      return;
    }
    (async () => {
      const { data } = await (supabase.from as any)("secretary_returns")
        .select("id,return_type,status,date_submitted,date_due,file_path")
        .eq("member_id", form.id)
        .order("created_at", { ascending: false });
      setMemberReturns(data ?? []);
    })();
  }, [form.id]);

  const openReturnFile = async (path: string) => {
    const { data, error } = await supabase.storage.from("secretary-returns").createSignedUrl(path, 300);
    if (error || !data) return toast.error(error?.message ?? "Could not open file");
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const load = async () => {
    const [{ data: p, error: pErr }, { data: r, error: rErr }, { data: n, error: nErr }] = await Promise.all([
      (supabase as any).rpc("get_admin_profiles"),
      supabase.from("user_roles").select("user_id,role"),
      supabase.from("member_notices").select("*").order("created_at", { ascending: false }),
    ]);
    if (pErr) toast.error(`Could not load members: ${pErr.message}`);
    if (rErr) toast.error(`Could not load roles: ${rErr.message}`);
    if (nErr) toast.error(`Could not load notices: ${nErr.message}`);
    const baseProfiles = (p as Profile[]) ?? [];
    // Merge sensitive fields (DOB, address, phone, UGLE no.) via secure RPC
    const ids = baseProfiles.map((x) => x.id);
    let merged: Profile[] = baseProfiles;
    if (ids.length) {
      const { data: pii, error: piiErr } = await (supabase as any).rpc("get_profiles_pii", { _ids: ids });
      if (piiErr) toast.error(`Could not load member contact details: ${piiErr.message}`);
      const idx: Record<string, Partial<Profile>> = {};
      for (const row of (pii as Partial<Profile>[]) ?? []) if (row.id) idx[row.id] = row;
      merged = baseProfiles.map((b) => ({ ...b, ...(idx[b.id] ?? {}) }));
    }
    setProfiles(merged);
    setRoles((r as Role[]) ?? []);
    setNotices((n as Notice[]) ?? []);
    const { data: ls } = await (supabase as any).rpc("get_members_last_sign_in");
    const lmap: Record<string, string | null> = {};
    for (const row of (ls as { user_id: string; last_sign_in_at: string | null }[]) ?? []) {
      lmap[row.user_id] = row.last_sign_in_at;
    }
    setLastSignIn(lmap);
    const { data: uc } = await (supabase as any).rpc("get_unclaimed_member_ids");
    setUnclaimed(new Set(((uc as string[]) ?? []).filter(Boolean)));
  };

  const resendInvite = async (p: Profile) => {
    if (resendingId) return;
    setResendingId(p.id);
    const { data, error } = await supabase.functions.invoke("admin-resend-invite", { body: { id: p.id } });
    setResendingId(null);
    if (error || (data as any)?.error) {
      toast.error(await readFunctionError(error, data, "Could not send the invite"));
      load();
      return;
    }
    toast.success(`Invite sent to ${(data as any)?.email ?? p.email}`);
  };
  useEffect(() => {
    load();
  }, []);

  // Deep link from the monthly "missing Grand Lodge number" email: #member-<id>
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    const m = /^#member-([0-9a-f-]{36})$/i.exec(window.location.hash);
    if (!m || !profiles.length) return;
    const p = profiles.find((x) => x.id === m[1]);
    if (!p) return;
    setHighlightId(m[1]);
    startEdit(p);
    window.setTimeout(() => {
      const input = document.getElementById("form-ugle_reg_number") as HTMLInputElement | null;
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
    }, 50);
  }, [profiles.length]);

  const [pendingStatus, setPendingStatus] = useState<{ id: string; name: string; status: Status } | null>(null);
  const requestStatus = (p: Profile, status: Status) => {
    if (status === p.status) return;
    if (CONFIRM_STATUSES.includes(status)) setPendingStatus({ id: p.id, name: p.full_name || p.email || "this member", status });
    else setStatus(p.id, status);
  };

  const setStatus = async (id: string, status: Profile["status"]) => {
    // Server checks admin or current Secretary; no-change raises an error.
    const { error } = await (supabase as any).rpc("set_member_status", { _member: id, _status: status });
    if (error) toast.error(`Status not changed: ${error.message}`);
    else {
      toast.success(`Member ${status}`);
      load();
    }
  };

  const toggleAdmin = async (uid: string, makeAdmin: boolean) => {
    if (makeAdmin) {
      const { error } = await supabase.from("user_roles").insert({ user_id: uid, role: "admin" });
      if (error) toast.error(error.message);
      else toast.success("Promoted to admin");
    } else {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "admin");
      if (error) toast.error(error.message);
      else toast.success("Admin removed");
    }
    load();
  };

  const toggleAlmoner = async (uid: string, makeAlmoner: boolean) => {
    if (makeAlmoner) {
      const { error } = await supabase.from("user_roles").insert({ user_id: uid, role: "almoner" });
      if (error) toast.error(error.message);
      else toast.success("Assigned Almoner role");
    } else {
      const { data, error } = await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "almoner").select("id");
      if (error) toast.error(error.message);
      else if (!data?.length) toast.error("Not changed — you don't have permission to do this.");
      else toast.success("Almoner role removed");
    }
    load();
  };


  const deleteMember = async (p: Profile) => {
    if (user && p.id === user.id) {
      toast.error("You cannot delete your own account");
      return;
    }
    const name = p.full_name || p.email || "this member";
    if (!window.confirm(`Permanently delete ${name}? This removes their profile and all related records. This cannot be undone.`)) return;
    await supabase.from("user_roles").delete().eq("user_id", p.id);
    const { error } = await supabase.from("profiles").delete().eq("id", p.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Member deleted");
      load();
    }
  };

  const addNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("member_notices").insert({
      title: nTitle.trim(),
      body: nBody.trim(),
      event_date: nDate ? new Date(nDate).toISOString() : null,
      author_id: user.id,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("Notice posted");
      setNTitle("");
      setNBody("");
      setNDate("");
      load();
    }
  };

  const deleteNotice = async (id: string) => {
    if (!confirm("Delete this notice?")) return;
    const { data, error } = await supabase.from("member_notices").delete().eq("id", id).select("id");
    if (error) toast.error(error.message);
    else if (!data?.length) toast.error("Not deleted — you don't have permission to do this.");
    else toast.success("Notice deleted");
    load();
  };

  const startEdit = (p: Profile) => {
    setForm({
      id: p.id,
      email: p.email ?? "",
      title: (p.title as Title) ?? "",
      first_name: p.first_name ?? "",
      middle_name: p.middle_name ?? "",
      last_name: p.last_name ?? "",
      preferred_name: p.preferred_name ?? "",
      post_nominals: p.post_nominals ?? "",
      provincial_rank: p.provincial_rank ?? "",
      grand_rank: p.grand_rank ?? "",
      date_of_birth: p.date_of_birth ?? "",
      initiation_date: p.initiation_date ?? "",
      degree: p.degree,
      is_past_master: p.is_past_master,
      is_royal_arch: p.is_royal_arch,
      is_honorary_member: p.is_honorary_member,
      rank: p.rank ?? "",
      status: p.status,
      status_changed_at: p.status_changed_at ?? "",
      is_ugle_portal_registered: p.is_ugle_portal_registered ?? false,
      passing_date: p.passing_date ?? "",
      raising_date: p.raising_date ?? "",
      joined_lodge_date: p.joined_lodge_date ?? "",
      address_line1: p.address_line1 ?? "",
      address_line2: p.address_line2 ?? "",
      address_line3: p.address_line3 ?? "",
      town: p.town ?? "",
      county: p.county ?? "",
      postcode: p.postcode ?? "",
      phone: p.phone ?? "",
      dietary_requirements: p.dietary_requirements ?? "",
      ugle_reg_number: p.ugle_reg_number ?? "",
      mmh_number: p.mmh_number ?? "",
      rose_croix_number: p.rose_croix_number ?? "",
    });
    setTab("add");
  };

  const resetForm = () => setForm(EMPTY_FORM);

  const entryType: "initiate" | "joiner" =
    form.joined_lodge_date && form.joined_lodge_date !== form.initiation_date ? "joiner" : "initiate";

  const setEntryType = (t: "initiate" | "joiner") => {
    if (t === "initiate") {
      setForm({ ...form, joined_lodge_date: "" });
    } else {
      setForm({ ...form, joined_lodge_date: form.joined_lodge_date || form.initiation_date });
    }
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.first_name.trim() || !form.last_name.trim()) {
      toast.error("Title, first name, last name and email are required");
      return;
    }
    const prevStatus = form.id ? profiles.find((x) => x.id === form.id)?.status : undefined;
    if (
      CONFIRM_STATUSES.includes(form.status) &&
      form.status !== prevStatus &&
      !window.confirm(`Mark ${form.first_name} ${form.last_name} as ${STATUSES.find((s) => s.value === form.status)?.label}? Please check you have the right member.`)
    ) {
      return;
    }
    setBusy(true);
    // For initiates, joined_lodge_date mirrors initiation_date so KPI "movement in" still works.
    const joinedLodge =
      entryType === "initiate"
        ? form.initiation_date || null
        : form.joined_lodge_date || null;
    const payload: Record<string, unknown> = {
      email: form.email.trim(),
      title: form.title || null,
      first_name: form.first_name.trim(),
      middle_name: form.middle_name.trim() || null,
      last_name: form.last_name.trim(),
      preferred_name: form.preferred_name.trim() || null,
      post_nominals: form.post_nominals.trim() || null,
      provincial_rank: form.provincial_rank.trim() || null,
      grand_rank: form.grand_rank.trim() || null,
      date_of_birth: form.date_of_birth || null,
      initiation_date: form.initiation_date || null,
      degree: form.degree,
      is_past_master: form.is_past_master,
      is_royal_arch: form.is_royal_arch,
      is_honorary_member: form.is_honorary_member,
      rank: form.rank.trim() || null,
      status: form.status,
      status_changed_at: form.status_changed_at || null,
      is_ugle_portal_registered: form.is_ugle_portal_registered,
      passing_date: form.passing_date || null,
      raising_date: form.raising_date || null,
      joined_lodge_date: joinedLodge,
      address_line1: form.address_line1.trim() || null,
      address_line2: form.address_line2.trim() || null,
      address_line3: form.address_line3.trim() || null,
      town: form.town.trim() || null,
      county: form.county.trim() || null,
      postcode: form.postcode.trim() || null,
      phone: form.phone.trim() || null,
      dietary_requirements: form.dietary_requirements.trim() || null,
      ugle_reg_number: form.ugle_reg_number.trim() || null,
      mmh_number: form.mmh_number.trim() || null,
      rose_croix_number: form.rose_croix_number.trim() || null,
    };
    if (form.id) payload.id = form.id;

    const { data, error } = await supabase.functions.invoke("admin-invite-member", { body: payload });
    setBusy(false);

    if (error || (data as { error?: unknown })?.error) {
      toast.error(await readFunctionError(error, data, "Could not save member"));
      return;
    }
    toast.success(isEdit ? "Member updated" : `${form.first_name} ${form.last_name} added`);
    resetForm();
    setTab("users");
    load();
  };

  const isAdminUser = (uid: string) => roles.some((r) => r.user_id === uid && r.role === "admin");
  const isAlmonerUser = (uid: string) => roles.some((r) => r.user_id === uid && r.role === "almoner");


  const inputCls =
    "w-full bg-navy border border-gold/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gold";
  const labelCls = "text-xs uppercase tracking-wider text-primary-foreground/80 block";

  if (!canManageMembers) {
    return (
      <MembersLayout>
        <p className="text-primary-foreground/70">You don't have permission to view Member Management.</p>
      </MembersLayout>
    );
  }

  return (
    <MembersLayout>
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-gold mb-2">Admin</h1>
        <p className="text-sm text-primary-foreground/80">Manage members, roles, and notices.</p>
      </div>


      <div className="flex flex-wrap gap-x-1 gap-y-0 border-b border-gold/15 mb-6">
        {((isAdmin ? ["users", "add", "import", "notices"] : ["users", "add", "import"]) as ("users" | "add" | "import" | "notices")[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              if (t === "add" && tab !== "add") resetForm();
              setTab(t);
            }}
            className={`px-2 sm:px-3 py-2 min-h-11 text-sm uppercase tracking-wider border-b-2 -mb-px ${
              tab === t ? "border-gold text-gold" : "border-transparent text-primary-foreground/80 hover:text-gold"
            }`}
          >
            {t === "add" ? (isEdit ? "Edit Member" : "Add Member") : t === "import" ? "Import" : t}
          </button>
        ))}
      </div>

      {tab === "import" && <MemberImport onDone={load} />}

      {tab === "users" && (
        <div className="bg-navy-dark/60 border border-gold/15 rounded-sm lg:overflow-x-auto">
          <MemberTable role={stackedMembers ? "group" : undefined} aria-label="Members" className="block w-full min-w-0 text-sm lg:table">
            {!stackedMembers && <thead className="hidden lg:table-header-group text-xs uppercase tracking-wider text-primary-foreground/80">
              <tr>
                <th className="text-left p-3">Member</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Last logged on</th>
                <th className="text-left p-3">Role</th>
                <th className="text-left p-3">Flags</th>
                <th className="text-right p-3 sticky right-0 bg-navy-dark">Actions</th>
              </tr>
            </thead>}
            <MemberBody className="block lg:table-row-group divide-y divide-gold/10">
              {[...profiles].sort((a, b) => {
                const aLast = (a.last_name || "").trim();
                const bLast = (b.last_name || "").trim();
                if (aLast && !bLast) return -1;
                if (!aLast && bLast) return 1;
                const lastCmp = aLast.localeCompare(bLast, undefined, { sensitivity: "base" });
                if (lastCmp !== 0) return lastCmp;
                return (a.first_name || "").localeCompare(b.first_name || "", undefined, { sensitivity: "base" });
              }).map((p) => (
                <MemberRow
                  key={p.id}
                  id={`member-${p.id}`}
                  className={`grid grid-cols-2 min-w-0 p-3 gap-x-3 gap-y-3 lg:table-row lg:p-0 lg:gap-0 ${highlightId === p.id ? "bg-gold/10 outline outline-2 outline-gold" : ""}`}
                >
                  <MemberCell className="block col-span-2 min-w-0 lg:table-cell lg:p-3">
                    <p data-member-name className="font-medium text-primary-foreground break-words [overflow-wrap:anywhere]">{formatMemberLine(p as any) || "(No name)"}</p>
                    <p data-member-email className="text-xs text-primary-foreground/80 lg:text-primary-foreground/80 break-words [overflow-wrap:anywhere]">{p.email}</p>
                    {unclaimed.has(p.id) && (
                      <p data-member-unclaimed className="mt-1 text-xs font-sans text-amber-400">Invite not claimed</p>
                    )}
                    {(p.provincial_rank || p.grand_rank) && (
                      <p data-member-rank className="text-xs text-primary-foreground/80 lg:text-[11px] lg:text-primary-foreground/80 mt-1 break-words [overflow-wrap:anywhere]">
                        {p.grand_rank ? `Grand: ${p.grand_rank}` : `Prov: ${p.provincial_rank}`}
                      </p>
                    )}
                  </MemberCell>
                  <MemberCell data-member-status className="block min-w-0 text-xs uppercase tracking-wider lg:table-cell lg:p-3">
                    <span className="block mb-1 text-primary-foreground/80 lg:hidden">Status</span>
                    <span
                      className={
                        p.status === "active"
                          ? "text-gold"
                          : p.status === "pending"
                          ? "text-amber-400"
                          : "text-red-400"
                      }
                    >
                      {p.status}
                    </span>
                  </MemberCell>
                  <MemberCell className="block min-w-0 text-xs text-primary-foreground/70 lg:table-cell lg:p-3 lg:whitespace-nowrap">
                    <span className="block mb-1 text-primary-foreground/80 lg:hidden">Last logged on</span>
                    {lastSignIn[p.id]
                      ? new Date(lastSignIn[p.id] as string).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                      : <span className="text-primary-foreground/80">Never</span>}
                  </MemberCell>
                  <MemberCell className="block min-w-0 text-xs uppercase tracking-wider lg:table-cell lg:p-3">
                    <span className="block mb-1 text-primary-foreground/80 lg:hidden">Role</span>
                    {isAdminUser(p.id) ? "Admin" : "Member"}
                    {isAlmonerUser(p.id) && <div className="text-gold normal-case tracking-normal text-[10px]">Almoner</div>}
                  </MemberCell>

                  <MemberCell className="block min-w-0 lg:table-cell lg:p-3 text-[11px] text-primary-foreground/70 space-y-0.5">
                    <div>{DEGREE_LABEL[p.degree]}</div>
                    {p.is_past_master && <div className="text-gold">PM</div>}
                    {p.is_royal_arch && <div>RA</div>}
                    {p.is_honorary_member && <div>Honorary</div>}
                  </MemberCell>
                  <MemberCell data-member-actions className="block col-span-2 min-w-0 border-t border-gold/10 pt-3 lg:table-cell lg:border-0 lg:p-3 lg:sticky lg:right-0 lg:bg-navy-dark">
                    <div className="flex w-full min-w-0 flex-wrap items-center gap-2 lg:w-auto lg:gap-1 lg:flex-nowrap lg:justify-end [&>button]:shrink-0">
                      <Button variant="ghost" size="icon"
                        onClick={() => startEdit(p)}
                        className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center p-1.5 text-primary-foreground/70 hover:text-gold hover:bg-gold/10 rounded-sm"
                        aria-label="Edit member"
                        title="Edit member"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      {unclaimed.has(p.id) && (
                        <Button variant="ghost"
                          onClick={() => resendInvite(p)}
                          disabled={resendingId === p.id}
                          className="min-h-[48px] h-auto inline-flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-sans text-gold hover:text-gold hover:bg-gold/10 rounded-sm"
                          aria-label={`Resend invite to ${p.full_name || p.email}`}
                          title="Resend invite"
                        >
                          <MailPlus className="w-4 h-4" aria-hidden="true" />
                          {resendingId === p.id ? "Sending…" : "Resend invite"}
                        </Button>
                      )}
                      {(isAdmin || user?.id !== p.id) && p.status !== "active" && (
                        <Button variant="ghost" size="icon"
                          onClick={() => setStatus(p.id, "active")}
                          className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center p-1.5 text-gold hover:bg-gold/10 rounded-sm"
                          aria-label={p.status === "pending" ? "Approve" : "Reactivate"}
                          title={p.status === "pending" ? "Approve" : "Reactivate"}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
                      {(isAdmin || user?.id !== p.id) && p.status !== "suspended" && (
                        <Button variant="ghost" size="icon"
                          onClick={() => setStatus(p.id, "suspended")}
                          className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center p-1.5 text-red-400 hover:bg-red-500/10 rounded-sm"
                          aria-label="Suspend"
                          title="Suspend"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                      {(isAdmin || user?.id !== p.id) && (
                        <select
                          value={p.status}
                          onChange={(e) => requestStatus(p, e.target.value as Status)}
                          aria-label={`Change status for ${p.full_name}`}
                          title="Change status"
                          className="min-h-[48px] min-w-0 max-w-[8.5rem] shrink-0 bg-navy-dark/60 border border-gold/30 rounded-sm px-2 text-xs text-primary-foreground"
                        >
                          {STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      )}
                      {isAdmin && (
                        <Button variant="ghost" size="icon"
                          onClick={() => toggleAdmin(p.id, !isAdminUser(p.id))}
                          className="min-h-[48px] min-w-[48px] lg:min-h-0 lg:min-w-0 lg:h-auto lg:w-auto p-1.5 text-primary-foreground/70 hover:text-gold hover:bg-gold/10 rounded-sm"
                          aria-label={isAdminUser(p.id) ? "Remove admin" : "Make admin"}
                          title={isAdminUser(p.id) ? "Remove admin" : "Make admin"}
                        >
                          {isAdminUser(p.id) ? (
                            <ShieldMinus className="w-4 h-4" />
                          ) : (
                            <ShieldPlus className="w-4 h-4" />
                          )}
                        </Button>
                      )}
                      {isAdmin && (
                      <Button variant="ghost" size="icon"
                        onClick={() => toggleAlmoner(p.id, !isAlmonerUser(p.id))}
                        className={`min-h-[48px] min-w-[48px] lg:min-h-0 lg:min-w-0 lg:h-auto lg:w-auto p-1.5 rounded-sm ${isAlmonerUser(p.id) ? "text-gold bg-gold/10" : "text-primary-foreground/70 hover:text-gold hover:bg-gold/10"}`}
                        aria-label={isAlmonerUser(p.id) ? "Remove Almoner role" : "Assign Almoner role"}
                        title={isAlmonerUser(p.id) ? "Remove Almoner role" : "Assign Almoner role"}
                      >
                        <HeartHandshake className="w-4 h-4" />
                      </Button>
                      )}

                      {isAdmin && user?.id !== p.id && (
                        <Button variant="ghost" size="icon"
                          onClick={() => deleteMember(p)}
                          className="min-h-[48px] min-w-[48px] lg:min-h-0 lg:min-w-0 lg:h-auto lg:w-auto p-1.5 text-red-400 hover:bg-red-500/10 rounded-sm"
                          aria-label="Delete member"
                          title="Delete member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </MemberCell>
                </MemberRow>
              ))}
            </MemberBody>
          </MemberTable>
        </div>
      )}

      {tab === "add" && (
        <form
          onSubmit={saveMember}
          className="bg-navy-dark/60 border border-gold/15 rounded-sm p-5 space-y-4 max-w-2xl"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-gold">
              {isEdit ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <h2 className="font-serif text-base">
                {isEdit ? "Edit member" : "Pre-create a member"}
              </h2>
            </div>
            {isEdit && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs uppercase tracking-wider text-primary-foreground/80 hover:text-gold"
              >
                + New instead
              </button>
            )}
          </div>

          {!isEdit && (
            <p className="text-xs text-primary-foreground/80">
              Adds the brother to the portal with an active account so he can sign in via magic
              link or Google straight away — no registration step required.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            <label className={`${labelCls} sm:col-span-2`}>
              Title
              <select
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value as "" | Title })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              >
                <option value="">—</option>
                {TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}.
                  </option>
                ))}
              </select>
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              First name
              <input
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              Middle name(s)
              <input
                value={form.middle_name}
                onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
                placeholder="e.g. Philip Gower"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              Last name
              <input
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-3`}>
              Preferred name
              <input
                value={form.preferred_name}
                onChange={(e) => setForm({ ...form, preferred_name: e.target.value })}
                placeholder="e.g. Jules (defaults to first name)"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-3`}>
              Post-nominals
              <input
                value={form.post_nominals}
                onChange={(e) => setForm({ ...form, post_nominals: e.target.value })}
                placeholder="e.g. PProvJGW, MBE"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-6`}>
              Email address
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-6`}>
              Mobile phone
              <input
                type="tel"
                inputMode="tel"
                maxLength={40}
                placeholder="07..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={`mt-1 min-h-[44px] ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-3`}>
              Provincial rank
              <input
                value={form.provincial_rank}
                onChange={(e) => setForm({ ...form, provincial_rank: e.target.value })}
                placeholder="e.g. PPrJGW"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Grand rank
              <input
                value={form.grand_rank}
                onChange={(e) => setForm({ ...form, grand_rank: e.target.value })}
                placeholder="e.g. PAGDC"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-3`}>
              Date of birth
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              Entry type
              <select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as "initiate" | "joiner")}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              >
                <option value="initiate">Initiate (I)</option>
                <option value="joiner">Joiner (J)</option>
              </select>
            </label>
            <label className={`${labelCls} sm:col-span-4`}>
              {entryType === "joiner" ? "Original initiation date" : "Initiation date"}
              <input
                type="date"
                value={form.initiation_date}
                onChange={(e) => setForm({ ...form, initiation_date: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>

            <label className={`${labelCls} sm:col-span-6`}>
              Degree
              <select
                value={form.is_past_master ? "past_master" : form.degree}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "past_master") {
                    setForm({ ...form, is_past_master: true, degree: "master_mason" });
                  } else {
                    setForm({ ...form, is_past_master: false, degree: v as Degree });
                  }
                }}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              >
                <option value="entered_apprentice">Entered Apprentice</option>
                <option value="fellow_craft">Fellow Craft</option>
                <option value="master_mason">Master Mason</option>
                <option value="past_master">Past Master (incl. Installed Masters ritual)</option>
              </select>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              Date Passed (FC)
              <input
                type="date"
                value={form.passing_date}
                onChange={(e) => setForm({ ...form, passing_date: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              Date Raised (MM)
              <input
                type="date"
                value={form.raising_date}
                onChange={(e) => setForm({ ...form, raising_date: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            {entryType === "joiner" && (
              <label className={`${labelCls} sm:col-span-2`}>
                Joined this Lodge
                <input
                  type="date"
                  value={form.joined_lodge_date}
                  onChange={(e) => setForm({ ...form, joined_lodge_date: e.target.value })}
                  className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
                />
              </label>
            )}

            <div className="sm:col-span-6 pt-2 mt-2 border-t border-gold/10">
              <p className="text-xs uppercase tracking-wider text-gold mb-2">Address</p>
            </div>
            <label className={`${labelCls} sm:col-span-3`}>
              Address line 1
              <input
                value={form.address_line1}
                onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Address line 2
              <input
                value={form.address_line2}
                onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Address line 3
              <input
                value={form.address_line3}
                onChange={(e) => setForm({ ...form, address_line3: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Town
              <input
                value={form.town}
                onChange={(e) => setForm({ ...form, town: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              County
              <input
                value={form.county}
                onChange={(e) => setForm({ ...form, county: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Post code
              <input
                value={form.postcode}
                onChange={(e) => setForm({ ...form, postcode: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground uppercase`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Grand Lodge Ref. No.
              <input
                id="form-ugle_reg_number"
                value={form.ugle_reg_number}
                maxLength={40}
                inputMode="numeric"
                placeholder="Not yet recorded"
                onChange={(e) => setForm({ ...form, ugle_reg_number: e.target.value })}
                className={`mt-1 min-h-[44px] ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              MMH Number
              <input
                id="form-mmh_number"
                value={form.mmh_number}
                maxLength={40}
                inputMode="numeric"
                placeholder="Not yet recorded"
                aria-describedby="hint-mmh_number"
                onChange={(e) => setForm({ ...form, mmh_number: e.target.value })}
                className={`mt-1 min-h-[44px] ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
              <span id="hint-mmh_number" className="mt-1 block text-[11px] normal-case tracking-normal text-primary-foreground/80">Mark Masons' Hall — same across Mark, RAM and companion Orders</span>
            </label>
            <label className={`${labelCls} sm:col-span-3`}>
              Rose Croix Number
              <input
                id="form-rose_croix_number"
                value={form.rose_croix_number}
                maxLength={40}
                inputMode="numeric"
                placeholder="Not yet recorded"
                aria-describedby="hint-rose_croix_number"
                onChange={(e) => setForm({ ...form, rose_croix_number: e.target.value })}
                className={`mt-1 min-h-[44px] ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
              <span id="hint-rose_croix_number" className="mt-1 block text-[11px] normal-case tracking-normal text-primary-foreground/80">Ancient and Accepted Rite (Supreme Council 33°)</span>
            </label>
            <label className={`${labelCls} sm:col-span-6`}>
              Dietary requirements / allergies
              <textarea
                value={form.dietary_requirements}
                maxLength={500}
                rows={2}
                onChange={(e) => setForm({ ...form, dietary_requirements: e.target.value })}
                placeholder="e.g. Vegetarian; nut allergy"
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
            </label>


            <label className={`${labelCls} sm:col-span-3`}>
              Member status
              <select
                value={form.status}
                disabled={!isAdmin && !!form.id && form.id === user?.id}
                title={!isAdmin && !!form.id && form.id === user?.id ? "You cannot change your own status" : undefined}
                onChange={(e) => {
                  const next = e.target.value as Status;
                  setForm({
                    ...form,
                    status: next,
                    status_changed_at:
                      next !== form.status
                        ? new Date().toISOString().slice(0, 10)
                        : form.status_changed_at,
                  });
                }}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            <label className={`${labelCls} sm:col-span-3`}>
              Status changed on
              <input
                type="date"
                value={form.status_changed_at}
                onChange={(e) => setForm({ ...form, status_changed_at: e.target.value })}
                className={`mt-1 ${inputCls} normal-case tracking-normal text-primary-foreground`}
              />
              <span className="block mt-1 text-xs normal-case tracking-normal text-primary-foreground/80">
                Defaults to today when you change the status — edit it for historical dates.
              </span>
            </label>

            <div className="sm:col-span-6 flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_royal_arch}
                  onChange={(e) => setForm({ ...form, is_royal_arch: e.target.checked })}
                  className="accent-gold w-4 h-4"
                />
                Royal Arch
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_honorary_member}
                  onChange={(e) => setForm({ ...form, is_honorary_member: e.target.checked })}
                  className="accent-gold w-4 h-4"
                />
                Honorary member
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_ugle_portal_registered}
                  onChange={(e) => setForm({ ...form, is_ugle_portal_registered: e.target.checked })}
                  className="accent-gold w-4 h-4"
                />
                UGLE Portal registered
              </label>
            </div>
          </div>


          {isEdit && (
            <div className="border-t border-gold/15 pt-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-gold">
                  <FileCheck className="w-4 h-4" />
                  <h3 className="font-serif text-sm">Returns &amp; Certificates</h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/members/admin/returns")}
                  className="text-xs uppercase tracking-wider text-primary-foreground/80 hover:text-gold"
                >
                  Log a return for this member
                </button>
              </div>
              {memberReturns.length === 0 ? (
                <p className="text-xs text-primary-foreground/80">No returns logged for this member.</p>
              ) : (
                <ul className="space-y-1">
                  {memberReturns.map((r) => (
                    <li key={r.id} className="text-xs text-primary-foreground/75 flex items-center gap-2 flex-wrap">
                      <span className="text-gold/90">{SECRETARY_RETURN_LABELS[r.return_type] ?? r.return_type}</span>
                      <span>· {r.date_submitted ?? r.date_due ?? "—"}</span>
                      <span>· {r.status}</span>
                      {r.file_path && (
                        <button
                          type="button"
                          onClick={() => openReturnFile(r.file_path)}
                          className="inline-flex items-center gap-1 text-gold hover:underline"
                        >
                          <Download className="w-3 h-3" /> File
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              disabled={busy}
              className="bg-gold-shimmer text-accent-foreground px-4 py-2 rounded-sm text-sm font-semibold disabled:opacity-50"
            >
              {busy ? "Saving…" : isEdit ? "Save changes" : "Add member"}
            </button>
            {isEdit && signaturesOn && (
              <button type="button" onClick={() => setSigOpen(true)}
                className="min-h-11 px-4 py-2 rounded-sm text-sm font-semibold border border-gold/70 text-gold hover:bg-gold/10">
                Signature
              </button>
            )}
            {isEdit && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setTab("users");
                }}
                className="text-sm text-primary-foreground/80 hover:text-gold"
              >
                Cancel
              </button>
            )}
          </div>
          {isEdit && signaturesOn && (
            <Dialog open={sigOpen} onOpenChange={setSigOpen}>
              <DialogContent className="bg-navy-dark border-gold/30 max-h-[90vh] overflow-y-auto w-[calc(100vw-1rem)] max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-serif text-gold">Signature for {[form.first_name, form.last_name].filter(Boolean).join(" ") || "this member"}</DialogTitle>
                  <DialogDescription className="text-primary-foreground/80">
                    Acting on the member's behalf. A consent note, date and confirmation are required and recorded.
                  </DialogDescription>
                </DialogHeader>
                <SignatureCapture memberId={form.id!} memberName={[form.first_name, form.last_name].filter(Boolean).join(" ")} onBehalf />
              </DialogContent>
            </Dialog>
          )}
        </form>
      )}

      {tab === "notices" && isAdmin && (
        <div className="space-y-6">
          <form onSubmit={addNotice} className="bg-navy-dark/60 border border-gold/15 rounded-sm p-5 space-y-3">
            <div className="flex items-center gap-2 text-gold">
              <Plus className="w-4 h-4" />
              <h2 className="font-serif text-base">Post a notice</h2>
            </div>
            <input
              required
              value={nTitle}
              onChange={(e) => setNTitle(e.target.value)}
              placeholder="Title"
              className={inputCls}
            />
            <textarea
              required
              value={nBody}
              onChange={(e) => setNBody(e.target.value)}
              placeholder="Message…"
              rows={4}
              className={inputCls}
            />
            <input
              type="datetime-local"
              value={nDate}
              onChange={(e) => setNDate(e.target.value)}
              className={inputCls}
            />
            <button className="bg-gold-shimmer text-accent-foreground px-4 py-2 rounded-sm text-sm font-semibold">
              Post notice
            </button>
          </form>

          <ul className="space-y-3">
            {notices.map((n) => (
              <li
                key={n.id}
                className="bg-navy-dark/60 border border-gold/15 rounded-sm p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="font-semibold">{n.title}</p>
                  {n.event_date && (
                    <p className="text-[11px] text-gold mb-1">
                      {new Date(n.event_date).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  )}
                  <p className="text-xs text-primary-foreground/70 whitespace-pre-wrap">{n.body}</p>
                </div>
                <button
                  onClick={() => deleteNotice(n.id)}
                  className="text-red-400 p-2 hover:bg-red-500/10 rounded-sm shrink-0"
                  aria-label="Delete notice"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AlertDialog open={!!pendingStatus} onOpenChange={(o) => !o && setPendingStatus(null)}>
        <AlertDialogContent className="bg-navy text-cream border-gold/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-gold">Mark {pendingStatus?.name} as {STATUSES.find((s) => s.value === pendingStatus?.status)?.label}?</AlertDialogTitle>
            <AlertDialogDescription className="text-cream">
              This changes the member's status and records today as the date of change. It can be reversed later, but please check you have the right member.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-[48px] bg-transparent border-gold/60 text-cream hover:bg-navy-light hover:text-cream">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="min-h-[48px] bg-gold text-navy hover:bg-gold/90"
              onClick={() => { if (pendingStatus) setStatus(pendingStatus.id, pendingStatus.status); setPendingStatus(null); }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MembersLayout>
  );
}
