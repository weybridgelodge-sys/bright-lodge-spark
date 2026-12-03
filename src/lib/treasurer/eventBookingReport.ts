// Treasurer event account: which bookings count as paid, which are awaiting payment,
// and how the stored lodge value is shown. Display only; never rewrites rows or figures.
import { eventLodgeOptions, matchLodgeOption, GUEST_LODGE, OTHER_LODGE } from "@/lib/eventLodges";
import { guestRequestsPreview } from "@/lib/guestRequests";

export type ReportBooking = {
  payment_status?: string | null; payment_method?: string | null; created_at?: string | null;
  deposit_paid: boolean; balance_paid: boolean; deposit_pence: number; balance_pence: number;
  total_pence?: number | null; amount_paid_pence?: number | null; ticket_count: number;
};
export type ReportGroup = "paid" | "awaiting" | "hidden";

const HOLD_MS = 30 * 60 * 1000;

/** Unpaid card / Pay by Bank holds lapse after 30 minutes (same rule as the booking list and checkout). */
export const isLapsedHold = (b: ReportBooking, now = Date.now()) =>
  b.payment_status === "pending" && b.payment_method !== "bank_transfer" && !!b.created_at && now - new Date(b.created_at).getTime() > HOLD_MS;

export const moneyReceived = (b: ReportBooking) => b.deposit_paid || b.balance_paid || (b.amount_paid_pence ?? 0) > 0;

/** A genuinely free booking: no deposit, balance or stored total, and not a terminal exclusion. */
export function isNoCharge(b: ReportBooking): boolean {
  const status = (b.payment_status ?? "").trim().toLowerCase();
  return b.deposit_pence + b.balance_pence === 0
    && (b.total_pence ?? 0) === 0
    && status !== "cancelled"
    && status !== "expired"
    && status !== "refunded";
}

/**
 * paid      = any money received, or a no-charge booking (paid, deposit_paid, refunded, or a manual row ticked paid).
 * hidden    = cancelled, expired, or a lapsed unpaid card/Pay by Bank hold, with no money received.
 * awaiting  = everything else, including pending, missing or unknown status.
 */
export function reportGroup(b: ReportBooking, now = Date.now()): ReportGroup {
  if (moneyReceived(b)) return "paid";
  const s = (b.payment_status ?? "").toLowerCase();
  if (s === "cancelled" || s === "expired" || isLapsedHold(b, now)) return "hidden";
  if (isNoCharge(b)) return "paid";
  return "awaiting";
}

/** Tickets counted in the PDF total: only bookings in the paid group whose status is not refunded. */
export const paidTicketTotal = (rows: ReportBooking[], now = Date.now()) =>
  rows.filter((b) => reportGroup(b, now) === "paid" && b.payment_status !== "refunded").reduce((s, b) => s + (b.ticket_count ?? 0), 0);

export function statusLabel(b: ReportBooking): string {
  if (isNoCharge(b)) return "No charge";
  switch (b.payment_status) {
    case "paid": return "Paid";
    case "deposit_paid": return "Deposit paid";
    case "refunded": return "Refunded";
    case "pending": return b.payment_method === "bank_transfer" ? "Awaiting bank transfer" : "Pending";
    case "cancelled": return "Cancelled";
    case "expired": return "Expired";
    default:
      if (b.deposit_paid && b.balance_paid) return "Paid";
      if (b.balance_paid) return "Paid";
      if (b.deposit_paid) return "Deposit paid";
      return "Awaiting payment";
  }
}

export const amountDue = (b: ReportBooking) => Math.max(0, (b.total_pence ?? (b.deposit_pence + b.balance_pence)) - (b.amount_paid_pence ?? 0));

/** Stored lodge_label -> display text. Legacy short values match the event's lodges; unmatched shows as stored. */
export function lodgeDisplay(stored: string | null | undefined, hostingLodges: readonly unknown[] | null | undefined, owningLodge?: string | null): string {
  const raw = (stored ?? "").trim();
  if (!raw) return "";
  const m = matchLodgeOption(raw, eventLodgeOptions(hostingLodges, owningLodge));
  if (m === GUEST_LODGE) return "Guest / not a Freemason";
  if (m === OTHER_LODGE) return "Another lodge";
  return m ?? raw;
}

/** jsPDF's built-in Helvetica draws WinAnsi only; anything else prints as junk (e.g. the old tick). */
const WIN_ANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
export const isPdfSafe = (s: string) => [...s].every((c) => {
  const n = c.codePointAt(0)!;
  return n === 10 || (n >= 32 && n <= 126) || (n >= 160 && n <= 255) || WIN_ANSI_EXTRA.includes(c);
});
/** Replace characters the PDF font cannot draw (guest-entered text). */
export const pdfSafe = (s: string) => [...s].map((c) => (isPdfSafe(c) ? c : "?")).join("");

/**
 * Headcount/catering: a booking counts unless reportGroup says "hidden", and a refunded
 * booking never counts — the guest is not attending, even though money was recorded.
 * Status is compared trimmed and lower-case, exactly as reportGroup does.
 */
export const countsForHeadcount = (b: ReportBooking, now = Date.now()) => {
  if ((b.payment_status ?? "").trim().toLowerCase() === "refunded") return false;
  return reportGroup(b, now) !== "hidden";
};
/** Guests whose booking counts for headcount and catering. */
export function countedGuests<G extends { booking_id: string }>(guests: G[], bookings: (ReportBooking & { id: string })[], now = Date.now()): G[] {
  const ok = new Set(bookings.filter((b) => countsForHeadcount(b, now)).map((b) => b.id));
  return guests.filter((g) => ok.has(g.booking_id));
}

export const CHILD_AGE_MESSAGE = "Please give this child's age (12 and under).";

/** Child ages are required whole numbers from 0 to 12; adult rows always save no age. */
export function childAgeError(isChild: boolean, age: number | string | null | undefined): string | null {
  if (!isChild) return null;
  if (age === null || age === undefined || (typeof age === "string" && !age.trim())) return CHILD_AGE_MESSAGE;
  const value = typeof age === "number" ? age : Number(age);
  return Number.isInteger(value) && value >= 0 && value <= 12 ? null : CHILD_AGE_MESSAGE;
}

export type AttendeeGuest = {
  booking_id: string;
  name?: string | null;
  menu_choice?: string | null;
  allergies?: string | null;
  wine_preorder?: string | null;
  seating_preference?: string | null;
  is_female?: boolean;
  is_vip?: boolean;
  is_child?: boolean | null;
  age?: number | null;
};
export type AttendeeBooking = ReportBooking & {
  id: string;
  payer_name: string;
  lodge_label?: string | null;
  guest_requests?: string | null;
};
export type AttendeeRow = {
  name: string;
  ticket: string;
  age: string;
  bookedBy: string;
  lodge: string;
  menu: string;
  allergies: string;
  flags: string;
  wineSeating: string;
  isChild: boolean;
  ageValue: number | null;
};
export type ChildrenGiftRow = {
  name: string;
  age: string;
  bookedBy: string;
  allergies: string;
  ageValue: number | null;
};

const nameParts = (name: string) => name.trim().toLowerCase().split(/\s+/).filter(Boolean);
const compareText = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;

/**
 * Printable attendee rows. Blank guest records are replaced by ticket placeholders, so
 * every counted booking contributes exactly its named guests plus its missing tickets.
 */
export function buildAttendeeRows(
  guests: AttendeeGuest[],
  bookings: AttendeeBooking[],
  hostingLodges: readonly unknown[] | null | undefined,
  owningLodge?: string | null,
  now = Date.now(),
): AttendeeRow[] {
  // The PDF attendee list always excludes terminal bookings, even if money was recorded.
  const eligible = bookings.filter((b) => {
    const status = (b.payment_status ?? "").trim().toLowerCase();
    return status !== "cancelled" && status !== "expired" && status !== "refunded" && countsForHeadcount(b, now);
  });
  const guestsByBooking = new Map<string, AttendeeGuest[]>();
  for (const guest of countedGuests(guests, eligible, now)) {
    const rows = guestsByBooking.get(guest.booking_id) ?? [];
    rows.push(guest);
    guestsByBooking.set(guest.booking_id, rows);
  }

  const rows: (AttendeeRow & { sortName: string })[] = [];
  for (const booking of eligible) {
    const bookingGuests = guestsByBooking.get(booking.id) ?? [];
    const named = bookingGuests.filter((guest) => (guest.name ?? "").trim());
    const blank = bookingGuests.filter((guest) => !(guest.name ?? "").trim());
    const bookedBy = pdfSafe(booking.payer_name);
    const lodge = pdfSafe(lodgeDisplay(booking.lodge_label, hostingLodges, owningLodge));
    const rowForGuest = (guest: AttendeeGuest, rawName: string, sortName: string) => {
      const isChild = guest.is_child === true;
      const ageValue = isChild && typeof guest.age === "number" && Number.isFinite(guest.age) ? guest.age : null;
      const allergiesAndRequests = [
        (guest.allergies ?? "").trim(),
        guestRequestsPreview(booking.guest_requests),
      ].filter(Boolean).join("; ");
      return {
        name: pdfSafe(rawName),
        ticket: isChild ? "Child (under 12)" : "Adult",
        age: ageValue === null ? "" : String(ageValue),
        bookedBy,
        lodge,
        menu: pdfSafe((guest.menu_choice ?? "").trim()),
        allergies: pdfSafe(allergiesAndRequests),
        flags: pdfSafe([guest.is_female ? "F" : "", guest.is_vip ? "VIP" : ""].filter(Boolean).join(", ")),
        wineSeating: pdfSafe([(guest.wine_preorder ?? "").trim(), (guest.seating_preference ?? "").trim()].filter(Boolean).join("; ")),
        isChild,
        ageValue,
        sortName,
      };
    };
    for (const guest of named) {
      const name = guest.name!.trim();
      rows.push(rowForGuest(guest, name, name));
    }
    const missing = Math.max(0, (booking.ticket_count ?? 0) - named.length);
    for (let i = 0; i < missing; i += 1) {
      const blankGuest = blank[i];
      const row = rowForGuest(
        blankGuest ?? { booking_id: booking.id, is_child: false },
        `Guest of ${booking.payer_name} (name TBC)`,
        "",
      );
      // A completely blank stored guest has no known ticket type; a missing guest row defaults to Adult.
      if (blankGuest && blankGuest.is_child == null) {
        row.ticket = "";
        row.age = "";
        row.ageValue = null;
      }
      rows.push(row);
    }
  }

  return rows.sort((a, b) => {
    const aBlank = !a.sortName.trim();
    const bBlank = !b.sortName.trim();
    if (aBlank !== bBlank) return aBlank ? 1 : -1;
    const aParts = nameParts(a.sortName);
    const bParts = nameParts(b.sortName);
    return compareText(aParts.at(-1) ?? "", bParts.at(-1) ?? "")
      || compareText(aParts[0] ?? "", bParts[0] ?? "")
      || compareText(a.sortName.toLowerCase(), b.sortName.toLowerCase())
      || compareText(a.bookedBy.toLowerCase(), b.bookedBy.toLowerCase())
      || compareText(a.name.toLowerCase(), b.name.toLowerCase());
  }).map(({ sortName: _sortName, ...row }) => row);
}

/** Santa-gift rows use the same counted attendees, with unknown ages after numbered ages. */
export function buildChildrenGiftRows(rows: AttendeeRow[]): ChildrenGiftRow[] {
  return rows.filter((row) => row.isChild).sort((a, b) => {
    if ((a.ageValue === null) !== (b.ageValue === null)) return a.ageValue === null ? 1 : -1;
    return (a.ageValue ?? 0) - (b.ageValue ?? 0)
      || compareText(a.name.toLowerCase(), b.name.toLowerCase())
      || compareText(a.bookedBy.toLowerCase(), b.bookedBy.toLowerCase());
  }).map((row) => ({
    name: row.name,
    age: row.age,
    bookedBy: row.bookedBy,
    allergies: row.allergies,
    ageValue: row.ageValue,
  }));
}

/** Placeholders count as adults unless a stored blank guest explicitly says Child. */
export function attendeeTypeCounts(rows: AttendeeRow[]): { adults: number; children: number } {
  const children = rows.filter((row) => row.isChild).length;
  return { adults: rows.length - children, children };
}
