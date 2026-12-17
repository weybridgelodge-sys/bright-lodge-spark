// Pure guards for admin-resend-invite (no Deno/network imports, vitest-covered).
// Who may resend, which member may be re-invited, and to which address.

export const FORBIDDEN_MESSAGE = "Forbidden — admin or Secretary only";
export const NOT_FOUND_MESSAGE = "Member not found";
export const ALREADY_CLAIMED_MESSAGE = "This member has already signed in";
export const NO_EMAIL_MESSAGE = "This member's account has no sign-in email";

export type AuthUserLike = {
  email?: string | null;
  confirmed_at?: string | null;
  email_confirmed_at?: string | null;
  last_sign_in_at?: string | null;
} | null | undefined;

/** An account is claimed once it has been confirmed or signed in to. */
export function isClaimed(u: AuthUserLike): boolean {
  return !!(u?.confirmed_at || u?.email_confirmed_at || u?.last_sign_in_at);
}

/** Only an admin or the current Secretary may resend an invite. */
export function mayResend(isAdmin: boolean, isSecretary: boolean): boolean {
  return isAdmin === true || isSecretary === true;
}

/** Strict lodge match: the member must be in the caller's own lodge (blank never matches). */
export function sameUnit(memberUnit: unknown, callerUnit: string): boolean {
  const m = typeof memberUnit === "string" ? memberUnit.trim() : "";
  return m !== "" && callerUnit.trim() !== "" && m === callerUnit.trim();
}

export type ResendDecision =
  | { ok: true; email: string }
  | { ok: false; status: number; error: string };

/** Decides whether a fresh invite may go out, and to which (auth) address. */
export function decideResend(input: {
  callerUnit: string;
  memberProfile: { unit_id?: unknown } | null | undefined;
  authUser: AuthUserLike;
}): ResendDecision {
  // A member of another lodge is reported as not found, never as "forbidden".
  if (!input.memberProfile || !sameUnit(input.memberProfile.unit_id, input.callerUnit)) {
    return { ok: false, status: 404, error: NOT_FOUND_MESSAGE };
  }
  if (!input.authUser) return { ok: false, status: 404, error: NOT_FOUND_MESSAGE };
  if (isClaimed(input.authUser)) return { ok: false, status: 409, error: ALREADY_CLAIMED_MESSAGE };
  const email = (input.authUser.email ?? "").trim();
  if (!email) return { ok: false, status: 400, error: NO_EMAIL_MESSAGE };
  return { ok: true, email };
}
