-- diary_delete_meeting acceptance check (rolled back: ends with RAISE EXCEPTION, nothing is kept).
-- Run as a privileged session. Uses synthetic meetings on far-future dates in the admin's own lodge.
DO $$
DECLARE
  admin_u uuid := 'de693c92-6f3d-49b6-afc3-406fc4c0acd9';
  home text; pass int := 0; fail int := 0; out text := '';
  m_empty uuid := gen_random_uuid(); m_live uuid := gen_random_uuid(); m_att uuid := gen_random_uuid();
  m_book uuid := gen_random_uuid(); m_inv uuid := gen_random_uuid(); m_other uuid := gen_random_uuid();
  rowj jsonb; n int; msg text; tgt uuid; lbl text; want text;
BEGIN
  SELECT unit_id INTO home FROM public.profiles WHERE id = admin_u;
  INSERT INTO public.festive_board_meetings(id, meeting_date, meeting_type, unit_id, cancelled_at, cancel_reason) VALUES
    (m_empty, '2098-01-05', 'regular', home, now(), 'check'),
    (m_live,  '2098-01-06', 'regular', home, NULL, NULL),
    (m_att,   '2098-01-07', 'regular', home, now(), 'check'),
    (m_book,  '2098-01-08', 'regular', home, now(), 'check'),
    (m_inv,   '2098-01-09', 'regular', home, now(), 'check'),
    (m_other, '2098-01-10', 'regular', home, now(), 'check');
  -- one record of each kind, cloned from an existing row so every required column is filled
  SELECT to_jsonb(x) INTO rowj FROM public.festive_board_attendance x LIMIT 1;
  IF rowj IS NOT NULL THEN INSERT INTO public.festive_board_attendance SELECT * FROM jsonb_populate_record(NULL::public.festive_board_attendance, rowj || jsonb_build_object('id', gen_random_uuid(), 'meeting_id', m_att, 'booking_id', NULL)); END IF;
  UPDATE public.bookings SET meeting_id = m_book WHERE id = (SELECT id FROM public.bookings ORDER BY created_at LIMIT 1);
  SELECT to_jsonb(x) INTO rowj FROM public.treasurer_dining_invoices x LIMIT 1;
  IF rowj IS NOT NULL THEN INSERT INTO public.treasurer_dining_invoices SELECT * FROM jsonb_populate_record(NULL::public.treasurer_dining_invoices, rowj || jsonb_build_object('id', gen_random_uuid(), 'meeting_id', m_inv, 'journal_entry_id', NULL, 'transaction_id', NULL)); END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('sub',admin_u,'role','authenticated')::text, true);

  -- refusals: live, attendance, booking, invoice (each must still be present afterwards)
  FOR tgt, lbl, want IN VALUES (m_live,'live','Only a cancelled%'), (m_att,'attendance','This meeting has records%'), (m_book,'booking','This meeting has records%'), (m_inv,'invoice','This meeting has records%') LOOP
    BEGIN
      PERFORM public.diary_delete_meeting(tgt);
      fail:=fail+1; out:=out||lbl||'=DELETED FAIL; ';
    EXCEPTION WHEN OTHERS THEN
      msg := SQLERRM; SELECT count(*) INTO n FROM public.festive_board_meetings WHERE id = tgt;
      IF msg LIKE want AND n = 1 THEN pass:=pass+1; out:=out||lbl||'=refused,kept OK; '; ELSE fail:=fail+1; out:=out||lbl||'='||msg||' FAIL; '; END IF;
    END;
  END LOOP;

  -- caller from another lodge, and a caller with a blank lodge
  INSERT INTO public.units(id, name) VALUES ('zz_del', 'Delete Harness Lodge') ON CONFLICT DO NOTHING;
  FOR lbl IN VALUES ('zz_del'), ('') LOOP
    UPDATE public.profiles SET unit_id = lbl WHERE id = admin_u;
    BEGIN
      PERFORM public.diary_delete_meeting(m_other);
      fail:=fail+1; out:=out||'otherLodge('||lbl||')=DELETED FAIL; ';
    EXCEPTION WHEN OTHERS THEN
      SELECT count(*) INTO n FROM public.festive_board_meetings WHERE id = m_other;
      IF n = 1 THEN pass:=pass+1; out:=out||'otherLodge('||lbl||')=refused,kept ['||SQLERRM||'] OK; '; ELSE fail:=fail+1; out:=out||'otherLodge FAIL; '; END IF;
    END;
  END LOOP;
  UPDATE public.profiles SET unit_id = home WHERE id = admin_u;

  -- empty cancelled meeting deletes, and the delete is audited with who/date/type/reason
  PERFORM public.diary_delete_meeting(m_empty);
  SELECT count(*) INTO n FROM public.festive_board_meetings WHERE id = m_empty;
  IF n = 0 THEN pass:=pass+1; out:=out||'empty=deleted OK; '; ELSE fail:=fail+1; out:=out||'empty=kept FAIL; '; END IF;
  SELECT count(*) INTO n FROM public.meeting_diary_audit WHERE action = 'delete' AND target_id = m_empty::text AND actor = admin_u
    AND before->>'meeting_date' = '2098-01-05' AND before->>'meeting_type' = 'regular' AND before->>'cancel_reason' = 'check';
  IF n = 1 THEN pass:=pass+1; out:=out||'audit=1 OK; '; ELSE fail:=fail+1; out:=out||'audit='||n||' FAIL; '; END IF;

  -- signed-out caller
  PERFORM set_config('request.jwt.claims', '', true);
  BEGIN PERFORM public.diary_delete_meeting(m_other); fail:=fail+1; out:=out||'anon=DELETED FAIL; ';
  EXCEPTION WHEN OTHERS THEN pass:=pass+1; out:=out||'anon=refused OK; '; END;

  RAISE EXCEPTION 'DIARY_DELETE pass=% fail=% | %', pass, fail, out;
END $$;
