-- ============================================================
-- FILO — THREAD HISTORY + CROSSINGS — 2026-12-13
-- ============================================================
-- docs/research-intentional-design.md §3 #16, #4 and §4.
--
--  1. ranking_history: one row each time YOU place a place in your list
--     (rerank_place), so a place you've ranked can show how its rank moved
--     ("#4 in March, #2 in May"). Readable under exactly the same rules as
--     rankings. Not client-writable: rows are written by a SECURITY DEFINER
--     helper in a schema PostgREST doesn't expose, and that helper records
--     the caller's CURRENT ranking row, so a client can't forge a history.
--     Unranking (remove_ranking, a pin deleted or downgraded to want-to-go)
--     deletes that place's history: what you take off your map doesn't
--     linger as a readable trail.
--  2. get_crossed_places(): places you ranked that someone you follow
--     (active) also ranked: the braid twists on the map.
--  3. get_threads_crossed(): places where two people you follow, who don't
--     follow each other, both rank the place in their top 3 (§4).
--
-- Both RPCs are SECURITY INVOKER: they only see rankings the caller's RLS
-- already lets them read. Idempotent: safe to re-run.
-- ============================================================


-- ─── 1. ranking_history ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ranking_history (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  place_id    uuid NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  category    text NOT NULL,
  position    integer NOT NULL,
  total       integer NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ranking_history_category_chk
    CHECK (category IN ('cafe','food','bar','beauty','experience','retail')),
  CONSTRAINT ranking_history_position_chk
    CHECK (position >= 1 AND total >= position)
);

CREATE INDEX IF NOT EXISTS ranking_history_user_place_idx
  ON ranking_history (user_id, place_id, category, recorded_at);

ALTER TABLE ranking_history ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ranking_history FROM anon, authenticated;
GRANT SELECT ON ranking_history TO authenticated;

-- Mirrors "Authenticated users can read rankings" (20261026000000 §4).
DROP POLICY IF EXISTS "Read ranking history like rankings" ON ranking_history;
CREATE POLICY "Read ranking history like rankings"
  ON ranking_history FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ranking_history.user_id AND u.is_private)
    OR EXISTS (
      SELECT 1 FROM follows f
      WHERE f.follower_id = (select auth.uid())
        AND f.following_id = ranking_history.user_id
        AND f.status = 'active'
    )
  );
-- No INSERT / UPDATE / DELETE policies: clients can't write history.


-- Internal helpers live outside the PostgREST-exposed `public` schema, so
-- they can't be called over the API.
CREATE SCHEMA IF NOT EXISTS filo_private;
REVOKE ALL ON SCHEMA filo_private FROM public, anon;
GRANT USAGE ON SCHEMA filo_private TO authenticated;

-- Snapshot the caller's current rank of a place. Skips a snapshot that
-- would repeat the latest one (re-ranking a place into the same slot).
CREATE OR REPLACE FUNCTION filo_private.record_rank_history(p_place_id uuid, p_category text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user  uuid := auth.uid();
  v_pos   integer;
  v_total integer;
BEGIN
  IF v_user IS NULL THEN RETURN; END IF;
  SELECT position INTO v_pos FROM rankings
    WHERE user_id = v_user AND place_id = p_place_id AND category = p_category;
  IF v_pos IS NULL THEN RETURN; END IF;
  SELECT count(*) INTO v_total FROM rankings
    WHERE user_id = v_user AND category = p_category;
  IF EXISTS (
    SELECT 1 FROM (
      SELECT h.position, h.total FROM ranking_history h
      WHERE h.user_id = v_user AND h.place_id = p_place_id AND h.category = p_category
      ORDER BY h.recorded_at DESC, h.id DESC
      LIMIT 1
    ) last
    WHERE last.position = v_pos AND last.total = v_total
  ) THEN
    RETURN;
  END IF;
  INSERT INTO ranking_history (user_id, place_id, category, position, total)
    VALUES (v_user, p_place_id, p_category, v_pos, v_total);
END;
$$;

REVOKE ALL ON FUNCTION filo_private.record_rank_history(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION filo_private.record_rank_history(uuid, text) TO authenticated;

-- When a ranking row goes away for good, its history goes with it.
-- Deferred to commit: rerank_place deletes and re-inserts the row in one
-- transaction, so only a ranking still missing at commit clears history.
CREATE OR REPLACE FUNCTION filo_private.clear_rank_history()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM rankings
    WHERE user_id = OLD.user_id AND place_id = OLD.place_id AND category = OLD.category
  ) THEN
    DELETE FROM ranking_history
      WHERE user_id = OLD.user_id AND place_id = OLD.place_id AND category = OLD.category;
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION filo_private.clear_rank_history() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_clear_rank_history ON rankings;
CREATE CONSTRAINT TRIGGER trg_clear_rank_history
  AFTER DELETE ON rankings
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION filo_private.clear_rank_history();


-- rerank_place: unchanged from 20261026000000 except the history snapshot
-- just before RETURN. Same signature, SECURITY INVOKER, search_path, grants.
CREATE OR REPLACE FUNCTION rerank_place(
  p_place_id uuid,
  p_category text,
  p_position integer
)
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_count integer;
  v_pos integer := p_position;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  IF p_category NOT IN ('cafe','food','bar','beauty','experience','retail') THEN
    RAISE EXCEPTION 'invalid category' USING ERRCODE = 'check_violation';
  END IF;
  -- Ranking a place means you've been: require a pin, promote to visited.
  UPDATE pins SET status = 'visited'
    WHERE user_id = v_user AND place_id = p_place_id AND status <> 'visited';
  IF NOT EXISTS (SELECT 1 FROM pins WHERE user_id = v_user AND place_id = p_place_id) THEN
    RAISE EXCEPTION 'pin this place before ranking it' USING ERRCODE = 'check_violation';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(v_user::text), hashtext(p_category));
  SET CONSTRAINTS rankings_user_id_category_position_key DEFERRED;

  DELETE FROM rankings
    WHERE user_id = v_user AND place_id = p_place_id AND category = p_category;

  WITH ordered AS (
    SELECT id, row_number() OVER (ORDER BY position) AS rn
    FROM rankings
    WHERE user_id = v_user AND category = p_category
  )
  UPDATE rankings r SET position = o.rn FROM ordered o WHERE r.id = o.id;

  SELECT count(*) INTO v_count
    FROM rankings WHERE user_id = v_user AND category = p_category;

  v_pos := greatest(1, least(coalesce(v_pos, v_count + 1), v_count + 1));

  UPDATE rankings
    SET position = position + 1
    WHERE user_id = v_user AND category = p_category AND position >= v_pos;

  INSERT INTO rankings (user_id, place_id, category, position)
    VALUES (v_user, p_place_id, p_category, v_pos);

  PERFORM filo_private.record_rank_history(p_place_id, p_category);

  RETURN v_pos;
END;
$$;

REVOKE ALL ON FUNCTION rerank_place(uuid, text, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION rerank_place(uuid, text, integer) TO authenticated;


-- ─── 2. Crossings on the map ───────────────────────────────────────
-- Places the caller ranked that at least one person they follow (active)
-- also ranked. Invoker: rankings RLS decides what's visible.
CREATE OR REPLACE FUNCTION get_crossed_places()
RETURNS TABLE (place_id uuid, friend_count integer)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT mine.place_id, count(DISTINCT theirs.user_id)::integer
  FROM rankings mine
  JOIN rankings theirs ON theirs.place_id = mine.place_id
  JOIN follows f ON f.following_id = theirs.user_id
                AND f.follower_id = (select auth.uid())
                AND f.status = 'active'
  WHERE mine.user_id = (select auth.uid())
    AND theirs.user_id <> mine.user_id
  GROUP BY mine.place_id;
$$;

REVOKE ALL ON FUNCTION get_crossed_places() FROM public, anon;
GRANT EXECUTE ON FUNCTION get_crossed_places() TO authenticated;


-- ─── 3. "Your threads crossed" ─────────────────────────────────────
-- For each place, the closest pair of people the caller follows (active)
-- who both rank it in their top 3 and have no active follow between them.
-- The follow graph is already readable by every signed-in user
-- ("Anyone can read follows"), so the "don't follow each other" test uses
-- nothing the caller couldn't already see.
CREATE OR REPLACE FUNCTION get_threads_crossed(p_limit integer DEFAULT 10)
RETURNS TABLE (
  place_id     uuid,
  place_name   text,
  category     text,
  a_id         uuid,
  a_username   text,
  a_position   integer,
  b_id         uuid,
  b_username   text,
  b_position   integer,
  crossed_at   timestamptz
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH friends AS (
    SELECT f.following_id AS id FROM follows f
    WHERE f.follower_id = (select auth.uid()) AND f.status = 'active'
  ),
  tops AS (
    SELECT r.user_id, r.place_id, r.category, r.position, r.created_at
    FROM rankings r
    JOIN friends fr ON fr.id = r.user_id
    WHERE r.position <= 3
  ),
  pairs AS (
    SELECT a.place_id, a.category,
           a.user_id AS a_id, a.position AS a_position,
           b.user_id AS b_id, b.position AS b_position,
           greatest(a.created_at, b.created_at) AS crossed_at,
           row_number() OVER (
             PARTITION BY a.place_id
             ORDER BY a.position + b.position, greatest(a.created_at, b.created_at) DESC, a.user_id, b.user_id
           ) AS rn
    FROM tops a
    JOIN tops b ON b.place_id = a.place_id AND a.user_id < b.user_id
    WHERE NOT EXISTS (
      SELECT 1 FROM follows x
      WHERE x.status = 'active'
        AND ((x.follower_id = a.user_id AND x.following_id = b.user_id)
          OR (x.follower_id = b.user_id AND x.following_id = a.user_id))
    )
  )
  SELECT p.place_id, pl.name, p.category,
         p.a_id, ua.username, p.a_position,
         p.b_id, ub.username, p.b_position,
         p.crossed_at
  FROM pairs p
  JOIN places pl ON pl.id = p.place_id
  JOIN users ua ON ua.id = p.a_id
  JOIN users ub ON ub.id = p.b_id
  WHERE p.rn = 1
  ORDER BY p.a_position + p.b_position, p.crossed_at DESC
  LIMIT greatest(1, least(coalesce(p_limit, 10), 50));
$$;

REVOKE ALL ON FUNCTION get_threads_crossed(integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION get_threads_crossed(integer) TO authenticated;
