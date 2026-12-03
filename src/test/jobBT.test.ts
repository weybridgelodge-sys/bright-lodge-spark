import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { attendeeTypeCounts, buildAttendeeRows, buildChildrenGiftRows, childAgeError, CHILD_AGE_MESSAGE, isNoCharge, reportGroup, paidTicketTotal, lodgeDisplay, statusLabel, isPdfSafe, amountDue } from "@/lib/treasurer/eventBookingReport";
import { parseGuestRequests, cleanGuestRequests, guestRequestsPreview } from "@/lib/guestRequests";
import { validateEventForm } from "@/lib/formErrors";
import { buildDuplicatePayload } from "@/lib/eventDuplicate";

const NOW = Date.parse("2026-10-25T20:00:00Z");
const base = { deposit_paid: false, balance_paid: false, deposit_pence: 0, balance_pence: 3590, total_pence: 3590, amount_paid_pence: 0, ticket_count: 1, payment_method: "card", created_at: "2026-10-25T19:50:00Z" };

describe("event account PDF: paid vs awaiting", () => {
  const paid = { ...base, payment_status: "paid", balance_paid: true, amount_paid_pence: 3590, ticket_count: 2 };
  const pending = { ...base, payment_status: "pending", ticket_count: 3 };
  it("paid counts, pending awaits", () => {
    expect(reportGroup(paid, NOW)).toBe("paid");
    expect(reportGroup(pending, NOW)).toBe("awaiting");
    expect(paidTicketTotal([paid, pending], NOW)).toBe(2);
  });
  it("deposit paid counts as paid", () => expect(reportGroup({ ...base, payment_status: "deposit_paid", deposit_paid: true }, NOW)).toBe("paid"));
  it("missing or unknown status awaits, never paid or dropped", () => {
    expect(reportGroup({ ...base, payment_status: null }, NOW)).toBe("awaiting");
    expect(reportGroup({ ...base, payment_status: "weird" }, NOW)).toBe("awaiting");
    expect(statusLabel({ ...base, payment_status: null })).toBe("Awaiting payment");
  });
  it("cancelled, expired and lapsed card holds are hidden", () => {
    expect(reportGroup({ ...base, payment_status: "cancelled" }, NOW)).toBe("hidden");
    expect(reportGroup({ ...base, payment_status: "expired" }, NOW)).toBe("hidden");
    expect(reportGroup({ ...pending, created_at: "2026-10-25T19:00:00Z" }, NOW)).toBe("hidden");
    expect(reportGroup({ ...pending, payment_method: "bank_transfer", created_at: "2026-10-01T00:00:00Z" }, NOW)).toBe("awaiting");
  });
  it("refunded stays listed but adds no tickets", () => {
    const r = { ...paid, payment_status: "refunded" };
    expect(reportGroup(r, NOW)).toBe("paid");
    expect(paidTicketTotal([r], NOW)).toBe(0);
  });
  it("amount due is what is left", () => expect(amountDue(pending)).toBe(3590));
});

describe("event account PDF: no-charge bookings", () => {
  const noCharge = {
    ...base,
    payment_status: "pending",
    payment_method: "manual",
    balance_pence: 0,
    total_pence: null,
    ticket_count: 2,
  };
  it("a manual £0 booking is paid, labelled No charge, and counts its tickets", () => {
    expect(isNoCharge(noCharge)).toBe(true);
    expect(reportGroup(noCharge, NOW)).toBe("paid");
    expect(statusLabel(noCharge)).toBe("No charge");
    expect(paidTicketTotal([noCharge], NOW)).toBe(2);
  });
  it("refunded and cancelled £0 bookings do not count", () => {
    const refunded = { ...noCharge, payment_status: "refunded" };
    const cancelled = { ...noCharge, payment_status: "cancelled" };
    expect(isNoCharge(refunded)).toBe(false);
    expect(isNoCharge(cancelled)).toBe(false);
    expect(reportGroup(cancelled, NOW)).toBe("hidden");
    expect(paidTicketTotal([noCharge, refunded, cancelled], NOW)).toBe(2);
  });
  it("a lapsed £0 card hold stays hidden", () => {
    const lapsed = { ...noCharge, payment_method: "card", created_at: "2026-10-25T19:00:00Z" };
    expect(reportGroup(lapsed, NOW)).toBe("hidden");
    expect(paidTicketTotal([lapsed], NOW)).toBe(0);
  });
});

describe("event account PDF: attendee rows", () => {
  const bookingBase = {
    ...base,
    balance_paid: true,
    amount_paid_pence: 3590,
    payment_status: "paid",
  };
  const bookings = [
    { ...bookingBase, id: "b1", payer_name: "Alice Brown", ticket_count: 2, lodge_label: "Weybridge", guest_requests: "Seat with family" },
    { ...base, id: "b2", payer_name: "Charlie Doe", ticket_count: 1, payment_method: "manual", payment_status: "pending", balance_pence: 0, total_pence: null },
    { ...bookingBase, id: "b3", payer_name: "Cancelled Person", ticket_count: 1, payment_status: "cancelled" },
    { ...bookingBase, id: "b4", payer_name: "Refunded Person", ticket_count: 1, payment_status: "refunded" },
  ];
  const guests = [
    { booking_id: "b1", name: "John Smith", allergies: "No dairy", menu_choice: "Beef", wine_preorder: "Red", seating_preference: "Near door", is_female: true, is_vip: true },
    { booking_id: "b1", name: "  ", menu_choice: "Ignored blank row" },
    { booking_id: "b2", name: "alice smith", menu_choice: "Fish" },
    { booking_id: "b3", name: "Zed Alpha" },
    { booking_id: "b4", name: "Zed Beta" },
  ];

  it("sorts by surname then first name and puts missing-name placeholders last", () => {
    const rows = buildAttendeeRows(guests, bookings, ["Weybridge Lodge No. 6787"], "Weybridge Lodge No. 6787", NOW);
    expect(rows.map((row) => row.name)).toEqual([
      "alice smith",
      "John Smith",
      "Guest of Alice Brown (name TBC)",
    ]);
    expect(rows).toHaveLength(3);
  });

  it("includes manual no-charge guests and all requested attendee columns", () => {
    const rows = buildAttendeeRows(guests, bookings, ["Weybridge Lodge No. 6787"], "Weybridge Lodge No. 6787", NOW);
    expect(rows[0]).toMatchObject({ name: "alice smith", bookedBy: "Charlie Doe", menu: "Fish" });
    expect(rows[1]).toMatchObject({
      bookedBy: "Alice Brown",
      lodge: "Weybridge Lodge No. 6787",
      allergies: "No dairy; Seat with family",
      flags: "F, VIP",
      wineSeating: "Red; Near door",
    });
    expect(rows.some((row) => row.bookedBy === "Cancelled Person" || row.bookedBy === "Refunded Person")).toBe(false);
  });
});

describe("event account PDF: child tickets and Santa gifts", () => {
  const bookingBase = {
    ...base,
    balance_paid: true,
    amount_paid_pence: 3590,
    payment_status: "paid",
  };
  const bookings = [
    { ...bookingBase, id: "adult", payer_name: "Adult Booker", ticket_count: 2 },
    { ...bookingBase, id: "child", payer_name: "Child Booker", ticket_count: 1 },
    { ...bookingBase, id: "refunded", payer_name: "Refunded Booker", ticket_count: 1, payment_status: "refunded" },
  ];
  const guests = [
    { booking_id: "adult", name: "Zoe Adult", is_child: false, age: null },
    { booking_id: "child", name: "Bobby Young", is_child: true, age: 2, allergies: "No dairy" },
    { booking_id: "refunded", name: "Refunded Child", is_child: true, age: 4 },
  ];

  it("shows adult and child ticket types, child age, and an adult placeholder", () => {
    const rows = buildAttendeeRows(guests, bookings, [], "", NOW);
    expect(rows.find((row) => row.name === "Zoe Adult")).toMatchObject({ ticket: "Adult", age: "" });
    expect(rows.find((row) => row.name === "Bobby Young")).toMatchObject({ ticket: "Child (under 12)", age: "2" });
    expect(rows.find((row) => row.name === "Guest of Adult Booker (name TBC)")).toMatchObject({ ticket: "Adult", age: "" });
  });

  it("builds the children box and counts adults, children and placeholders without refunded bookings", () => {
    const rows = buildAttendeeRows(guests, bookings, [], "", NOW);
    expect(buildChildrenGiftRows(rows)).toEqual([
      { name: "Bobby Young", age: "2", bookedBy: "Child Booker", allergies: "No dairy", ageValue: 2 },
    ]);
    expect(attendeeTypeCounts(rows)).toEqual({ adults: 2, children: 1 });
    expect(rows).toHaveLength(3);
    expect(rows.some((row) => row.bookedBy === "Refunded Booker")).toBe(false);
  });

  it("sorts Santa gift rows by age then name", () => {
    const sortingGuests = [
      { booking_id: "child", name: "Alice Seven", is_child: true, age: 7 },
      { booking_id: "child", name: "Zoe Two", is_child: true, age: 2 },
      { booking_id: "child", name: "Amy Two", is_child: true, age: 2 },
    ];
    const rows = buildAttendeeRows(sortingGuests, [{ ...bookingBase, id: "child", payer_name: "Child Booker", ticket_count: 3 }], [], "", NOW);
    expect(buildChildrenGiftRows(rows).map((row) => row.name)).toEqual(["Amy Two", "Zoe Two", "Alice Seven"]);
  });

  it("leaves the ticket blank for a stored placeholder with no known type", () => {
    const rows = buildAttendeeRows([{ booking_id: "adult", name: "", is_child: null }], [bookings[0]], [], "", NOW);
    expect(rows.find((row) => row.name === "Guest of Adult Booker (name TBC)" && row.ticket === "")).toBeDefined();
  });
});

describe("child age validation", () => {
  it("requires a whole-number age from 0 to 12 for children", () => {
    expect(childAgeError(true, "")).toBe(CHILD_AGE_MESSAGE);
    expect(childAgeError(true, null)).toBe(CHILD_AGE_MESSAGE);
    expect(childAgeError(true, -1)).toBe(CHILD_AGE_MESSAGE);
    expect(childAgeError(true, 13)).toBe(CHILD_AGE_MESSAGE);
    expect(childAgeError(true, 2.5)).toBe(CHILD_AGE_MESSAGE);
    expect(childAgeError(true, 0)).toBeNull();
    expect(childAgeError(true, "12")).toBeNull();
  });
  it("does not require or retain an adult age", () => {
    expect(childAgeError(false, "")).toBeNull();
    expect(childAgeError(false, 99)).toBeNull();
  });
});

describe("PDF uses only drawable characters", () => {
  it("no tick or other non-WinAnsi glyph in the PDF code", () => {
    const src = readFileSync("src/components/members/treasurer/EventAccountsTab.tsx", "utf8");
    const pdf = src.slice(src.indexOf("─── PDF"), src.indexOf("if (loading)"));
    expect(pdf).not.toContain("✓");
    const literals = pdf.match(/"[^"\n]*"|`[^`\n]*`/g) ?? [];
    for (const l of literals) expect(isPdfSafe(l), l).toBe(true);
  });
  it("status column says Paid", () => expect(statusLabel({ ...base, payment_status: "paid" })).toBe("Paid"));
});

describe("lodge display", () => {
  const hosts = ["Weybridge Lodge No. 6787", "Astolat Lodge No. 5848"];
  it("full names show as stored", () => expect(lodgeDisplay("Astolat Lodge No. 5848", hosts)).toBe("Astolat Lodge No. 5848"));
  it("legacy short value matches the hosting lodge", () => expect(lodgeDisplay("Weybridge", hosts)).toBe("Weybridge Lodge No. 6787"));
  it("legacy short value matches the owning lodge when no hosts", () => expect(lodgeDisplay("Weybridge", [], "Weybridge Lodge No. 6787")).toBe("Weybridge Lodge No. 6787"));
  it("Guest and Other", () => {
    expect(lodgeDisplay("Guest", hosts)).toBe("Guest / not a Freemason");
    expect(lodgeDisplay("Other", hosts)).toBe("Another lodge");
  });
  it("unmatched shows exactly as stored", () => expect(lodgeDisplay("Some Lodge 99", hosts)).toBe("Some Lodge 99"));
});

describe("guest requests", () => {
  it("empty or missing (old page) stores nothing", () => {
    expect(parseGuestRequests(undefined)).toEqual({ value: null });
    expect(parseGuestRequests("   ")).toEqual({ value: null });
  });
  it("300 ok, 301 rejected", () => {
    expect(parseGuestRequests("a".repeat(300)).value).toHaveLength(300);
    expect(parseGuestRequests("a".repeat(301)).error).toMatch(/300 characters/);
  });
  it("strips control characters and collapses blank lines", () => {
    expect(cleanGuestRequests("Fred\u0000 and\u0007 Jill\r\n\r\n\r\n\r\nthanks\u200B")).toBe("Fred and Jill\n\nthanks");
  });
  it("form shows the error under the box", () => {
    const errs = validateEventForm({ name: "A", email: "a@b.co", phone: "01234 567890", adultRows: [{ name: "A" }], childRows: [], guestRequests: "x".repeat(301) });
    expect(errs.map((e) => e.id)).toEqual(["pev-requests"]);
  });
  it("PDF preview truncates to 120", () => expect(guestRequestsPreview("x".repeat(200))).toHaveLength(120));
  it("server never puts requests in Stripe metadata", () => {
    const src = readFileSync("supabase/functions/create-event-checkout/index.ts", "utf8");
    const meta = src.slice(src.indexOf("const metadata"), src.indexOf("const metadata") + 400);
    expect(meta).not.toMatch(/guest_requests|guestRequests/);
  });
  it("duplicating an event never copies requests", () => {
    const p = buildDuplicatePayload({ name: "X 2026", event_date: "2026-12-19", guest_requests: "seat us" }, []);
    expect(p).not.toHaveProperty("guest_requests");
  });
});
