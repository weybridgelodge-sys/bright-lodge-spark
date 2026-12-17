// "Resend invite" (Members Admin): only an admin or the current Secretary may
// resend, only to a member of their own lodge, and never to a claimed account.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  ALREADY_CLAIMED_MESSAGE,
  decideResend,
  isClaimed,
  mayResend,
  NOT_FOUND_MESSAGE,
  sameUnit,
} from "../../supabase/functions/admin-resend-invite/guards";

const fnSrc = readFileSync("supabase/functions/admin-resend-invite/index.ts", "utf8");
const inviteSrc = readFileSync("supabase/functions/admin-invite-member/index.ts", "utf8");
const adminSrc = readFileSync("src/pages/members/Admin.tsx", "utf8");

const unclaimed = { email: "new@example.com", confirmed_at: null, last_sign_in_at: null };

describe("admin-resend-invite guards", () => {
  it("lets only an admin or the current Secretary resend", () => {
    expect(mayResend(true, false)).toBe(true);
    expect(mayResend(false, true)).toBe(true);
    expect(mayResend(false, false)).toBe(false);
    // The function checks both roles and answers 403 before reading the body.
    expect(fnSrc).toMatch(/rpc\("has_role"[\s\S]*_role: "admin"/);
    expect(fnSrc).toMatch(/rpc\("is_lodge_secretary"/);
    expect(fnSrc).toMatch(/if \(!mayResend\([^)]*\)\) return json\(\{ error: FORBIDDEN_MESSAGE \}, 403\)/);
    expect(fnSrc.indexOf("mayResend(")).toBeLessThan(fnSrc.indexOf("Body.safeParse"));
  });

  it("refuses an account that has been confirmed or signed in to", () => {
    expect(isClaimed(unclaimed)).toBe(false);
    expect(isClaimed({ ...unclaimed, confirmed_at: "2026-12-10T10:00:00Z" })).toBe(true);
    expect(isClaimed({ ...unclaimed, email_confirmed_at: "2026-12-10T10:00:00Z" })).toBe(true);
    expect(isClaimed({ ...unclaimed, last_sign_in_at: "2026-12-11T10:00:00Z" })).toBe(true);
    const d = decideResend({
      callerUnit: "lodge-a",
      memberProfile: { unit_id: "lodge-a" },
      authUser: { ...unclaimed, last_sign_in_at: "2026-12-11T10:00:00Z" },
    });
    expect(d).toEqual({ ok: false, status: 409, error: ALREADY_CLAIMED_MESSAGE });
    expect(ALREADY_CLAIMED_MESSAGE).toBe("This member has already signed in");
  });

  it("is scoped to the caller's own lodge", () => {
    expect(sameUnit("lodge-a", "lodge-a")).toBe(true);
    expect(sameUnit("lodge-b", "lodge-a")).toBe(false);
    expect(sameUnit("", "lodge-a")).toBe(false);
    expect(sameUnit(null, "lodge-a")).toBe(false);
    expect(sameUnit("lodge-a", "")).toBe(false);
    for (const memberProfile of [{ unit_id: "lodge-b" }, { unit_id: null }, null]) {
      expect(decideResend({ callerUnit: "lodge-a", memberProfile, authUser: unclaimed }))
        .toEqual({ ok: false, status: 404, error: NOT_FOUND_MESSAGE });
    }
    // Caller's lodge is read from their own profile, never from the request.
    expect(fnSrc).toMatch(/loadCallerUnit\(admin, userRes\.user\.id\)/);
    expect(fnSrc).toMatch(/if \(!callerUnit\) return json\(.*403\)/);
    expect(fnSrc).not.toMatch(/parsed\.data\.unit/);
  });

  it("sends to the sign-in email of an unclaimed member in the caller's lodge", () => {
    expect(decideResend({ callerUnit: "lodge-a", memberProfile: { unit_id: "lodge-a" }, authUser: unclaimed }))
      .toEqual({ ok: true, email: "new@example.com" });
  });

  it("uses the same invite path and landing page as admin-invite-member, and writes nothing", () => {
    const redirect = "redirectTo: `${lodge.siteUrl}/members`";
    expect(inviteSrc).toContain(redirect);
    expect(fnSrc).toContain(redirect);
    expect(fnSrc).toMatch(/auth\.admin\.inviteUserByEmail\(decision\.email,/);
    expect(fnSrc).not.toMatch(/createUser|updateUserById|\.update\(|\.insert\(|\.upsert\(|\.delete\(/);
  });
});

describe("Members Admin: Resend invite", () => {
  it("reads unclaimed ids only, and shows the label and button for those members", () => {
    expect(adminSrc).toMatch(/rpc\("get_unclaimed_member_ids"\)/);
    expect(adminSrc).toMatch(/unclaimed\.has\(p\.id\) && \(\s*<p[^>]*>Invite not claimed<\/p>/);
    expect(adminSrc).toMatch(/unclaimed\.has\(p\.id\) && \(\s*<Button[\s\S]{0,600}aria-label=\{`Resend invite to/);
    expect(adminSrc).toMatch(/functions\.invoke\("admin-resend-invite", \{ body: \{ id: p\.id \} \}\)/);
    expect(adminSrc).toMatch(/toast\.success\(`Invite sent to \$\{/);
  });
});
