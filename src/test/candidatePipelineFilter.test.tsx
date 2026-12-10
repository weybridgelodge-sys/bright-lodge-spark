import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react";

const state = vi.hoisted(() => ({ rows: [] as any[] }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: async () => ({ data: state.rows.map((r: any) => ({ ...r })), error: null }),
      }),
      update: (patch: any) => ({
        eq: (col: string, val: string) => {
          state.rows = state.rows.map((r: any) => (r[col] === val ? { ...r, ...patch } : r));
          return Promise.resolve({ error: null });
        },
      }),
    }),
  },
}));
vi.mock("sonner", () => ({ toast: { error: () => {}, success: () => {} } }));

import CandidatesManager, {
  filterPipelineCandidates,
  isPipelineHidden,
} from "@/components/members/CandidatesManager";
import type { Candidate, CandidateStage } from "@/lib/kpis";

const row = (id: string, first: string, last: string, stage: CandidateStage): Candidate => ({
  id,
  first_name: first,
  last_name: last,
  email: null,
  phone: null,
  proposer: null,
  seconder: null,
  stage,
  notes: null,
  date_of_enquiry: "2026-09-01",
  initiation_scheduled_date: null,
  converted_member_id: null,
  referral_source: null,
  created_at: "2026-09-01T00:00:00Z",
  updated_at: "2026-09-01T00:00:00Z",
});

const FIXTURE: Candidate[] = [
  row("c1", "Alpha", "Active", "enquiry"),
  row("c2", "Beta", "Face", "face_to_face"),
  row("c3", "Charlie", "Initiated", "initiated"),
  row("c4", "Diana", "Withdrawn", "withdrawn"),
  row("c5", "Eve", "ReadIn", "read_in_lodge"),
];

beforeEach(() => {
  state.rows = FIXTURE.map((r) => ({ ...r }));
});
afterEach(() => {
  cleanup();
});

describe("pipeline display filter", () => {
  it("hides initiated and withdrawn by default", () => {
    expect(filterPipelineCandidates(FIXTURE, false).map((c) => c.id)).toEqual(["c1", "c2", "c5"]);
    expect(isPipelineHidden("initiated")).toBe(true);
    expect(isPipelineHidden("withdrawn")).toBe(true);
    expect(isPipelineHidden("read_in_lodge")).toBe(false);
  });

  it("shows every candidate when the box is ticked", () => {
    expect(filterPipelineCandidates(FIXTURE, true).map((c) => c.id)).toEqual([
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
    ]);
  });

  it("shows a candidate again as soon as their stage is back to an active one", () => {
    const back = FIXTURE.map((c) =>
      c.id === "c4" ? { ...c, stage: "enquiry" as CandidateStage } : c,
    );
    expect(filterPipelineCandidates(back, false).map((c) => c.id)).toContain("c4");
  });
});

describe("Candidates list screen", () => {
  it("hides initiated/withdrawn until the box is ticked, and a reactivated candidate reappears", async () => {
    const { container } = render(<CandidatesManager />);
    const has = (t: string) => (container.textContent ?? "").includes(t);

    await waitFor(() => expect(has("Alpha Active")).toBe(true));
    const box = screen.getByRole("checkbox", { name: /Show initiated and withdrawn/i });

    // Default: only the active stages are listed, and the count says so.
    expect(has("Alpha Active")).toBe(true);
    expect(has("Beta Face")).toBe(true);
    expect(has("Eve ReadIn")).toBe(true);
    expect(has("Charlie Initiated")).toBe(false);
    expect(has("Diana Withdrawn")).toBe(false);
    expect(box).not.toBeChecked();
    expect(container.textContent).toMatch(/Showing 3 \(2 hidden\)/);

    // Ticked: everything is listed exactly as before.
    fireEvent.click(box);
    expect(has("Charlie Initiated")).toBe(true);
    expect(has("Diana Withdrawn")).toBe(true);
    expect(container.textContent).toMatch(/Showing 5/);
    expect(container.textContent).not.toMatch(/hidden/);

    // A withdrawn brother who wants to join again: put the stage back.
    const dianaRow = container.querySelector("#candidate-c4");
    expect(dianaRow).not.toBeNull();
    fireEvent.change(within(dianaRow as HTMLElement).getByLabelText("Candidate stage"), {
      target: { value: "enquiry" },
    });
    await waitFor(() => expect(state.rows.find((r) => r.id === "c4").stage).toBe("enquiry"));
    expect(has("Diana Withdrawn")).toBe(true);

    // Unticked: she is in the default list again.
    fireEvent.click(box);
    expect(has("Diana Withdrawn")).toBe(true);
    expect(has("Charlie Initiated")).toBe(false);
    expect(container.textContent).toMatch(/Showing 4 \(1 hidden\)/);
  });
});
