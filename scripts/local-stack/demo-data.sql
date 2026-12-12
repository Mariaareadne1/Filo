-- Demo data for the LOCAL stack only: fills the test accounts (@filo.test)
-- with friends, saves, notes, rankings and boards so the map, threads and
-- Discover have something to show. Re-runnable; existing rows are reused.
--
--   docker exec -i filo-db psql -v ON_ERROR_STOP=1 -U supabase_admin -d postgres < scripts/local-stack/demo-data.sql
--
-- Never run this against a real project: invented people and activity
-- would mislead real users. The guard below refuses unless the local-only
-- filo.test domain is allow-listed.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth_allowed_domains WHERE domain = 'filo.test') THEN
    RAISE EXCEPTION 'demo-data.sql is for the local stack only (filo.test is not allow-listed here)';
  END IF;
END $$;

SET CONSTRAINTS ALL DEFERRED;
SELECT setseed(0.42);

-- Friendlier names for the seed's test friends.
UPDATE users SET display_name = v.name
FROM (VALUES ('ada', 'Ada Lin'), ('bea', 'Bea Okafor'), ('cal', 'Cal Ruiz'), ('dee', 'Dee Park'), ('eli', 'Eli Stone')) AS v(u, name)
WHERE users.username = v.u AND users.email LIKE '%@filo.test';

-- Five more friends.
CREATE TEMP TABLE demo_people (username text PRIMARY KEY, name text) ON COMMIT DROP;
INSERT INTO demo_people VALUES
  ('fia', 'Fia Moreno'), ('gus', 'Gus Hart'), ('hana', 'Hana Sato'), ('ivo', 'Ivo Petrov'), ('jun', 'Jun Wei');

INSERT INTO auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change, phone_change, phone_change_token, email_change_token_current, reauthentication_token)
SELECT '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', p.username || '@filo.test', now(), now(), now(),
  '{"provider":"email","providers":["email"]}', '{}', '', '', '', '', '', '', '', ''
FROM demo_people p
WHERE NOT EXISTS (SELECT 1 FROM auth.users a WHERE a.email = p.username || '@filo.test');

INSERT INTO users (id, email, username, display_name, is_private, onboarding_complete)
SELECT a.id, a.email, p.username, p.name, false, true
FROM demo_people p JOIN auth.users a ON a.email = p.username || '@filo.test'
ON CONFLICT (id) DO NOTHING;

-- Everyone except you, the private account and the people you haven't met.
CREATE TEMP TABLE demo_friends ON COMMIT DROP AS
SELECT id, username FROM users
WHERE email LIKE '%@filo.test' AND username IN ('ada', 'cal', 'dee', 'eli', 'fia', 'gus', 'hana', 'ivo', 'jun');

-- Follows: you follow everyone above; a few follow you and each other.
INSERT INTO follows (follower_id, following_id, status)
SELECT me.id, f.id, 'active' FROM users me, demo_friends f
WHERE me.username = 'you' AND me.email = 'you@filo.test'
ON CONFLICT DO NOTHING;
INSERT INTO follows (follower_id, following_id, status)
SELECT a.id, b.id, 'active'
FROM (VALUES ('fia', 'you'), ('gus', 'you'), ('hana', 'you'), ('jun', 'ada'), ('fia', 'dee'), ('ivo', 'cal'), ('hana', 'jun')) AS v(a, b)
JOIN users a ON a.username = v.a AND a.email LIKE '%@filo.test'
JOIN users b ON b.username = v.b AND b.email LIKE '%@filo.test'
ON CONFLICT DO NOTHING;
UPDATE follows SET status = 'active'
WHERE follower_id IN (SELECT id FROM users WHERE email LIKE '%@filo.test')
  AND following_id IN (SELECT id FROM demo_friends UNION SELECT id FROM users WHERE username = 'you' AND email = 'you@filo.test');

-- Saves: each friend tops up to 14–22 places, with a note on about half.
INSERT INTO pins (user_id, place_id, status, impression, created_at)
SELECT f.id, pl.id,
  CASE WHEN random() < 0.75 THEN 'visited' ELSE 'want_to_go' END,
  CASE WHEN random() < 0.5 THEN (ARRAY[
    'the corner table is the move', 'go before 10am', 'worth the line', 'quiet on weekday afternoons',
    'great for a first date', 'cash only', 'get the cardamom bun', 'ask for the off-menu special',
    'best on a rainy day', 'bring a friend and split everything', 'outlets by the window',
    'the playlist is perfect', 'skip the weekend brunch rush', 'happy hour till 7', 'my comfort spot'
  ])[1 + floor(random() * 15)::int] END,
  now() - make_interval(days => floor(random() * 45)::int, hours => floor(random() * 20)::int)
FROM demo_friends f
CROSS JOIN LATERAL (
  SELECT id FROM places
  WHERE NOT EXISTS (SELECT 1 FROM pins p WHERE p.user_id = f.id AND p.place_id = places.id)
  ORDER BY random()
  LIMIT greatest(0, (14 + floor(random() * 9))::int - (SELECT count(*) FROM pins p WHERE p.user_id = f.id))
) pl;

-- Rankings: rebuilt from what each friend has been to. Everyone shares a
-- loose sense of taste (a fixed order per category) plus their own noise, so
-- taste matches and "friends disagree" both have something real to find.
DELETE FROM rankings WHERE user_id IN (SELECT id FROM demo_friends);
INSERT INTO rankings (user_id, place_id, category, position)
SELECT user_id, place_id, category, row_number() OVER (PARTITION BY user_id, category ORDER BY score)
FROM (
  SELECT p.user_id, p.place_id, pl.category,
    (('x' || substr(md5(pl.name), 1, 6))::bit(24)::int % 100) + random() * 60 AS score
  FROM pins p JOIN places pl ON pl.id = p.place_id
  WHERE p.user_id IN (SELECT id FROM demo_friends) AND p.status = 'visited'
) s;

-- A few boards.
INSERT INTO boards (user_id, name, description, visibility)
SELECT u.id, v.name, v.description, 'public'
FROM (VALUES
  ('dee', 'Late night eats', 'Still open after the library closes.'),
  ('fia', 'Study cafes', 'Good wifi, outlets, nobody rushes you.'),
  ('jun', 'Date night', 'Low light, good drinks, quiet enough to talk.')
) AS v(u, name, description)
JOIN users u ON u.username = v.u AND u.email LIKE '%@filo.test'
WHERE NOT EXISTS (SELECT 1 FROM boards b WHERE b.user_id = u.id AND b.name = v.name);

INSERT INTO board_pins (board_id, pin_id, position)
SELECT b.id, p.id, row_number() OVER (PARTITION BY b.id ORDER BY p.created_at) - 1
FROM boards b
JOIN users u ON u.id = b.user_id AND u.email LIKE '%@filo.test'
JOIN LATERAL (SELECT id, created_at FROM pins WHERE user_id = b.user_id ORDER BY created_at LIMIT 6) p ON true
WHERE b.name IN ('Late night eats', 'Study cafes', 'Date night')
  AND NOT EXISTS (SELECT 1 FROM board_pins bp WHERE bp.board_id = b.id);

COMMIT;

SELECT (SELECT count(*) FROM users WHERE email LIKE '%@filo.test') || ' people, '
    || (SELECT count(*) FROM pins) || ' saves, '
    || (SELECT count(*) FROM rankings) || ' rankings, '
    || (SELECT count(*) FROM follows) || ' follows, '
    || (SELECT count(*) FROM boards) || ' boards' AS demo_data;
