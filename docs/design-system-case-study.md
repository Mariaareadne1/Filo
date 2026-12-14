# Filo design system: case study plan

Working plan for a second Filo case study on mariashowalter.com. The page sits next to the
existing product case study at `/work/filo/` and lives at `/work/filo-design-system/`.

## Where it lives and how it looks

- **Site:** mariashowalter.com is now built from the `moss-hero` repo and published to the
  `launch` branch of `maria-showalter` (GitHub Pages). The old plain-HTML case studies,
  including `/work/filo/`, are kept there as they were. The new page should be built in the
  new site's style, not the old `work/case-study.css` one.
- **The new site's look (checked live, Dec 2026):** white page, near-black ink `#0C0C0C`,
  grey `#76766F` for labels, Mona Sans only (light weight for big headings, about 96px and
  50px; regular 16.5px body; medium 12–15px for nav and labels), lots of empty space, small
  section numbers, underlined text links with an arrow, a Dark toggle. No accent color, no
  serif, no mono.
- **So on this page Filo's red is the only color,** and it only appears inside Filo's own
  screens and demos. That keeps "red means yours" readable against a black-and-white page.
- **From Emil Kowalski's toast post:** live components inline in the prose, each with a short
  "try this" caption, plus broken-then-fixed pairs.
- **From Rauno's interaction-design post:** one idea per section, short paragraphs, a loop
  video or demo after every paragraph or two.
- **Demos:** Filo's real tokens rendered inside a scoped `.filo` panel, the same way the
  existing Filo page does it, and labelled as explainers.
- **Linking:** link both ways with `/work/filo/`, and add a link from the Filo card in
  `index.html`.

## Outline

| # | Section | Draft heading | What goes there | Media |
|---|---|---|---|---|
| — | Hero | A thread you can *follow* | Two-sentence lede; Role / Tools / Timeline / Status | Hero video of the app |
| 01 | Origin | It started with a haircut. | The freshman who went a semester without one. Loci became Filo; the red thread of fate became the name and the motif | Early sketch or brand guide cover |
| 02 | Versions | The system changed its mind three times. | v1 brand guide (navy, rust `#C2410C`, parchment, editorial serif). v1.5 class build (paper, ink, Fraunces italics, sticker shadows). v2 city glass (one sans, glass over the map, `#D8423A`). What each got right, why it went | The same screen in all three versions |
| 03 | The rule | Red means yours. | Where the thread appears (your saves, ranks, the one primary action) and where it never does (friends, filters, navigation) | Live toggle: "red everywhere" vs "red means yours" |
| 04 | Foundations | Tokens, not taste. | Color variables with light and dark, type from size and weight only, spacing, glass and its Reduce Transparency fallback | Live light/dark swatch grid |
| 05 | Components | Beads on a string. | Bead, avatar knot, chip, button, place card, with one paragraph of reasoning each | Pressable components |
| 06 | Motion | Nothing should bounce twice. | Critically damped springs, the 0.97 press, reduced-motion fade | Bouncy vs damped, side by side |
| 07 | What I cut | Good ideas that didn't earn their place. | Fraunces italics, sticker shadows, aerial place photos, threads drawn on the map | Before/after pairs |
| 08 | Evidence | What is real, and what isn't yet. | What is tokenised, tested and shipped vs still ad hoc | ok / no table |
| 09 | Reflection | What a design system taught me. | First system, first case study, what you'd do differently, resources and thanks | — |

## Your answers so far (December 13, 2026)

**Role:** solo design and build. The idea and the early research were shared with
Gabriela Martinez, Maria's best friend and roommate.
- **Credit:** ask before naming her on the public page.

**Timeline:**
- **Fall 2025:** Maria and Gabriela came up with the idea. They ran the interviews together
  and wanted to build software that also helped the community. They applied to YC with the
  idea, with nothing built yet, and weren't accepted. School then took over.
- **Spring 2026:** the Principles of Innovation & Entrepreneurship class was the chance to
  pick it back up. Maria took it on alone, built it out properly, and launched a beta for
  the class project.
- **Summer 2026:** a job got in the way, so the beta didn't continue.
- **December 2026:** Maria is restarting it, fixing what was broken with everything learned
  since, and aiming to launch again.

**Status line, draft:** "Beta launched spring 2026, now rebuilding for a relaunch." Confirm
the number of beta users if you know it.

**Why redesign: the hook for the case study.** The spring version was intentional. A lot of
thought went into the red, the name and the direction. But it was designed with Claude just
as Claude's design work came out, so at the time it looked new. Since then everyone has used
the same tools, and the app now reads as AI-made even though every choice was deliberate.
This redesign is about finding a look that only Filo could have: the thread, the bead and the
knot instead of default UI.

- **Suggested angle:** "Intentional isn't the same as distinctive." It's honest, specific and
  very current, and it's exactly the kind of reflection a design-engineering reader wants.

**Old material found on disk** (for section 02, "the system changed its mind"):

| Material | Where |
|---|---|
| **Spring 2026 build:** 21 simulator screenshots (May 7–13) and 2 screen recordings. The look: editorial serif with red italics, mono labels, outlined boxes | `~/Documents/Projects & Clubs/Filo/filo (folder)/filo screenshots/` |
| The demo video | `~/Documents/Projects & Clubs/Filo/filo demo (1).mp4` |
| The same demo video | `~/Documents/School/COMS 4460 …/Filo Final/filo demo.mp4` |
| Pitch decks | `Filo Pitch deck 1.pdf` (April) and `Filo_Assignment3_Deck.pptx` |
| The old UI kit spec and PRD v2 | `filo (folder)/Filo UI Kit Spec.md`, `Filo PRD v2.md` |
| UI inspiration screenshots | `filo (folder)/ui inspo folder filo/` (February–April) |
| **Loci era (before the rename)** | `~/Documents/School/COMS 4460 …/Loci_Brand_Identity_Guide.docx`, `Loci_Assignment1_*`, `Loci Pitch Deck Presentation.pptx` |

**Still to answer:**
- Where the red-means-yours rule came from
- Why the map thread earns its place now
- Mona Sans as the link to the portfolio
- The reflection
- The do/don't pairs

## What you fill in

1. **Lede, role and status line**, in your voice. The existing Filo page sets an honest tone,
   so keep it.
2. **Section prose.** Every `[You write: …]` slot in Figma. Headings are drafts; rewrite them.
3. **Components marked TODO in Figma:** Place card, Place row, Glass search field, Dock, Map
   pins, Bottom sheet, Rank flow, Empty and error states.
4. **Do and don't pairs for the red thread**, on the Patterns page.
5. **Media:**
   - a hero screen recording
   - the same screen in v1 / v1.5 / v2
   - the press-spring prototype
   - a bouncy vs damped clip
6. **Artifacts from the old versions:** the brand guide cover, any sketches, and screenshots
   of the Part C build.

## Facts from the source documents (spring 2026)

- **Course:** Principles of Innovation & Entrepreneurship, Columbia, spring 2026 (Assignment
  2 deck, PRD, Part C).
- **Name:** LOCI ("places", the method of loci) became FILO ("thread"). NUMI was dropped over a
  trademark clash.
- **Thread:** the red thread of fate (運命の赤い糸). The brand guide says the thread should be
  "made visible".
- **Constant across versions:** rust `#C2410C`. In v2 it became thread `#D8423A`.
- **Research:**
  - 15 student interviews and 3 business owners (Part C).
  - 12/15 found their first semester stressful.
  - 10/15 knew Beli, and all 10 wanted it for more categories.
  - The deck says "10+" interviews; use the Part C numbers.
- **Voice rules (v1):** "Personal, not personalized", no exclamation marks, banned words
  ("users", "platform", "content").
