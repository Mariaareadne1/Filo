# Filo design language: thread, bead, knot

This is the spec for the December 2026 redesign on branch `feat/design-language`. It turns
Filo's idea, the red thread, into a visual vocabulary, and strips the template defaults
that made the app look like every other places app. The before state is described in
`docs/ui-audit-2026-12.md`.

The owner's decisions (December 2026):
- Rank numbers use **Mona Sans**, the same family as mariashowalter.com.
- The map style is configured **in code** (Mapbox Standard, monochrome). No Mapbox Studio.
- With **Mine** on, the **thread joins your places on the map** in rank order.
- The audit's foundation fixes are included: red only for yours, no duplicate actions, and
  the wording fixes.

---

## 1. The rule: red means yours

Red (`thread`, `#D8423A` light, `#E5554C` dark) appears in only three kinds of place:

1. **Your places:** your pins, and your saved state (Been or Want).
2. **Your rank:** beads, rank numbers and the rank reveal.
3. **Your thread:** the string joining your places, and your knot when you appear among
   friends.

Everything else uses ink:
- **Primary buttons:** ink fill (`ink`) with `onInk` text.
- **Selected chips and segments:** ink fill with `onInk` text.
- **Active Dock tab:** an ink pill. The red is gone.
- **The + button:** ink.
- **Friends:** `threadFriend` (grey) rings, grey beads, a grey thread.
- **Destructive actions:** ink text with a trash symbol, always behind a confirm step.
  `danger` is kept for error messages only.
- **Switches and focus rings:** ink.

## 2. The vocabulary

| Mark | Means | Yours | A friend's |
|---|---|---|---|
| **Bead** (circle) | A place | Filled red. White Mona Sans numeral if ranked, a white category mark if not | White fill with a grey ring and a grey numeral or mark |
| **Knot** (circle with an initial) | A person | Red ring (you) | Grey ring with the initial in ink |
| **Thread** (2pt line, round caps) | A relationship | Red | Grey |

**Bead sizes:**
- 12: map dot, inline in text
- 20: rows
- 28: lists and rankings
- 44: hero

**Knot sizes:** 24 (strips), 36 (rows), 72 (profile).

**Composites:**
- `ThreadRow`: a vertical thread down the left of a list, with one knot per row. This
  already exists, and is now neutral for friends.
- `KnotStrip`: a short horizontal thread with up to 3 knots tied on and a "+N". It replaces
  "Saved by @dee and 5 more" text and avatar stacks.
- `Braid`: two threads crossing, for Taste Twins. Each crossing is a place you both ranked,
  and the match percentage is set in Mona Sans.

## 3. Category marks

Six single-line marks drawn on a 24×24 grid with a 1.75 stroke, round caps and joins. They
replace the stock SF Symbols icons (cup, fork and knife, wine glass, scissors) wherever a
category is shown. The SVG paths live in `design/CategoryMark.tsx` and are reused by the
Figma plugin.

| Category | Mark |
|---|---|
| Cafes | A cup with a handle and two lines of steam |
| Food | A fork and a knife |
| Bars | A coupe glass with a stem |
| Beauty | Scissors |
| Experiences | A ticket with a perforation line |
| Shops | A bag |

Category nouns, used the same way everywhere:

| Key | Chip | Rank line ("Your #2 of 5 …") |
|---|---|---|
| cafe | Cafes | cafes |
| food | Food | food spots |
| bar | Bars | bars |
| beauty | Beauty | beauty spots |
| experience | Experiences | experiences |
| retail | Shops | shops |

The rank line is singular when the count is 1, for example "Your #1 of 1 bar".

## 4. Type: Mona Sans Wide

Filo speaks in **Mona Sans Wide**: the Display Expanded cut of Mona Sans (github/mona-sans
v2.0.27, OFL), drawn for large sizes. It's the same family as mariashowalter.com, but the
width gives Filo a voice of its own: wide, calm and a little architectural, like lettering on a
ticket or a map legend. Everything you read in sentences stays in the platform face (SF Pro on
iOS), so body text never pays for the character.

The owner's decision (December 13, 2026): plain Mona Sans felt boring because one width and
weight did everything. Width now does the work instead of decoration.

| Style | Font | Size / line height | Tracking | Used for |
|---|---|---|---|---|
| `hero` | Mona Sans Wide SemiBold | 30 / 36 | −0.6 | Screen heroes |
| `title` | Mona Sans Wide SemiBold | 24 / 30 | −0.4 | Screen titles, "Where does X land?" |
| `placeName` | Mona Sans Wide Medium | 19 / 24 | −0.2 | Place names on sheets, cards and stamps |
| `rankHero` | Mona Sans Wide Light | 120 / 124 | −3 | The rank reveal |
| `rank` | Mona Sans Wide Light | 32 / 38 | −0.5 | Profile top three, the rankings list |
| `rankBead` | Mona Sans Expanded Medium | 13 / 16 (11 / 13 small), proportional | 0 | Numerals inside beads |
| everything else | SF Pro (system) | as before | | Body, buttons, labels, captions |

Proportional figures on purpose: Mona Sans's tabular 1 has a slab foot.

## 5. Map

- **Basemap:** Mapbox Standard with
  - `theme: monochrome`
  - business labels, transit labels and 3D objects off
  - pitch 0, which reads like a printed map
- **Pins are beads:**
  - Yours: red with a white rank or category mark.
  - Friends': white with a grey ring.
  - Clusters: a white disc with an ink count. A red ring is added only when the cluster
    holds one of yours, as before, but it's now explained by a legend line under the
    chips the first time.
- **The thread:** with **Mine** on, a 2pt red line joins your places in each category in
  rank order (#1 → #2 → …), drawn under the beads at 80% opacity.

## 6. Place stamp (cards with no photo)

A ticket, not an icon on a tint:
- White surface with a hairline.
- Two half-circle notches cut into the sides at the 60% line, with a dashed perforation
  between them.
- **Above the perforation:** the category mark in ink (not its map tint: food's orange reads as Filo red, and red means yours), then the place name in
  `placeName` (up to 2 lines), then the neighborhood as a caption.
- **Below the perforation:** a `KnotStrip` of the friends who saved it. If it's on your
  map, your bead sits at the right.
- Same size as the photo card, so a photo and a stamp can sit side by side.

## 7. Rank flow, the signature moment

- The comparison is laid out as **a string with beads on it**: your existing ranked places
  in this category, top to bottom. The new place is a red bead that **slides along the
  string** to its slot as you answer "this one or that one".
- When it settles:
  - the string tightens with a gentle spring
  - one `commit` haptic fires as it lands
  - the rank number counts in at `rankHero` size.
- Under Reduce Motion, the bead fades into its slot with no slide.

## 8. Profile is about taste, not followers

From top to bottom:
1. Your knot (72) and name.
2. **Your top three in each category,** set like a menu: the category mark, then three lines
   of rank numeral (`rank`) and place name.
3. **Taste Twins:** for the closest twin, a braid and a match percentage.
4. Boards, then places.
5. Follower and following counts as one quiet caption line, not a stats row.

## 9. Voice and empty states

The voice follows the brand guide: "Personal, not personalized" and no exclamation marks.

**Each empty state is one drawing of thread, one sentence, and at most one ink action.**
The drawing says what kind of emptiness it is (`LooseThread kind`):

| Kind | Drawing | Used for | Copy |
|---|---|---|---|
| `loose` | Your red thread, a bead at one end, the other end frayed | You have no places yet | "Your thread's still loose." |
| `unknotted` | A single grey end with no knot | You follow no one yet | "Tie your first knot." |
| `parallel` | Your red thread and a grey one that never cross | No overlap with a friend | "No crossings yet. Pick a place together." |
| `tangle` | A red snarl | Something went wrong | "Couldn't load this." [Try again] |

| Where | Copy |
|---|---|
| Map, Mine, nothing saved | Your thread starts with one place. |
| Boards | Gather places into a guide. A slow Sunday, a first date, a friend's visit. |
| Discover, no friends yet | Follow a few friends and their places will show up here. |
| An error that would otherwise look empty | Couldn't load this. [Try again] |

Discover section titles say whose they are and why:
- "New from your friends" → "Saved by friends this month"
- "Hidden gems" → "Loved by friends, known by few"

## 10. Duplicates removed

- **Place sheet:** one Been/Want control. The separate "Been" pill is gone, along with the
  doubled check mark.
- **Boards:** the header + shows only when you already have boards. The empty state has
  the single "Create a board".
- **Map:** the profile icon next to search is removed, since the You tab does the same job.
- **Address line:** the country is dropped, and so are the city and state when they're
  New York.
- **Place sheet action row:** "#1" under the list icon becomes "Rank", with your bead shown
  when you're ranked.


## 11. Touch and sound

Only four moments have a feel, and each one is the cause you can see
(`design/feel.ts`):

| Moment | Haptic | Sound |
|---|---|---|
| A bead lands in your ranking | The category's texture (below) | A glass bead click, pitched higher for higher ranks, one of four recordings so it never repeats exactly |
| A place is threaded onto your string (save) | The category's texture | A mid bead click |
| A knot is tied (follow) | One firm tap | None |
| A stamp is torn off (Discover) | One light tap | A short paper tear |
| The pulled thread goes taut (refresh) | One selection tick | None |

**Category textures**, all about the same strength, so the kind of place is felt, not read:
cafés a soft double tap, food one round tap, bars a deeper thud, beauty a quick flutter,
experiences a rising two-step, shops a crisp click.

**Never:** feedback on scroll, tab switches or map pans; sound in silent mode; confetti or
bounces. Sounds are synthesised by `scripts/make-sounds.mjs` (modal synthesis, seeded), so they
can be regenerated and tuned in code.

## 12. Knots are drawn as thread

A knot is one turn of thread, not a closed circle: the loop overlaps itself at the lower right
and a short tail hangs free. It's red for you and grey for everyone else. It appears on every
avatar, so it is quiet: a 2pt line, with no fill or shadow.

## 13. Signature interactions

Each one carries the metaphor into a gesture:
- **Pull the thread** to refresh: a red thread hangs from the top edge and stretches, goes
  taut at the threshold, and its bead swings while loading.
- **Threading on save:** the place's bead turns red and slides onto your string, then the
  comparison opens.
- **Too close to call:** the two beads twist together before settling side by side.
- **Drag along the string:** in your rankings a bead lifts off the string, the others part,
  and their numbers update live.
- **Tie a knot** when you follow someone; unfollowing loosens it.
- **Tear the stamp** on Discover to save it; a place you've been gets a red dated
  cancellation mark.
- **The braid** with a friend: one twist per place you both ranked.
- **Crossings on the map:** where your thread and a friend's meet at a place, a small twist.
- **Spool:** your year wound on a spool, unwound month by month.
- **The share card:** your top five as beads on a string.
- **Thread history:** a place's rank over time, with kinks where it moved.
- **Your thread on the lock screen:** a widget with your top beads.
