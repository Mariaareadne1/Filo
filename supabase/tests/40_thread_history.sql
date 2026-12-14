-- Thread history (ranking_history), map crossings and "your threads crossed":
-- the history writes, its RLS, and both RPCs' visibility rules.
\set QUIET on
BEGIN;
CREATE SCHEMA IF NOT EXISTS t;
CREATE OR REPLACE FUNCTION t.as_user(p_uid uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', p_uid::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION t.as_anon() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('role', 'anon', true);
END $$;
CREATE OR REPLACE FUNCTION t.ok(p_label text, p_cond boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF p_cond IS NOT TRUE THEN RAISE EXCEPTION 'FAIL %', p_label; END IF; RAISE NOTICE 'ok   %', p_label; END $$;
CREATE OR REPLACE FUNCTION t.denied(p_label text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'ok   (denied) %', p_label; RETURN;
  END;
  RAISE EXCEPTION 'FAIL expected denial: %', p_label;
END $$;
-- Fires the deferred history-clearing trigger now, as COMMIT would.
CREATE OR REPLACE FUNCTION t.commit_point() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  SET CONSTRAINTS trg_clear_rank_history IMMEDIATE;
  SET CONSTRAINTS trg_clear_rank_history DEFERRED;
END $$;
CREATE OR REPLACE FUNCTION t.hist(p_user uuid, p_place uuid) RETURNS text LANGUAGE sql AS $$
  SELECT coalesce(string_agg(position || '/' || total, ',' ORDER BY recorded_at, id), '')
  FROM ranking_history WHERE user_id = p_user AND place_id = p_place
$$;
GRANT USAGE ON SCHEMA t TO authenticated, anon;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA t TO authenticated, anon;

-- ─── Fixtures (as admin, before anyone signs in) ──────────────────
-- me: public. f1, f3: public friends. f2: private friend (approved).
-- st: public stranger (not followed). pv: private, not followed.
INSERT INTO users (id, email, username, display_name, is_private) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'hme@columbia.edu',  'hme',  'Me',       false),
  ('c0000000-0000-0000-0000-000000000002', 'hf1@columbia.edu',  'hfone', 'F One',   false),
  ('c0000000-0000-0000-0000-000000000003', 'hf2@columbia.edu',  'hftwo', 'F Two',   true),
  ('c0000000-0000-0000-0000-000000000004', 'hf3@columbia.edu',  'hfthree', 'F Three', false),
  ('c0000000-0000-0000-0000-000000000005', 'hst@columbia.edu',  'hstranger', 'Stranger', false),
  ('c0000000-0000-0000-0000-000000000006', 'hpv@columbia.edu',  'hsecret', 'Private', true);
INSERT INTO follows (follower_id, following_id) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002'),
  ('c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003'),
  ('c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004'),
  ('c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000006'),  -- stays pending
  ('c0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003');  -- f1 → f2
UPDATE follows SET status = 'active'
  WHERE follower_id IN ('c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002')
    AND following_id <> 'c0000000-0000-0000-0000-000000000006';
UPDATE follows SET status = 'pending'
  WHERE following_id = 'c0000000-0000-0000-0000-000000000006';

INSERT INTO places (id, google_place_id, source, name, address, category, lat, lng) VALUES
  ('d0000000-0000-0000-0000-000000000001','mbx_hist_place_0001','mapbox','Hist One','1 A St','cafe',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000002','mbx_hist_place_0002','mapbox','Hist Two','2 A St','cafe',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000003','mbx_hist_place_0003','mapbox','Hist Three','3 A St','cafe',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000004','mbx_hist_place_0004','mapbox','Hist Four','4 A St','bar',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000005','mbx_hist_place_0005','mapbox','Hist Five','5 A St','bar',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000006','mbx_hist_place_0006','mapbox','Hist Six','6 A St','bar',40.80,-73.96),
  ('d0000000-0000-0000-0000-000000000007','mbx_hist_place_0007','mapbox','Hist Seven','7 A St','bar',40.80,-73.96);
INSERT INTO pins (user_id, place_id, status) VALUES
  ('c0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001','visited'),
  ('c0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000002','visited'),
  ('c0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000003','want_to_go'),
  ('c0000000-0000-0000-0000-000000000003','d0000000-0000-0000-0000-000000000002','visited');

-- Friends' lists (direct, as admin). Cafe crossings with me:
--   P1: f1 (followed) + st (stranger)  → crossed, friend_count 1
--   P3: pv only (private, not followed) → NOT crossed
-- Bar top-3s for "your threads crossed":
--   P4: f1 #1, f3 #2 (don't follow each other)  → shown
--   P5: f1 #2, f2 #1 (f1 follows f2)            → hidden
--   P6: f1 #3, st #1 (st not followed)          → hidden
--   P7: f3 #1, f1 #4 (f1's not top 3)           → hidden
INSERT INTO rankings (user_id, place_id, category, position) VALUES
  ('c0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000001','cafe',1),
  ('c0000000-0000-0000-0000-000000000005','d0000000-0000-0000-0000-000000000001','cafe',1),
  ('c0000000-0000-0000-0000-000000000006','d0000000-0000-0000-0000-000000000003','cafe',1),
  ('c0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000004','bar',1),
  ('c0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000005','bar',2),
  ('c0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000006','bar',3),
  ('c0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000007','bar',4),
  ('c0000000-0000-0000-0000-000000000004','d0000000-0000-0000-0000-000000000007','bar',1),
  ('c0000000-0000-0000-0000-000000000004','d0000000-0000-0000-0000-000000000004','bar',2),
  ('c0000000-0000-0000-0000-000000000003','d0000000-0000-0000-0000-000000000005','bar',1),
  ('c0000000-0000-0000-0000-000000000005','d0000000-0000-0000-0000-000000000006','bar',1);

-- ─── History is written by rerank_place ───────────────────────────
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT rerank_place('d0000000-0000-0000-0000-000000000001', 'cafe', 1);
SELECT t.ok('first ranking records #1 of 1',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1');
SELECT rerank_place('d0000000-0000-0000-0000-000000000002', 'cafe', 1);
SELECT t.ok('a place pushed down by another is not re-recorded (only your moves)',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1');
SELECT rerank_place('d0000000-0000-0000-0000-000000000001', 'cafe', 1);
SELECT rerank_place('d0000000-0000-0000-0000-000000000001', 'cafe', 1);
SELECT t.ok('re-ranking into the same slot twice records it once',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1,1/2');
SELECT rerank_place('d0000000-0000-0000-0000-000000000001', 'cafe', 2);
SELECT t.ok('moving a place adds a kink',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1,1/2,2/2');
SELECT t.ok('rerank_place behaviour unchanged: list order',
  (SELECT array_agg(place_id::text ORDER BY position) FROM rankings
    WHERE user_id = auth.uid() AND category = 'cafe')
  = ARRAY['d0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000001']);
SELECT t.commit_point();
SELECT t.ok('rerank''s delete + re-insert keeps history at commit',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1,1/2,2/2');

-- Clients can't write history.
SELECT t.denied('insert history directly',
  $$INSERT INTO ranking_history (user_id, place_id, category, position, total)
    VALUES ('c0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001','cafe',1,1)$$);
SELECT t.denied('rewrite own history',
  $$UPDATE ranking_history SET position = 1 WHERE user_id = 'c0000000-0000-0000-0000-000000000001'$$);
SELECT t.denied('delete own history directly',
  $$DELETE FROM ranking_history WHERE user_id = 'c0000000-0000-0000-0000-000000000001'$$);
SELECT filo_private.record_rank_history('d0000000-0000-0000-0000-000000000003', 'cafe');
SELECT t.ok('the helper only snapshots a real ranking (none for an unranked place)',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003') = '');
RESET role;

-- The private friend ranks a place → history.
SELECT t.as_user('c0000000-0000-0000-0000-000000000003');
SELECT rerank_place('d0000000-0000-0000-0000-000000000002', 'cafe', 1);
RESET role;

-- ─── History RLS mirrors rankings ──────────────────────────────────
SELECT t.as_user('c0000000-0000-0000-0000-000000000005');
SELECT t.ok('stranger reads a public user''s history (same as their rankings)',
  (SELECT count(*) FROM ranking_history WHERE user_id = 'c0000000-0000-0000-0000-000000000001') = 4);
SELECT t.ok('stranger cannot read a private user''s history',
  (SELECT count(*) FROM ranking_history WHERE user_id = 'c0000000-0000-0000-0000-000000000003') = 0);
RESET role;
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT t.ok('approved follower reads a private friend''s history',
  (SELECT count(*) FROM ranking_history WHERE user_id = 'c0000000-0000-0000-0000-000000000003') = 1);
RESET role;
SELECT t.as_anon();
SELECT t.denied('anon reads history', $$SELECT count(*) FROM ranking_history$$);
RESET role;

-- ─── Crossings on the map ──────────────────────────────────────────
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT t.ok('crossed: places I ranked that a followed friend ranked (incl. approved private friend)',
  (SELECT array_agg(place_id::text || ':' || friend_count ORDER BY place_id) FROM get_crossed_places())
  = ARRAY['d0000000-0000-0000-0000-000000000001:1','d0000000-0000-0000-0000-000000000002:1']);
RESET role;
-- Rank P3 (promotes the want-to-go pin): only a non-followed private user ranks it.
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT rerank_place('d0000000-0000-0000-0000-000000000003', 'cafe', 3);
SELECT t.ok('a pending follow / stranger never makes a crossing',
  NOT EXISTS (SELECT 1 FROM get_crossed_places() WHERE place_id = 'd0000000-0000-0000-0000-000000000003'));
RESET role;
SELECT t.as_user('c0000000-0000-0000-0000-000000000005');
SELECT t.ok('a stranger sees only their own crossings (none: follows nobody)',
  NOT EXISTS (SELECT 1 FROM get_crossed_places()));
RESET role;
SELECT t.as_anon();
SELECT t.denied('anon calls get_crossed_places', $$SELECT * FROM get_crossed_places()$$);
SELECT t.denied('anon calls get_threads_crossed', $$SELECT * FROM get_threads_crossed()$$);
RESET role;

-- ─── "Your threads crossed" ────────────────────────────────────────
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT t.ok('two followed friends who don''t follow each other, both top 3: only P4',
  (SELECT array_agg(place_name) FROM get_threads_crossed()) = ARRAY['Hist Four']);
SELECT t.ok('names and positions come back',
  (SELECT a_username || a_position || '/' || b_username || b_position FROM get_threads_crossed())
  IN ('hfone1/hfthree2', 'hfthree2/hfone1'));
RESET role;
SELECT t.as_user('c0000000-0000-0000-0000-000000000005');
SELECT t.ok('someone following nobody gets nothing',
  NOT EXISTS (SELECT 1 FROM get_threads_crossed()));
RESET role;

-- ─── Unranking clears the place's history ──────────────────────────
SELECT t.as_user('c0000000-0000-0000-0000-000000000001');
SELECT remove_ranking('d0000000-0000-0000-0000-000000000002', 'cafe');
SELECT t.commit_point();
SELECT t.ok('remove_ranking clears that place''s history',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002') = '');
SELECT t.ok('other places keep theirs',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '1/1,1/2,2/2');
DELETE FROM pins WHERE user_id = auth.uid() AND place_id = 'd0000000-0000-0000-0000-000000000001';
SELECT t.commit_point();
SELECT t.ok('deleting the pin clears its history',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001') = '');
UPDATE pins SET status = 'want_to_go' WHERE user_id = auth.uid() AND place_id = 'd0000000-0000-0000-0000-000000000003';
SELECT t.commit_point();
SELECT t.ok('downgrading to want-to-go clears its history',
  t.hist('c0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003') = '');
RESET role;

ROLLBACK;
\echo '40_thread_history: passed'
