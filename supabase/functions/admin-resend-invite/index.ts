// Admin or current Secretary edge function: send a FRESH invite email to a
// member who was invited but never claimed the account.
// - Never creates a user, never changes profile fields or the sign-in email.
// - The member must belong to the caller's own lodge.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { loadLodgeSettings } from "../_shared/lodgeSettings.ts";
import { loadCallerUnit, noCallerUnitMessage } from "../_shared/callerUnit.ts";
import { decideResend, FORBIDDEN_MESSAGE, mayResend } from "./guards.ts";

const Body = z.object({ id: z.string().uuid() });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: userRes, error: uerr } = await userClient.auth.getUser();
    if (uerr || !userRes.user) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(url, service);
    const { data: isAdmin, error: rerr } = await admin.rpc("has_role", {
      _user_id: userRes.user.id,
      _role: "admin",
    });
    if (rerr) return json({ error: rerr.message }, 500);
    let isSecretary = false;
    if (!isAdmin) {
      const { data: sec, error: serr } = await admin.rpc("is_lodge_secretary", { _user: userRes.user.id });
      if (serr) return json({ error: serr.message }, 500);
      isSecretary = sec === true;
    }
    if (!mayResend(isAdmin === true, isSecretary)) return json({ error: FORBIDDEN_MESSAGE }, 403);

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const memberId = parsed.data.id;

    // Caller's lodge comes only from their own profile (never the request).
    const callerUnit = await loadCallerUnit(admin, userRes.user.id);
    if (!callerUnit) return json({ error: noCallerUnitMessage("resend an invite") }, 403);

    const { data: memberProfile, error: perr } = await admin
      .from("profiles").select("id,unit_id").eq("id", memberId).maybeSingle();
    if (perr) return json({ error: perr.message }, 500);

    const { data: au } = await admin.auth.admin.getUserById(memberId);
    const decision = decideResend({ callerUnit, memberProfile, authUser: au?.user ?? null });
    if (decision.ok === false) return json({ error: decision.error }, decision.status);

    // Same branded invite path and landing page as admin-invite-member. For an
    // existing, unconfirmed account inviteUserByEmail issues a new invite link
    // and email; it does not create a user. No `data` is passed, so nothing on
    // the account or the profile is changed.
    const lodge = await loadLodgeSettings(callerUnit);
    const { error: ierr } = await admin.auth.admin.inviteUserByEmail(decision.email, {
      redirectTo: `${lodge.siteUrl}/members`,
    });
    if (ierr) return json({ error: ierr.message ?? "Could not send the invite" }, 400);

    return json({ ok: true, email: decision.email });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
