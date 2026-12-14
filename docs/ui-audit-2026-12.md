# Filo UI audit (December 2026)

What keeps Filo's UI from feeling intentional yet, and what to fix first. It is based on the
app running in the simulator against the local demo data, plus a read of the code on
`feat/filo-2.0`. File references use `file:line`.

**The short version:** the token layer is mostly solid. About 300 spacing values come from
`SPACE`, and every color outside the map comes from `colors.*`. The problems are a layer up:
the red is used for almost everything, and the same component exists in several slightly
different versions. Both are exactly what a design system fixes, so this audit doubles as the
"before" half of the case study.

---

## 1. Red means everything, so it means nothing (fix first)

The idea is "red means yours". Today red also marks navigation, filters, every primary
button, other people, deletion and system chrome.

| Where red appears | Whose is it? | Examples |
|---|---|---|
| Your saves, your rank, your pins | **Yours** ✓ | Beads, `RelationPill`, your map pins, the rank reveal |
| Active tab in the Dock, the + button | Navigation | `Dock.tsx:76,102,104` |
| Selected filter chip, "All" | Filters | `controls.tsx:30`, which contradicts the note in `tokens.ts` that filters and navigation stay ink |
| Every primary button | Generic action | "Continue", "Send me a code", "Create a board", "Follow" (`controls.tsx:115`). On Requests it repeats on every row |
| Friends' avatar rings, "Their #1 of 2", others' beads | **Other people** ✗ | `PlaceDetail.tsx:213,270`, `Rankings.tsx:77` (ignores `isOwn`) |
| "Remove from my map" | Destructive | The place sheet |
| Switches, OTP focus, location dot, wordmark dot | Chrome | `ProfileView.tsx:217`, `OtpStep.tsx:93`, `MapScreen.tsx:166` |

**The fix:**
- Navigation, filters and primary buttons use ink: a black fill with white text.
- Friends use a neutral thread: grey rings and grey ranks.
- Destructive actions get their own treatment, ink text plus a confirm step, so they never
  look like "yours".
- Red then appears in exactly three places: your pins, your rank, and your saved state.

It should also appear in places where it's missing today: your board numbering
(`BoardScreen.tsx:97`), places already on your map in Search and Discover results, and
"Your #1" in Year.

**Also fixes contrast.** White on thread red is about 4.4:1 in light mode and 3.7:1 in dark,
which fails WCAG AA for the 16pt button labels. Once buttons are ink, red text only needs to
pass as a small accent on white.

**In the case study:** the same screen shown twice, red everywhere versus red means yours.
This is section 03.

## 2. One thing, many versions

| Component | Versions today | Differences |
|---|---|---|
| Back button | 9 hand-rolled, plus a glass one | Label (Back / Search / You / Discover / Email), padding; only one has a bigger tap area |
| Avatar / initial circle | 8 | 36, 40, 72, 88, a 36 square, the red knot; lists ignore `avatar_url` |
| Place row | 7 (two separate components are both called `PlaceRow`) | Icon tiles of 34 / 36 / 40 / 44, square or round |
| Been / Want control | 3 | Labelled "Been here", "I've been" and "Been"; button vs 64pt tile vs 36pt pill |
| Follow button | 3 | Red primary, black pill, squeezed 38pt |
| Search field | 4 | Heights 46 / 48 / 50, capsule vs rounded |
| Text input | 4 | Heights 46 / 52 / 54, plus an underline style |
| Section header | 4 | `PlaceDetail:276`, `ProfileView:253`, `Search:144`, `Discover:208` |
| Empty state | 4 patterns | Icon + title + button, title + text, text only, glass pill |
| Control heights | **17 different values** | 32 to 120. There is no height token apart from the 44 hit area |

**The fix:**
- One component for each row of the table.
- A `size` token for controls: 36 small, 44 regular, 52 large.
- The off-scale numbers go: `gap: 6`, `paddingTop: 140`, `insets.bottom + 120` appearing 4 times,
  and `999` where `RADIUS.capsule` exists.

These are your 8 Figma slots, and Back button, Avatar and Text field are good additions.

**In the case study:** this is the impressive number. "9 back buttons became 1, 17 control
heights became 3" makes a strong before/after for the Components section.

## 3. Things that appear twice

- **The place sheet says "Been" twice:** a "Been" pill, then a "Been ✓" button. The button
  also has a check icon *and* a ✓ character. Keep one: the button is the state.
- **The Boards screen has three ways to create a board:** the + at the top right,
  "Create a board" in the empty state, and the red + in the Dock.
- **The Map has two ways to your profile:** a profile icon next to search, and the "You" tab.
- **Discover has two people icons,** both at the top right.

## 4. Words that don't line up

- **One category has three names:** "Food & Drink" in the sheet, "Food" on the chip,
  "restaurants" in the rank line. Pick one noun for each category and use it everywhere.
- **"Your #1 of 1 restaurants"** needs singular/plural handling.
- **The address is cut off at "…, New York 10027, U…".** Drop the country and city when
  they're the user's own city.
- **The "#1" label under a list icon** in the action row doesn't say what it does. Use
  "Rank", or show the bead itself.
- **The profile shows "4 places"** above a Been list of 3. If 4 counts Want too, say so.

## 5. Missing states

- **Errors look like empty screens:**
  - Discover went blank when the backend was down; the only sign was a red dev toast.
  - The same happens in AddToBoard, Year, the Profile rankings/boards/pins, and
    FirstPlaces.
  - Rankings, FollowList, Requests, Twins and Profile show an error with no retry.
- **Loading:**
  - Every screen uses a spinner.
  - The map shows nothing while pins load.
  - There's one placeholder skeleton, in Discover.
- **Empty states:** four different patterns (above). Design one: what it says, what it
  offers, and how it uses the thread. An empty map could be a loose thread.

## 6. Map chrome

- **There are three stacked rows of controls over the map** (search, Everyone/Mine/Friends,
  categories). Consider folding the category chips into the search field, or showing them
  only when search is focused.
- **The glass picks up the map's color.** Over the Hudson the search bar and chips turn
  cyan. It's real glass, but it reads as a different color. Add a slightly stronger white
  tint over the map.
- **Pins are colored dots with no legend.** A red-ringed "10" means a cluster that includes
  yours, but nothing on screen tells you that. The pin tap area is 28pt (`MarkerLayers.tsx:61`).

## 7. Discover's placeholder art

Cards with no photo show a big category icon on a tint. That reads as unfinished, not as a
choice. Either commit to a typographic card, with the place name large and the category and
who saved it small (the way your website does it), or only use photos.

## 8. Motion and polish

- **These screens have no motion beyond the press effect:** Discover, Search, Boards,
  Profile, Feed, follow lists, Requests, Twins, Year, Save, the board editor and the auth
  steps.
- **Pushed screens appear without a transition.** Feed, rankings, twins, user, board, and
  the others are Tabs routes (`app/(app)/_layout.tsx:30-37`), so they don't slide in.
- **These spots jump instead of animating:**
  - Discover's search-focus swap
  - the Profile Been/Want switch, whose segmented control has no sliding indicator (the
    Dock has one)
  - the note editor
  - approved requests disappearing
  - the error line pushing the Search list down
- **Reduce Motion is ignored** by the camera flyTo, the pulsing location dot, the drag scale
  and image fades.
- **Durations are ad hoc** (80, 120, 150, 180, 220, 320, 450, 650 ms) instead of `MOTION`.
  `MOTION.gentle` is never used.
- **Haptics:**
  - Approve uses `select` instead of `commit`.
  - Removing a ranking has none, while removing a pin uses `warn`.
  - Half of the rows that open the map tap; the other half don't.

## 9. Accessibility

- **Touch targets under 44pt:**
  - chips (34)
  - segments (32)
  - Follow (36–38)
  - map pins (28)
  - the bare-text "See all" and "Clear"
- **Fixed heights around scaling text** (search 46–48, inputs 54, Dock 62) will clip at large
  Dynamic Type sizes.
- **Reduce Transparency is handled well:** Glass and the status scrim both fall back.

---

## What would make it impressive, not just consistent

A case study needs two or three signature moments, each crafted all the way down. Filo
already has the raw material.

1. **The friend thread on the place sheet.** Avatars hang off a vertical thread, and it's the
   most original thing in the app. Make it the hero component:
   - the thread draws in from the top when the sheet opens
   - each knot settles one after another
   - your own knot is the only red one.
2. **The rank reveal.** The big number in `RankFlow` (132pt) is already the emotional peak.
   Give it a tuned spring, one haptic at the moment it lands, and the bead flying back to the
   map pin.
3. **The bead.** One small component that carries "yours":
   - on pins, rows and rankings
   - in exactly one red, at exactly one size per context
   - with one press behavior everywhere.

   If a reader remembers one component, it should be this.

Everything in sections 1–9 is what makes those three moments believable: when the rest of the
app is quiet and consistent, the moments that are red and moving clearly mean something.

## Suggested order

1. **Red means yours.** Change the button, chip and Dock to ink, make friends grey, and give
   destructive actions their own style. This is the biggest visible change, and it's the
   case study's core claim.
2. **Merge the duplicates** (section 2) in Figma first, then in code: back button, avatar,
   place row, Been/Want, search field, text field.
3. **Fix the copy and the double "Been"** (sections 3 and 4). These are quick and very visible.
4. **Error, loading and empty states.** One pattern each.
5. **The three signature moments,** recorded as short loops for the case study.
6. **Motion and accessibility clean-up** (sections 8 and 9).
