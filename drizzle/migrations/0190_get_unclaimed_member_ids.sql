CREATE OR REPLACE FUNCTION public.get_unclaimed_member_ids()
RETURNS SETOF uuid
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin'::public.app_role)
       OR public.is_lodge_secretary(auth.uid())) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  -- Invited but never claimed: no confirmation and no sign-in on the account.
  -- Caller's own lodge only (blank lodge = no rows, no fallback).
  RETURN QUERY
    SELECT p.id
    FROM public.profiles p
    JOIN auth.users u ON u.id = p.id
    WHERE nullif(btrim(p.unit_id), '') = public.my_unit()
      AND u.confirmed_at IS NULL
      AND u.last_sign_in_at IS NULL;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_unclaimed_member_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_unclaimed_member_ids() TO authenticated, service_role;