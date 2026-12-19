CREATE OR REPLACE FUNCTION public.diary_delete_meeting(_meeting_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE m public.festive_board_meetings; v_caller text;
BEGIN
  IF NOT public.can_manage_diary(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  v_caller := (SELECT nullif(btrim(p.unit_id), '') FROM public.profiles p WHERE p.id = auth.uid());
  SELECT * INTO m FROM public.festive_board_meetings WHERE id = _meeting_id FOR UPDATE;
  IF NOT FOUND OR v_caller IS NULL OR m.unit_id IS DISTINCT FROM v_caller THEN RAISE EXCEPTION 'Meeting not found'; END IF;
  IF m.cancelled_at IS NULL THEN RAISE EXCEPTION 'Only a cancelled meeting can be deleted'; END IF;
  IF EXISTS (SELECT 1 FROM public.festive_board_attendance WHERE meeting_id = _meeting_id)
     OR EXISTS (SELECT 1 FROM public.bookings WHERE meeting_id = _meeting_id)
     OR EXISTS (SELECT 1 FROM public.treasurer_dining_invoices WHERE meeting_id = _meeting_id)
     OR EXISTS (SELECT 1 FROM public.treasurer_periods WHERE meeting_id = _meeting_id) THEN
    RAISE EXCEPTION 'This meeting has records, so it cannot be deleted. Restore it instead.';
  END IF;
  DELETE FROM public.festive_board_meetings WHERE id = _meeting_id;
END $function$;

REVOKE EXECUTE ON FUNCTION public.diary_delete_meeting(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.diary_delete_meeting(uuid) TO authenticated, service_role;