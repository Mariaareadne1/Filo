# Filo design system: case study, first draft

A first draft for you to edit. It is written in your voice from what you've told me and from
the spring 2026 documents. Anything in **[confirm: …]** is still open; see the questions at the end.
Images are in `docs/case-study-media/` (spring = `spring-2026/`, now = `december-2026/`).

The format follows the two posts you pointed me to. From Emil Kowalski: live pieces inline,
each with a short caption, and broken-then-fixed pairs. From Rauno: one idea per section,
short paragraphs, a picture or clip after every paragraph or two.

---

## Hero

# A thread you can follow.

Filo is a map of the places your friends love, ranked by them. This is how its design system
came together: a careful spring version that ended up looking like everyone else's, and a
redesign built on the idea already in the name, a red thread.

| Role | Tools | Timeline | Status |
|---|---|---|---|
| Co-founder; design and engineering | Figma, Expo / React Native, Mapbox, Supabase, Claude | Fall 2025 – now | Beta in spring 2026, rebuilding for relaunch |

*Media: hero film. The rank flow in one take: a place is picked, two questions, the bead
slides into its spot, one haptic. (`december-2026/rank-compare.png` → `rank-landed.png` as
stills until the film is recorded.)*

---

<p>
<img src="case-study-media/december-2026/rank-compare.png" alt="December 2026: rank compare" width="220">
<img src="case-study-media/december-2026/rank-landed.png" alt="December 2026: rank landed" width="220">
<img src="case-study-media/december-2026/map-thread.png" alt="December 2026: map thread" width="220">
</p>

*Ranking by comparison, the bead landing on your string, and your thread on the map.*

## 01 · Origin

### It started with a question between friends.

In fall 2025 my co-founder and best friend, Gabriela Martinez, and I kept asking each other
where we should go. We didn't want whatever was rated highest. We wanted somewhere *we* would
like, and the best answer usually came from a friend whose taste we already knew.

We interviewed 15 students and 3 business owners. Twelve of the fifteen said their first
semester was stressful, partly from not knowing where to go. Ten already used Beli, and all
ten wanted it for more than restaurants.

We applied to Y Combinator with the idea and nothing built. We didn't get in, and school took
over.

The idea had a name before it had an app. First it was Loci, after the memory palace, where
you remember things by placing them. Then it became Filo, which means *thread*, after the red
thread of fate that ties together people who are meant to meet. In Filo the thread runs
through places.

*Media: the Loci brand guide cover, if you want it shown.*

---

## 02 · Versions

### Intentional isn't the same as distinctive.

In spring 2026 I picked Filo back up for Principles of Innovation & Entrepreneurship. I built
it alone this time and shipped a beta.

I chose everything in that version on purpose: the red, the lowercase voice, a serif with
italic emphasis ("different *tastes*, same map"), small mono labels and outlined boxes. I
designed it with Claude around the time Claude's design work came out, and back then it
looked new.

This fall I came back to it after a break. A lot of new models had come out since, and the
serif, the mono labels and the outlined boxes were all over new apps. Mine looked AI-made,
even though I could explain every decision in it. My choices had been careful, but they were
the same ones everyone's tools were making. So I started again from the one thing no tool
would hand anyone else: the thread in the name.

*Media: before/after pairs, spring left, December right.*
- Map: `spring-2026/map.png` → `december-2026/map-thread.png`
- Discover: `spring-2026/discover.png` → `december-2026/discover.png`
- Profile: `spring-2026/profile.png` → `december-2026/profile.png`
- A ranked place: `spring-2026/place-ranked.png` → `december-2026/map-ranked.png`

*Caption idea:* "The same features in both. Spring 2026 on the left, December on the right."

---

<p>
<img src="case-study-media/spring-2026/map.png" alt="Spring 2026: map" width="220">
<img src="case-study-media/december-2026/map-thread.png" alt="December 2026: map thread" width="220">
<img src="case-study-media/spring-2026/discover.png" alt="Spring 2026: discover" width="220">
<img src="case-study-media/december-2026/discover.png" alt="December 2026: discover" width="220">
</p>

*The same features in both. Spring 2026, then December.*

## 03 · The rule

### Red means yours.

The spring version put red on the add button, the active tab, badges, "for you" tags and the
progress bar. With that much red, it stopped telling you anything.

Now red shows up in three places: your places, your rank and your thread. Friends are grey.
Buttons, tabs and filters are ink. Every red mark on the map is something you picked, so you
can see your own taste at a glance.

The rule came out of the December audit. I listed every place red appeared, and almost none
of them were about the person using the app. Cutting red back to what's yours was the first
decision of the redesign, and most of the later ones depended on it.

*Live demo: a toggle between the spring red and "red means yours" on the same map.*

*Broken → fixed:* Discover's category icons were tinted by category, and food's orange read
as Filo red on places that weren't yours. They're ink now.

---

<p>
<img src="case-study-media/spring-2026/feed.png" alt="Spring 2026: feed" width="220">
<img src="case-study-media/december-2026/map-ranked.png" alt="December 2026: map ranked" width="220">
</p>

*Spring’s red on everything, then red only on what you ranked.*

## 04 · Vocabulary

### Three marks: bead, knot, thread.

Filo doesn't use a stock component kit. It has three marks, all taken from the name.

A bead is a place. It's red with a rank number if it's yours, and white with a grey ring if
it's a friend's. A knot is a person: their initial inside one loop of thread with a short
tail, so "Saved by @dee and 5 more" became three knots and "+3". A thread is a relationship,
like your ranked places joined #1 → #2 → #3.

When a new screen needs something, I start by asking which of the three it is.

*Live demo: tap a bead (yours / a friend's / unranked) and see each state.*

---

<p>
<img src="case-study-media/december-2026/discover.png" alt="December 2026: discover" width="220">
</p>

*Discover: places as ticket stamps, friends as knots on a thread.*

## 05 · The map

### The thread, drawn on the city.

Turn on **Mine** and your ranked places in each category are joined in order across the map,
so your favorite cafe connects to your second with a red line across Morningside Heights.

The map is greyscale, parks and water included, so the thread is the only colour on it. In
dark mode, Mapbox's night lighting darkened the beads almost to black. The beads now ignore
the scene lighting and stay red at night.

**[confirm: in spring you cut the map thread as too busy. Why does it belong now?]**

*Media: `december-2026/map-thread.png`, plus `map-dark.png`.*

---

<p>
<img src="case-study-media/december-2026/map-thread.png" alt="December 2026: map thread" width="220">
<img src="case-study-media/december-2026/map-dark.png" alt="December 2026: map dark" width="220">
</p>

*Your thread by day and by night.*

## 06 · The rank flow

### Ranking by comparison, made physical.

Scores drift upward until everything good is a 9. Filo asks one question at a time, *which
did you like more?*, and each answer halves the candidates. I designed the system around the
moment the new place lands: its bead slides along the string into its spot, the places below
renumber, and you feel one haptic.

Two details took the longest. The first was the numerals. At first the "1" had a slab foot
like a typewriter's, which came from the font's tabular figures, so I switched to
proportional ones. The second was the renumbering. The place you beat has to visibly become
#2, or the ranking doesn't feel real.

*Media: rank flow recording; stills `rank-compare.png`, `rank-landed.png`.*

---

<p>
<img src="case-study-media/spring-2026/place-ranked.png" alt="Spring 2026: place ranked" width="220">
<img src="case-study-media/december-2026/rank-compare.png" alt="December 2026: rank compare" width="220">
<img src="case-study-media/december-2026/rank-landed.png" alt="December 2026: rank landed" width="220">
</p>

*Spring’s #1 label, then the comparison, then the landing.*

## 07 · Profile

### Your top three comes first.

The spring profile opened with follower counts in big boxes. Now it opens with your top three
in large red numerals. The counts are still there, in small grey text.

*Media: `spring-2026/profile.png` → `december-2026/profile.png`.*

---

<p>
<img src="case-study-media/spring-2026/profile.png" alt="Spring 2026: profile" width="220">
<img src="case-study-media/december-2026/profile.png" alt="December 2026: profile" width="220">
</p>

*Spring, then December.*

## 08 · What I cut

### Ideas I liked that didn't fit.

The serif with italic emphasis went first. I liked it, but it was the most obvious part of
the AI look, and the sticker shadows and outlined boxes went with it. The six category
colours competed with red, so categories are ink now. Every friend used to have their own
avatar colour. Now friends are grey, and you learn their taste from what they rank. Star
ratings were gone before the redesign, and I didn't bring them back.

---

<p>
<img src="case-study-media/spring-2026/taste-twins.png" alt="Spring 2026: taste twins" width="220">
<img src="case-study-media/spring-2026/feed-empty.png" alt="Spring 2026: feed empty" width="220">
</p>

*Spring screens that were cut.*

## 09 · Feel

### Every gesture is something you do to a thread.

After the marks were settled, I worked on how Filo should feel to use. I looked at apps with
carefully made interactions (notes in `docs/research-intentional-design.md`) and used one test
for every idea: you should be doing something to a thread, a bead or a knot.

- Pull down to refresh and a red thread stretches from the top of the screen. It goes taut
  with a small tick when it's ready.
- When you save a place, its bead turns red, rises and slides onto your string, and then the
  comparison opens.
- A ranked bead lands with a glass click, higher in pitch the higher it ranks. The haptic
  depends on the category: a soft double tap for cafés, a deeper thud for bars.
- If you answer "too close to call", the two beads twist together before settling side by
  side.
- In your rankings you can drag a bead along the string. It lifts off, and the numbers update
  as you move it.
- Following someone ties a knot. Your red end and their grey end pull tight.
- On Discover you can tear off a place's stamp to save it. Places you've been get a red
  postmark with the date.
- Your braid with a friend has one twist for each place you both ranked.
- On the map, a small twist marks the places where your thread meets a friend's.
- A place shows its rank history, with a kink each time it moved.
- Your year is wound on a spool, and you unwind it month by month.
- Your top five can be shared as a card of beads on a string, and a widget puts your thread
  on the lock screen.

There's no confetti anywhere, and sound only plays when the ringer is on.

*Media: short screen recordings of the pull, the save, the tear and the knot.*

### A wider font

Plain Mona Sans, the same family as this site, started to feel boring to me, mostly because
one width and one weight did everything. Rank numbers, titles and place names are now set in
Mona Sans Wide, the expanded cut of the same family. Filo still looks related to my
portfolio, but it has its own look now, a bit like the lettering on a ticket. Sentences stay
in the system font.

---

## 10 · What's next

- Ship the relaunch with the feel above, then watch which gestures people actually use.
- A friend's thread on the widget.

---

## 11 · What it taught me

**[You write this one. Some prompts:]**
- What did building a design system for the first time change about how you design?
- What would you tell yourself in spring 2026?
- Where do tools like Claude help, and where do they flatten things?
- Thanks: Gabriela Martinez (co-founder), the interviewees, the class.

---

## Questions for you

Answered and written in: Gabriela's credit (co-founder and best friend), the research numbers,
the status line, where "red means yours" came from (the December audit), when the AI look
became obvious (coming back this fall), the font (Mona Sans Wide), and which interactions to
build (all of them).

Still open, in any order, even as rough voice notes:

**Facts**
1. How many people used the spring beta, roughly?

**The design story**
2. In spring you cut the thread on the map as too busy. Why does it belong now?
3. Which old idea are you saddest to have cut?
4. Of the new interactions, which one feels most like Filo to you?

**Reflection**
5. What did building your first design system change about how you design?
6. What would you tell yourself in spring 2026?
7. Where did Claude help, and where did it flatten things?

**Choices**
8. Should the case study show the Loci brand guide and the YC application, or keep those private?
