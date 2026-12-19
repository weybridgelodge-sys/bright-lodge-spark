import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";

// Meeting Diary: guarded Delete on cancelled meetings only (diary_delete_meeting).
const state = vi.hoisted(() => ({
  rows: [] as any[],
  rpc: [] as { fn: string; args: any }[],
  refuse: "" as string,
  toasts: [] as string[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string) => {
    const result = () => ({ data: table === "festive_board_meetings" ? state.rows.map((r) => ({ ...r })) : table === "installation_rule_settings" ? null : [], error: null });
    const c: any = { select: () => c, order: () => c, limit: () => c, eq: () => c, maybeSingle: async () => result(), then: (ok: any, bad: any) => Promise.resolve(result()).then(ok, bad) };
    return c;
  };
  return {
    supabase: {
      from: (t: string) => chain(t),
      rpc: async (fn: string, args: any) => {
        state.rpc.push({ fn, args });
        if (fn === "diary_delete_meeting") {
          if (state.refuse) return { data: null, error: { message: state.refuse } };
          state.rows = state.rows.filter((r) => r.id !== args._meeting_id);
        }
        return { data: null, error: null };
      },
    },
  };
});
vi.mock("sonner", () => ({ toast: { error: (m: string) => state.toasts.push("error:" + m), success: (m: string) => state.toasts.push("ok:" + m) } }));
vi.mock("@/components/members/MembersLayout", () => ({ default: ({ children }: any) => <main>{children}</main> }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ isAdmin: true, isSecretary: false, isCurrentSecretary: false }) }));
vi.mock("@/lib/masonicYear", async (orig) => ({ ...(await orig<any>()), loadInstallationConfig: async () => ({ rule: null, stored: {} }) }));

import MeetingDiary from "@/pages/members/admin/MeetingDiary";

const base = { status: "draft", notes: null, public_label: null, series_id: null };
const FIXTURE = [
  { ...base, id: "live-draft", meeting_date: "2099-02-17", meeting_type: "regular", cancelled_at: null, cancel_reason: null },
  { ...base, id: "live-pub", meeting_date: "2099-03-17", meeting_type: "regular", status: "published", cancelled_at: null, cancel_reason: null },
  { ...base, id: "gone-1", meeting_date: "2099-01-07", meeting_type: "emergency", cancelled_at: "2026-12-01T00:00:00Z", cancel_reason: "Created in error" },
];

beforeEach(() => { state.rows = FIXTURE.map((r) => ({ ...r })); state.rpc = []; state.refuse = ""; state.toasts = []; });
afterEach(cleanup);

const open = async () => {
  render(<MeetingDiary />);
  const list = await screen.findByTestId("diary-meetings");
  await waitFor(() => expect(within(list).getAllByRole("listitem")).toHaveLength(3));
  return list;
};

describe("Meeting Diary: delete a cancelled meeting", () => {
  it("shows Delete on cancelled rows only, next to Restore", async () => {
    const list = await open();
    const buttons = within(list).getAllByRole("button", { name: /^Delete cancelled meeting / });
    expect(buttons).toHaveLength(1);
    const row = buttons[0].closest("li") as HTMLElement;
    expect(row.textContent).toContain("Cancelled: Created in error");
    expect(within(row).getByRole("button", { name: "Restore" })).toBeTruthy();
    for (const li of within(list).getAllByRole("listitem")) {
      if (li === row) continue;
      expect(within(li).queryByRole("button", { name: /Delete/ })).toBeNull();
      expect(within(li).getByRole("button", { name: "Move" })).toBeTruthy();
    }
  });

  it("asks for confirmation first, and Keep deletes nothing", async () => {
    const list = await open();
    fireEvent.click(within(list).getByRole("button", { name: /^Delete cancelled meeting / }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toMatch(/Delete .*2099, Emergency \(cancelled: Created in error\)\? This cannot be undone\./);
    expect(state.rpc).toHaveLength(0);
    fireEvent.click(within(dialog).getByRole("button", { name: "Keep" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(state.rpc).toHaveLength(0);
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("calls diary_delete_meeting with the meeting id, then refreshes and confirms", async () => {
    const list = await open();
    fireEvent.click(within(list).getByRole("button", { name: /^Delete cancelled meeting / }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(within(list).getAllByRole("listitem")).toHaveLength(2));
    expect(state.rpc).toEqual([{ fn: "diary_delete_meeting", args: { _meeting_id: "gone-1" } }]);
    expect(state.toasts).toEqual(["ok:Cancelled meeting deleted"]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the refusal in plain words and leaves the meeting in place", async () => {
    state.refuse = "This meeting has records, so it cannot be deleted. Restore it instead.";
    const list = await open();
    fireEvent.click(within(list).getByRole("button", { name: /^Delete cancelled meeting / }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
    const alert = await within(dialog).findByRole("alert");
    expect(alert.textContent).toContain("This meeting has records, so it cannot be deleted. Restore it instead.");
    expect(list.querySelectorAll("li")).toHaveLength(3);
    expect(state.rpc).toEqual([{ fn: "diary_delete_meeting", args: { _meeting_id: "gone-1" } }]);
    expect(state.toasts).toEqual([]);
  });

  it("the database function keeps every guard", () => {
    const sql = readFileSync("drizzle/migrations/0191_diary_delete_meeting.sql", "utf8");
    expect(sql).toContain("can_manage_diary(auth.uid())");
    expect(sql).toContain("m.unit_id IS DISTINCT FROM v_caller");
    expect(sql).toContain("Only a cancelled meeting can be deleted");
    for (const t of ["festive_board_attendance", "bookings", "treasurer_dining_invoices", "treasurer_periods"])
      expect(sql).toContain(`EXISTS (SELECT 1 FROM public.${t} WHERE meeting_id = _meeting_id)`);
    expect(sql).toMatch(/REVOKE EXECUTE ON FUNCTION public\.diary_delete_meeting\(uuid\) FROM PUBLIC, anon/);
  });
});
