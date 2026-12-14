// Filo design system scaffold.
// Builds a starting Figma file from the real app tokens (design/tokens.ts):
// color variables with Light/Dark modes, size variables, text and effect
// styles, foundation specimens, a few example components, empty slots for
// the components you design yourself, and a draft case-study layout.
// Run it once in an empty file. It stops if the Filo collections exist.

const FONT_FAMILY = 'Inter';
const W = { 400: 'Regular', 500: 'Medium', 600: 'Semi Bold', 700: 'Bold' };

// ─── Tokens (mirrors design/tokens.ts) ────────────────────────────────
const COLORS = [
  // [variable name, light, dark, what it is for]
  ['surface/background', '#F6F6F4', '#0E0F11', 'Behind every non-map screen'],
  ['surface/card', '#FFFFFF', '#1A1B1E', 'Cards, sheets, Reduce Transparency fallback'],
  ['surface/sunk', '#EFEFEC', '#232428', 'Inputs, grouped rows'],
  ['ink/primary', '#17181A', '#F3F3F1', 'Text you read'],
  ['ink/secondary', 'rgba(23,24,26,0.72)', 'rgba(243,243,241,0.74)', 'Supporting text'],
  ['ink/tertiary', 'rgba(23,24,26,0.60)', 'rgba(243,243,241,0.60)', 'Meta, placeholders'],
  ['line/hairline', 'rgba(23,24,26,0.10)', 'rgba(243,243,241,0.12)', 'Dividers, outlines'],
  ['thread/thread', '#D8423A', '#E5554C', 'The red thread: only what is yours'],
  ['thread/soft', 'rgba(216,66,58,0.12)', 'rgba(229,85,76,0.20)', 'Selected fills, halos'],
  ['thread/on-thread', '#FFFFFF', '#FFFFFF', 'Text and icons on the thread'],
  ['thread/friend', '#9A9B9F', '#7A7C82', 'Friends\u2019 beads, knots and thread. Never red.'],
  ['ink/on-ink', '#FFFFFF', '#0E0F11', 'Text and icons on an ink fill: primary buttons, selected chips'],
  ['glass/tint', 'rgba(255,255,255,0.72)', 'rgba(28,29,32,0.62)', 'Fallback glass tint'],
  ['glass/edge', 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0.18)', 'Glass top-edge highlight'],
  ['map/friend-pin', '#2B2D31', '#E8E8E6', 'Friends’ pins'],
  ['map/cluster', '#17181A', '#F3F3F1', 'Cluster count'],
  ['status/success', '#2F7D5B', '#5FBF94', 'Saved, done'],
  ['status/danger', '#C2362F', '#F06A62', 'Destructive actions'],
  ['status/scrim', 'rgba(10,10,12,0.32)', 'rgba(0,0,0,0.5)', 'Behind modals'],
];
const CATEGORY = [
  ['category/cafe', '#B5784A'], ['category/food', '#E06A3C'], ['category/bar', '#7A5BC7'],
  ['category/beauty', '#D85F8E'], ['category/experience', '#2C998C'], ['category/retail', '#C7922A'],
];
const SPACE = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 };
const RADIUS = { sm: 10, md: 16, lg: 22, xl: 30, capsule: 999 };
const TYPE = [
  // [style name, size, line height, tracking, weight, sample]
  ['Display/Hero', 34, 40, -0.8, 700, 'Your city, ranked'],
  ['Display/Title', 28, 34, -0.6, 700, 'Discover'],
  ['Display/Place name', 22, 27, -0.4, 600, 'Café Integral'],
  ['Text/Heading', 17, 22, 0, 600, 'New to your network'],
  ['Text/Body', 16, 22, 0, 400, 'Ada saved this after the matcha at Kettl ran out.'],
  ['Text/Body strong', 16, 22, 0, 600, 'Ranked #2 of your cafés'],
  ['Text/Callout', 14, 19, 0, 400, '3 friends have been here'],
  ['Text/Label', 13, 17, 0, 500, 'Café · Nolita'],
  ['Text/Caption', 12, 16, 0, 400, 'Saved 2 days ago'],
  ['Text/Count', 13, 17, 0, 600, '128'],
];
// Rank numerals are the one place Mona Sans appears (docs/design-language.md §4).
// [style name, size, line height, tracking px, Mona Sans style names to try, Inter fallback]
const RANK_FAMILY = 'Mona Sans';
const RANK_TYPE = [
  ['Rank/Hero', 120, 124, -3, ['Expanded Light', 'Light Expanded', 'Light'], 'Regular'],
  ['Rank/List', 32, 38, -0.5, ['Expanded Light', 'Light Expanded', 'Light'], 'Regular'],
  ['Rank/Bead', 13, 16, 0, ['Expanded Medium', 'Medium Expanded', 'Medium'], 'Medium'],
];
const TYPE_NOTE = 'iOS renders SF Pro at the same size and weight; Inter stands in here.';
const RANK_NOTE = 'Mona Sans Wide (Display Expanded): rank numbers, titles and place names. Same family as the portfolio; the width is Filo’s voice. Proportional figures.';
const CATEGORY_NOTE = 'Map pins and category tiles only. Never text.';
const MOTION = [
  ['press', 'damping 32 · stiffness 420 · mass 0.6', 'Buttons scale to 0.97'],
  ['snappy', 'damping 32 · stiffness 300 · mass 0.8', 'Chips, toggles'],
  ['sheet', 'damping 30 · stiffness 240 · mass 0.9', 'Bottom sheets'],
  ['gentle', 'damping 30 · stiffness 160 · mass 1', 'Rank reveal'],
  ['reduced motion', '160 ms opacity fade', 'Replaces every spring'],
];

// Components left for you. Each becomes a labelled empty slot.
const YOUR_COMPONENTS = [
  ['Place card', 'Category tile, name, neighbourhood, the friend reason line with a knot'],
  ['Place row', 'Compact list version of the card, used in search results'],
  ['Glass search field', '"Describe a place or a vibe", focused and resting states'],
  ['Dock (tab bar)', 'Floating glass capsule; active tab gets the thread'],
  ['Map pins', 'Friend, yours visited (thread ring), yours saved (hollow), cluster'],
  ['Bottom sheet', 'Place detail sheet over the map, three detents'],
  ['Rank flow', 'This-or-that comparison and the reveal of the final rank'],
  ['Empty and error states', 'No friends yet, nothing saved, offline'],
];

// Draft case-study layout, matching the current mariashowalter.com (Dec 2026):
// white and near-black, Mona Sans only (light display, regular body, medium
// labels). No accent colour on the page chrome; Filo's red appears only inside
// the app screens.
const SITE = {
  ink: '#0C0C0C', ink2: '#3D3D3B', muted: '#76766F', panel: '#F8F7F5', rule: '#E6E5E1',
  sheet: '#F8F8F6', gridMinor: '#FAFAFA', gridMajor: '#F2F2F2',
  frameWidth: 1440, margin: 86, content: 1268, measure: 620,
};
// The case-study copy is the first draft in docs/case-study-draft.md. Anything
// in [confirm: …] is for Maria to check. Media keys refer to FILO_MEDIA, which
// build.mjs embeds from docs/case-study-media (spring = before, dec = now).
const CASE_STUDY = {
  eyebrow: 'Case study · Design system · 2026',
  title: ['A thread you can ', 'follow.'],
  lede: 'Filo is a map of the places your friends love, ranked by them. This is how its design system came together: a careful spring version that ended up looking like everyone else’s, and a redesign built on the idea already in the name, a red thread.',
  facts: [['Role', 'Co-founder; design and engineering'], ['Tools', 'Figma, Expo / React Native, Mapbox, Supabase, Claude'], ['Timeline', 'Fall 2025 – now'], ['Status', 'Beta in spring 2026, rebuilding for relaunch']],
  heroMedia: ['dec/rank-compare', 'dec/rank-landed', 'dec/map-thread'],
  sections: [
    // [meta, heading, paragraphs, media keys (pairs read before → after), caption]
    ['01 · Origin', 'It started with a question between friends.', [
      'In fall 2025 my co-founder and best friend, Gabriela Martinez, and I kept asking each other where we should go. We didn’t want whatever was rated highest. We wanted somewhere we would like, and the best answer usually came from a friend whose taste we already knew.',
      'We interviewed 15 students and 3 business owners. Twelve of the fifteen said their first semester was stressful, partly from not knowing where to go. Ten already used Beli, and all ten wanted it for more than restaurants. We applied to Y Combinator with the idea and nothing built. We didn’t get in, and school took over.',
      'First it was Loci, after the memory palace. Then it became Filo, which means thread, after the red thread of fate that ties together people who are meant to meet. In Filo the thread runs through places.',
    ], [], ''],
    ['02 · Versions', 'Intentional isn’t the same as distinctive.', [
      'In spring 2026 I picked Filo back up for a class, built it alone and shipped a beta. I chose everything in that version on purpose: the red, the lowercase voice, a serif with italic emphasis, small mono labels and outlined boxes. I designed it with Claude around the time Claude’s design work came out, and back then it looked new.',
      'This fall I came back to it after a break. A lot of new models had come out since, and that serif, the mono labels and the outlined boxes were all over new apps. Mine looked AI-made, even though I could explain every decision in it. My choices had been careful, but they were the same ones everyone’s tools were making. So I started again from the one thing no tool would hand anyone else: the thread in the name.',
    ], ['spring/map', 'dec/map-thread', 'spring/discover', 'dec/discover'], 'The same features in both. Spring 2026 on the left, December on the right.'],
    ['03 · The rule', 'Red means yours.', [
      'The spring version put red on the add button, the active tab, badges, “for you” tags and the progress bar. With that much red, it stopped telling you anything.',
      'Now red shows up in three places: your places, your rank and your thread. Friends are grey. Buttons, tabs and filters are ink. The rule came out of the December audit. I listed every place red appeared, and almost none of them were about the person using the app.',
    ], ['spring/feed', 'dec/map-ranked'], 'Spring’s red on everything, then red only on what you ranked.'],
    ['04 · Vocabulary', 'Three marks: bead, knot, thread.', [
      'Filo doesn’t use a stock component kit. It has three marks, all taken from the name. A bead is a place: red with a rank number if it’s yours, white with a grey ring if it’s a friend’s. A knot is a person, their initial inside one loop of thread with a short tail, so “Saved by @dee and 5 more” became three knots and +3. A thread is a relationship, like your ranked places joined in order.',
      'When a new screen needs something, I start by asking which of the three it is.',
    ], ['dec/discover'], 'Discover: places as ticket stamps, friends as knots on a thread.'],
    ['05 · The map', 'The thread, drawn on the city.', [
      'Turn on Mine and your ranked places in each category are joined in order across the map, so your favorite cafe connects to your second with a red line across Morningside Heights.',
      'The map is greyscale, parks and water included, so the thread is the only colour on it. At night Mapbox’s lighting darkened the beads almost to black, so they now ignore the scene lighting and stay red. [confirm: why the map thread belongs now]',
    ], ['dec/map-thread', 'dec/map-dark'], 'Your thread by day and by night.'],
    ['06 · The rank flow', 'Ranking by comparison, made physical.', [
      'Scores drift upward until everything good is a 9. Filo asks one question at a time, which did you like more, and each answer halves the candidates. I designed the system around the moment the new place lands: its bead slides along the string into its spot, the places below renumber, and you feel one haptic.',
      'At first the 1 had a slab foot like a typewriter’s, which came from the font’s tabular figures, so I switched to proportional ones.',
    ], ['spring/place-ranked', 'dec/rank-compare', 'dec/rank-landed'], 'Spring’s #1 label, then the comparison, then the landing.'],
    ['07 · Profile', 'Your top three comes first.', [
      'The spring profile opened with follower counts in big boxes. Now it opens with your top three in large red numerals. The counts are still there, in small grey text.',
    ], ['spring/profile', 'dec/profile'], 'Spring, then December.'],
    ['08 · What I cut', 'Ideas I liked that didn’t fit.', [
      'The serif with italic emphasis went first. I liked it, but it was the most obvious part of the AI look, and the sticker shadows and outlined boxes went with it. The six category colours competed with red, so categories are ink now. Friends used to have their own avatar colours; now they’re grey, and you learn their taste from what they rank.',
    ], ['spring/taste-twins', 'spring/feed-empty'], 'Spring screens that were cut.'],
    ['09 · Feel', 'Every gesture is something you do to a thread.', [
      'After the marks were settled, I worked on how Filo should feel to use, with one test for every idea: you should be doing something to a thread, a bead or a knot. Pull down to refresh and a red thread stretches from the top, going taut with a small tick. Save a place and its bead turns red and slides onto your string. A ranked bead lands with a glass click, higher in pitch the higher it ranks, with a different haptic for each category.',
      'Following someone ties a knot. On Discover you tear off a place’s stamp to save it, and places you’ve been get a red postmark with the date. Your braid with a friend has a twist for each place you both ranked, and the map marks where your threads meet. Your year winds onto a spool, and your top five can go on a share card or a lock-screen widget. There’s no confetti anywhere, and sound only plays when the ringer is on.',
      'Plain Mona Sans had started to feel boring, so rank numbers, titles and place names are now set in Mona Sans Wide, the expanded cut of the same family as this site.',
    ], [], ''],
    ['10 · What’s next', 'Relaunch.', [
      'Ship the relaunch, then watch which gestures people actually use. After that, a friend’s thread on the widget.',
    ], [], ''],
    ['11 · Reflection', 'What a design system taught me.', [
      '[You write: what building a system for the first time changed; what you’d tell yourself in spring; where tools like Claude help and where they flatten; thanks.]',
    ], [], ''],
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────
function rgba(str) {
  if (str[0] === '#') {
    const h = str.slice(1);
    return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a: 1 };
  }
  const p = str.match(/rgba?\(([^)]+)\)/)[1].split(',').map((n) => Number(n.trim()));
  return { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a: p.length > 3 ? p[3] : 1 };
}
function solid(hex) {
  const c = rgba(hex);
  return { type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a };
}
function bound(variable) {
  return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable);
}

function autoFrame(name, dir, gap, pad) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = dir;
  f.itemSpacing = gap;
  f.paddingTop = f.paddingBottom = f.paddingLeft = f.paddingRight = pad || 0;
  f.primaryAxisSizingMode = 'AUTO';
  f.counterAxisSizingMode = 'AUTO';
  f.fills = [];
  return f;
}

// ctx.vars holds the light set (what components use); ctx.dark the dark set.
const ctx = { vars: {}, dark: {}, text: {}, effect: {} };

async function text(content, styleName, colorVar, width, set) {
  const t = figma.createText();
  t.fontName = { family: FONT_FAMILY, style: 'Regular' };
  t.characters = content;
  if (styleName) await t.setTextStyleIdAsync(ctx.text[styleName].id);
  t.fills = [bound((set || ctx.vars)[colorVar || 'ink/primary'])];
  if (width) {
    t.resize(width, t.height);
    t.textAutoResize = 'HEIGHT';
  }
  return t;
}

async function section(page, title, note, y) {
  const s = autoFrame(title, 'VERTICAL', 32, 64);
  s.x = ctx.offsetX || 0;
  s.y = y;
  s.fills = [bound(ctx.vars['surface/card'])];
  s.cornerRadius = 24;
  const head = autoFrame('Header', 'VERTICAL', 8);
  head.appendChild(await text(title, 'Display/Title'));
  if (note) head.appendChild(await text(note, 'Text/Callout', 'ink/secondary', 720));
  s.appendChild(head);
  page.appendChild(s);
  return s;
}

async function todo(label, detail, w, h) {
  const f = figma.createFrame();
  f.name = 'TODO — ' + label;
  f.resize(w, h);
  f.cornerRadius = 16;
  f.fills = [];
  f.strokes = [bound(ctx.vars['thread/thread'])];
  f.dashPattern = [6, 6];
  f.strokeWeight = 1.5;
  f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'FIXED';
  f.counterAxisSizingMode = 'FIXED';
  f.itemSpacing = 6;
  f.paddingTop = f.paddingLeft = f.paddingRight = f.paddingBottom = 20;
  f.appendChild(await text(label, 'Text/Heading', 'thread/thread'));
  f.appendChild(await text(detail, 'Text/Callout', 'ink/secondary', w - 40));
  f.appendChild(await text('You design this one.', 'Text/Caption', 'ink/tertiary'));
  return f;
}

// ─── Variables and styles ─────────────────────────────────────────────
// Remove anything a previous (possibly half-finished) run of this plugin made.
// Figma's free Starter plan allows 3 pages: the first page (cover + foundations) and these two.
const PAGE_NAMES = ['Components', 'Case study \u2014 web'];
const ANY_PAGE_WE_MADE = ['Foundations', 'Components', 'Patterns \u2014 Red thread', 'Case study \u2014 web', 'Scratch'];
async function cleanPreviousRun() {
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
    if (c.name.startsWith('Filo /')) c.remove();
  }
  const ours = new Set(TYPE.concat(RANK_TYPE).map((t) => t[0]));
  for (const st of await figma.getLocalTextStylesAsync()) if (ours.has(st.name)) st.remove();
  for (const st of await figma.getLocalEffectStylesAsync()) if (st.name.startsWith('Elevation/')) st.remove();
  for (const p of figma.root.children.slice()) {
    if (p !== figma.root.children[0] && ANY_PAGE_WE_MADE.includes(p.name)) {
      if (figma.currentPage === p) await figma.setCurrentPageAsync(figma.root.children[0]);
      p.remove();
    }
  }
  const first = figma.root.children[0];
  if (first.name === 'Cover' || first.name === 'Foundations') for (const n of first.children.slice()) n.remove();
}

// Figma's free plan allows one mode per collection, so light and dark are
// two named sets (light/..., dark/...) instead of two modes.
async function buildVariables() {
  const color = figma.variables.createVariableCollection('Filo / Color');
  const mode = color.modes[0].modeId;
  color.renameMode(mode, 'Value');
  for (const [name, l, d, why] of COLORS) {
    const lv = figma.variables.createVariable('light/' + name, color, 'COLOR');
    lv.setValueForMode(mode, rgba(l));
    lv.description = why;
    ctx.vars[name] = lv;
    const dv = figma.variables.createVariable('dark/' + name, color, 'COLOR');
    dv.setValueForMode(mode, rgba(d));
    dv.description = why;
    ctx.dark[name] = dv;
  }
  for (const [name, hex] of CATEGORY) {
    const v = figma.variables.createVariable(name, color, 'COLOR');
    v.setValueForMode(mode, rgba(hex));
    v.description = CATEGORY_NOTE;
    ctx.vars[name] = v;
    ctx.dark[name] = v;
  }
  const size = figma.variables.createVariableCollection('Filo / Size');
  const m = size.modes[0].modeId;
  size.renameMode(m, 'Value');
  for (const [k, n] of Object.entries(SPACE)) {
    const v = figma.variables.createVariable('space/' + k, size, 'FLOAT');
    v.setValueForMode(m, n);
    v.scopes = ['GAP', 'WIDTH_HEIGHT'];
    ctx.vars['space/' + k] = v;
  }
  for (const [k, n] of Object.entries(RADIUS)) {
    const v = figma.variables.createVariable('radius/' + k, size, 'FLOAT');
    v.setValueForMode(m, n);
    v.scopes = ['CORNER_RADIUS'];
    ctx.vars['radius/' + k] = v;
  }
  const hit = figma.variables.createVariable('hit/minimum', size, 'FLOAT');
  hit.setValueForMode(m, 44);
  hit.description = 'Smallest tappable size (Apple HIG)';
}

async function buildStyles() {
  for (const [name, size, lh, track, weight] of TYPE) {
    const s = figma.createTextStyle();
    s.name = name;
    s.fontName = { family: FONT_FAMILY, style: W[weight] };
    s.fontSize = size;
    s.lineHeight = { value: lh, unit: 'PIXELS' };
    s.letterSpacing = { value: track, unit: 'PIXELS' };
    s.description = TYPE_NOTE;
    ctx.text[name] = s;
  }
  const float = figma.createEffectStyle();
  float.name = 'Elevation/Float';
  float.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.12 }, offset: { x: 0, y: 6 }, radius: 18, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const card = figma.createEffectStyle();
  card.name = 'Elevation/Card';
  card.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.06 }, offset: { x: 0, y: 2 }, radius: 8, spread: 0, visible: true, blendMode: 'NORMAL' }];
  ctx.effect = { float, card };
}

// ─── Pages ────────────────────────────────────────────────────────────
async function buildCover(page) {
  const f = figma.createFrame();
  f.name = 'Cover';
  f.resize(1600, 960);
  f.fills = [bound(ctx.vars['surface/background'])];
  page.appendChild(f);
  const thread = figma.createRectangle();
  thread.name = 'Thread';
  thread.resize(4, 960);
  thread.x = 160;
  thread.fills = [bound(ctx.vars['thread/thread'])];
  f.appendChild(thread);
  const col = autoFrame('Title block', 'VERTICAL', 16);
  col.x = 200;
  col.y = 360;
  col.appendChild(await text('Filo', 'Display/Hero'));
  col.appendChild(await text('Design system · city glass and the red thread', 'Display/Place name', 'ink/secondary'));
  col.appendChild(await text('v2.0 · December 2026', 'Text/Label', 'ink/tertiary'));
  col.appendChild(await text('[You: one sentence on what this system is for]', 'Text/Body', 'thread/thread'));
  f.appendChild(col);
}

async function swatches(isDark) {
  const set = isDark ? ctx.dark : ctx.vars;
  const label = isDark ? 'Dark' : 'Light';
  const board = autoFrame('Color \u2014 ' + label, 'VERTICAL', 20, 32);
  board.fills = [bound(set['surface/background'])];
  board.cornerRadius = 20;
  board.appendChild(await text(label, 'Text/Heading', 'ink/primary', null, set));
  const grid = autoFrame('Swatches', 'HORIZONTAL', 16);
  grid.layoutWrap = 'WRAP';
  grid.counterAxisSpacing = 20;
  grid.primaryAxisSizingMode = 'FIXED';
  grid.resize(760, 100);
  grid.counterAxisSizingMode = 'AUTO';
  for (const [name, l, d] of COLORS) {
    const cell = autoFrame(name, 'VERTICAL', 6);
    const chip = figma.createRectangle();
    chip.resize(136, 72);
    chip.cornerRadius = 12;
    chip.fills = [bound(set[name])];
    chip.strokes = [bound(set['line/hairline'])];
    cell.appendChild(chip);
    cell.appendChild(await text(name, 'Text/Label', 'ink/primary', null, set));
    cell.appendChild(await text(isDark ? d : l, 'Text/Caption', 'ink/tertiary', null, set));
    grid.appendChild(cell);
  }
  board.appendChild(grid);
  return board;
}

async function buildFoundations(page) {
  let y = 0;
  const color = await section(page, 'Color', 'Variables live in the "Filo / Color" collection as light/ and dark/ sets with the same names. (Real Light/Dark modes need a paid Figma plan.)', y);
  const modes = autoFrame('Modes', 'HORIZONTAL', 24);
  modes.appendChild(await swatches(false));
  modes.appendChild(await swatches(true));
  color.appendChild(modes);
  const cats = autoFrame('Category tints', 'HORIZONTAL', 16);
  for (const [name] of CATEGORY) {
    const cell = autoFrame(name, 'VERTICAL', 6);
    const dot = figma.createEllipse();
    dot.resize(48, 48);
    dot.fills = [bound(ctx.vars[name])];
    cell.appendChild(dot);
    cell.appendChild(await text(name.replace('category/', ''), 'Text/Label'));
    cats.appendChild(cell);
  }
  color.appendChild(await text('Category tints: map pins and tiles only, never text', 'Text/Heading'));
  color.appendChild(cats);
  y += color.height + 80;

  const type = await section(page, 'Type', 'One family. Hierarchy comes from size and weight, not from mixing fonts.', y);
  for (const [name, size, lh, track, weight, sample] of TYPE) {
    const row = autoFrame(name, 'HORIZONTAL', 40);
    row.counterAxisAlignItems = 'CENTER';
    row.appendChild(await text(name + '\n' + size + '/' + lh + ' · ' + W[weight] + (track ? ' · ' + track : ''), 'Text/Caption', 'ink/tertiary', 200));
    row.appendChild(await text(sample, name));
    type.appendChild(row);
  }
  y += type.height + 80;

  const space = await section(page, 'Space and shape', 'Spacing steps and continuous-corner radii, all bound to "Filo / Size" variables.', y);
  const bars = autoFrame('Spacing', 'HORIZONTAL', 24);
  bars.counterAxisAlignItems = 'MAX';
  for (const k of Object.keys(SPACE)) {
    const cell = autoFrame('space/' + k, 'VERTICAL', 8);
    cell.counterAxisAlignItems = 'CENTER';
    const r = figma.createRectangle();
    r.resize(SPACE[k], SPACE[k]);
    r.setBoundVariable('width', ctx.vars['space/' + k]);
    r.setBoundVariable('height', ctx.vars['space/' + k]);
    r.fills = [bound(ctx.vars['thread/thread'])];
    cell.appendChild(r);
    cell.appendChild(await text(k + ' · ' + SPACE[k], 'Text/Caption', 'ink/secondary'));
    bars.appendChild(cell);
  }
  space.appendChild(bars);
  const radii = autoFrame('Radius', 'HORIZONTAL', 24);
  for (const k of Object.keys(RADIUS)) {
    const cell = autoFrame('radius/' + k, 'VERTICAL', 8);
    const r = figma.createRectangle();
    r.resize(k === 'capsule' ? 160 : 96, 64);
    for (const corner of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) {
      r.setBoundVariable(corner, ctx.vars['radius/' + k]);
    }
    r.fills = [bound(ctx.vars['surface/sunk'])];
    cell.appendChild(r);
    cell.appendChild(await text(k + ' · ' + RADIUS[k], 'Text/Caption', 'ink/secondary'));
    radii.appendChild(cell);
  }
  space.appendChild(radii);
  y += space.height + 80;

  const depth = await section(page, 'Glass, elevation, motion', 'Glass is native on iOS 26 and cannot be drawn faithfully here. The cards show the fallback elevation; motion is listed as springs.', y);
  const cards = autoFrame('Elevation', 'HORIZONTAL', 32, 24);
  cards.fills = [bound(ctx.vars['surface/background'])];
  for (const [label, style] of [['Card', ctx.effect.card], ['Float', ctx.effect.float]]) {
    const c = autoFrame('Elevation/' + label, 'VERTICAL', 4, 24);
    c.resize(200, 120);
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.cornerRadius = 16;
    c.fills = [bound(ctx.vars['surface/card'])];
    await c.setEffectStyleIdAsync(style.id);
    c.appendChild(await text(label, 'Text/Heading'));
    cards.appendChild(c);
  }
  depth.appendChild(cards);
  for (const [name, spec, use] of MOTION) {
    const row = autoFrame('Motion/' + name, 'HORIZONTAL', 24);
    row.appendChild(await text(name, 'Text/Body strong', 'ink/primary', 160));
    row.appendChild(await text(spec, 'Text/Callout', 'ink/secondary', 320));
    row.appendChild(await text(use, 'Text/Callout', 'ink/tertiary', 240));
    depth.appendChild(row);
  }
  depth.appendChild(await text('[You: prototype the press spring on the Button component and record it for the case study]', 'Text/Callout', 'thread/thread', 720));
}

async function makeComponent(name, build) {
  const c = figma.createComponent();
  c.name = name;
  c.fills = [];
  await build(c);
  return c;
}

async function buildComponents(page) {
  const sec = await section(page, 'Components', 'Four built from the app as examples of variants, auto layout and variables. The dashed slots are yours.', 0);

  // Button
  const kinds = [
    ['Primary', 'thread/thread', 'thread/on-thread'],
    ['Quiet', 'surface/sunk', 'ink/primary'],
    ['Danger', null, 'status/danger'],
  ];
  const buttons = [];
  for (const [kind, bg, fg] of kinds) {
    buttons.push(await makeComponent('Kind=' + kind, async (c) => {
      c.layoutMode = 'HORIZONTAL';
      c.primaryAxisSizingMode = 'AUTO';
      c.counterAxisSizingMode = 'AUTO';
      c.primaryAxisAlignItems = 'CENTER';
      c.counterAxisAlignItems = 'CENTER';
      c.paddingLeft = c.paddingRight = 20;
      c.paddingTop = c.paddingBottom = 12;
      c.minHeight = 44;
      c.setBoundVariable('topLeftRadius', ctx.vars['radius/capsule']);
      c.setBoundVariable('topRightRadius', ctx.vars['radius/capsule']);
      c.setBoundVariable('bottomLeftRadius', ctx.vars['radius/capsule']);
      c.setBoundVariable('bottomRightRadius', ctx.vars['radius/capsule']);
      c.fills = bg ? [bound(ctx.vars[bg])] : [];
      const label = await text(kind === 'Danger' ? 'Remove' : kind === 'Quiet' ? 'Not now' : 'Save place', 'Text/Body strong', fg);
      label.name = 'Label';
      c.appendChild(label);
    }));
  }
  const buttonSet = figma.combineAsVariants(buttons, sec);
  buttonSet.name = 'Button';
  buttonSet.layoutMode = 'HORIZONTAL';
  buttonSet.itemSpacing = 16;
  buttonSet.paddingTop = buttonSet.paddingBottom = buttonSet.paddingLeft = buttonSet.paddingRight = 16;
  buttonSet.primaryAxisSizingMode = 'AUTO';
  buttonSet.counterAxisSizingMode = 'AUTO';
  buttonSet.description = 'One Primary per screen. Primary is the only button that wears the thread.';

  // Chip
  const chips = [];
  for (const state of ['Default', 'Selected']) {
    chips.push(await makeComponent('State=' + state, async (c) => {
      c.layoutMode = 'HORIZONTAL';
      c.primaryAxisSizingMode = 'AUTO';
      c.counterAxisSizingMode = 'AUTO';
      c.paddingLeft = c.paddingRight = 14;
      c.paddingTop = c.paddingBottom = 8;
      c.cornerRadius = 999;
      c.fills = [bound(ctx.vars[state === 'Selected' ? 'thread/soft' : 'glass/tint'])];
      c.strokes = [bound(ctx.vars[state === 'Selected' ? 'thread/thread' : 'line/hairline'])];
      c.strokeWeight = 1;
      const label = await text('Cafés', 'Text/Label', state === 'Selected' ? 'thread/thread' : 'ink/primary');
      label.name = 'Label';
      c.appendChild(label);
    }));
  }
  const chipSet = figma.combineAsVariants(chips, sec);
  chipSet.name = 'Chip';
  chipSet.layoutMode = 'HORIZONTAL';
  chipSet.itemSpacing = 12;
  chipSet.paddingTop = chipSet.paddingBottom = chipSet.paddingLeft = chipSet.paddingRight = 16;
  chipSet.primaryAxisSizingMode = 'AUTO';
  chipSet.counterAxisSizingMode = 'AUTO';

  // Bead
  const beads = [];
  for (const strong of [true, false]) {
    beads.push(await makeComponent('Strong=' + strong, async (c) => {
      c.resize(28, 28);
      c.layoutMode = 'HORIZONTAL';
      c.primaryAxisSizingMode = 'FIXED';
      c.counterAxisSizingMode = 'FIXED';
      c.primaryAxisAlignItems = 'CENTER';
      c.counterAxisAlignItems = 'CENTER';
      c.cornerRadius = 14;
      c.fills = [bound(ctx.vars[strong ? 'thread/thread' : 'surface/card'])];
      c.strokes = [bound(ctx.vars['thread/thread'])];
      c.strokeWeight = strong ? 0 : 2;
      const n = await text('1', 'Text/Count', strong ? 'thread/on-thread' : 'thread/thread');
      n.name = 'Rank';
      c.appendChild(n);
    }));
  }
  const beadSet = figma.combineAsVariants(beads, sec);
  beadSet.name = 'Bead';
  beadSet.layoutMode = 'HORIZONTAL';
  beadSet.itemSpacing = 16;
  beadSet.paddingTop = beadSet.paddingBottom = beadSet.paddingLeft = beadSet.paddingRight = 16;
  beadSet.primaryAxisSizingMode = 'AUTO';
  beadSet.counterAxisSizingMode = 'AUTO';
  beadSet.description = 'A rank on the thread. Strong for your top three.';

  // Avatar knot
  const knot = await makeComponent('Avatar knot', async (c) => {
    c.resize(36, 36);
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.primaryAxisAlignItems = 'CENTER';
    c.counterAxisAlignItems = 'CENTER';
    c.cornerRadius = 18;
    c.fills = [bound(ctx.vars['surface/sunk'])];
    c.strokes = [bound(ctx.vars['thread/thread'])];
    c.strokeWeight = 2;
    const i = await text('AL', 'Text/Label');
    i.name = 'Initials';
    c.appendChild(i);
  });
  knot.description = 'A friend tied to a place.';
  sec.appendChild(knot);

  sec.appendChild(await text('Your components', 'Display/Place name'));
  const grid = autoFrame('Your components', 'HORIZONTAL', 24);
  grid.layoutWrap = 'WRAP';
  grid.counterAxisSpacing = 24;
  grid.primaryAxisSizingMode = 'FIXED';
  grid.resize(1272, 100);
  grid.counterAxisSizingMode = 'AUTO';
  for (const [label, detail] of YOUR_COMPONENTS) grid.appendChild(await todo(label, detail, 300, 200));
  sec.appendChild(grid);
}

async function buildThreadPage(page) {
  const sec = await section(page, 'The red thread', 'Red means yours: your saves, your ranks, the one action on a screen. Friends, filters and navigation stay in ink.', 0);
  const rows = autoFrame('Example: ranked list', 'VERTICAL', 0, 24);
  rows.fills = [bound(ctx.vars['surface/background'])];
  rows.cornerRadius = 16;
  const names = ['Café Integral', 'Kettl', 'Sey Coffee'];
  for (let i = 0; i < names.length; i++) {
    const row = autoFrame('Row ' + (i + 1), 'HORIZONTAL', 16);
    row.counterAxisAlignItems = 'CENTER';
    row.paddingTop = row.paddingBottom = 12;
    const rail = figma.createFrame();
    rail.name = 'Rail';
    rail.resize(32, 52);
    rail.fills = [];
    const line = figma.createRectangle();
    line.resize(2, 52);
    line.x = 15;
    line.fills = [bound(ctx.vars['thread/thread'])];
    rail.appendChild(line);
    const bead = await text(String(i + 1), 'Text/Count', 'thread/on-thread');
    const beadFrame = autoFrame('Bead', 'HORIZONTAL', 0);
    beadFrame.resize(28, 28);
    beadFrame.primaryAxisSizingMode = 'FIXED';
    beadFrame.counterAxisSizingMode = 'FIXED';
    beadFrame.primaryAxisAlignItems = 'CENTER';
    beadFrame.counterAxisAlignItems = 'CENTER';
    beadFrame.cornerRadius = 14;
    beadFrame.fills = [bound(ctx.vars['thread/thread'])];
    beadFrame.appendChild(bead);
    beadFrame.x = 2;
    beadFrame.y = 12;
    rail.appendChild(beadFrame);
    row.appendChild(rail);
    row.appendChild(await text(names[i], 'Display/Place name'));
    rows.appendChild(row);
  }
  sec.appendChild(rows);
  sec.appendChild(await text('[You: rebuild these rows with the Bead component, then add the do / don’t pairs: red on a friend’s pin (don’t), red on a filter (don’t), red on your rank (do)]', 'Text/Callout', 'thread/thread', 720));
}

// Site fonts are Google fonts Figma ships; fall back to Inter if missing.
async function siteFont(family, style, fallback) {
  try {
    await figma.loadFontAsync({ family, style });
    return { family, style };
  } catch (e) {
    return { family: FONT_FAMILY, style: fallback };
  }
}

async function siteText(content, font, size, lh, hex, width, tracking) {
  const t = figma.createText();
  t.fontName = font;
  t.characters = content;
  t.fontSize = size;
  t.lineHeight = { value: lh, unit: 'PERCENT' };
  if (tracking) t.letterSpacing = { value: tracking, unit: 'PERCENT' };
  t.fills = [solid(hex)];
  if (width) {
    t.resize(width, t.height);
    t.textAutoResize = 'HEIGHT';
  }
  return t;
}

// Mirrors mariashowalter.com as measured Dec 13 2026: white page with a faint
// 24/120px grid, masthead (name · numbered nav · Dark), 6% side margins (86px at
// 1440), light 97px display, then "sheets" on #F8F8F6 with a chapter row
// (50px heading left, 11px meta right), and a quiet footer.
function hairline(name, w, h, hex) {
  const r = figma.createRectangle();
  r.name = name;
  r.resize(w, h);
  r.fills = [solid(hex)];
  return r;
}

function siteGrid(w, h) {
  const g = figma.createFrame();
  g.name = 'page grid (24 / 120)';
  g.resize(w, h);
  g.fills = [];
  g.clipsContent = true;
  g.locked = true;
  for (let x = 0; x <= w; x += 24) {
    const l = hairline('v', 1, h, x % 120 === 0 ? SITE.gridMajor : SITE.gridMinor);
    l.x = x;
    g.appendChild(l);
  }
  for (let y = 0; y <= h; y += 24) {
    const l = hairline('h', w, 1, y % 120 === 0 ? SITE.gridMajor : SITE.gridMinor);
    l.y = y;
    g.appendChild(l);
  }
  return g;
}

function fixedRow(name, width, gap) {
  const r = autoFrame(name, 'HORIZONTAL', gap);
  r.primaryAxisSizingMode = 'FIXED';
  r.resize(width, 10);
  r.counterAxisSizingMode = 'AUTO';
  return r;
}

function fixedColumn(name, width, gap) {
  const c = autoFrame(name, 'VERTICAL', gap);
  c.counterAxisSizingMode = 'FIXED';
  c.resize(width, 10);
  c.primaryAxisSizingMode = 'AUTO';
  return c;
}

async function buildMasthead(fonts) {
  const m = fixedRow('masthead', SITE.frameWidth, 0);
  m.primaryAxisAlignItems = 'SPACE_BETWEEN';
  m.counterAxisAlignItems = 'CENTER';
  m.paddingLeft = m.paddingRight = SITE.margin;
  m.paddingTop = m.paddingBottom = 22;
  m.fills = [];
  m.appendChild(await siteText('Maria Showalter', fonts.semibold, 14.5, 100, SITE.ink));
  const nav = autoFrame('topnav', 'HORIZONTAL', 33);
  for (const item of ['Work', 'Playground', 'Making', 'About']) {
    nav.appendChild(await siteText(item, fonts.label, 14.5, 100, SITE.ink2));
  }
  m.appendChild(nav);
  m.appendChild(await siteText('◐  Dark', fonts.label, 15, 100, SITE.ink));
  return m;
}

async function buildCaseHero(cs, fonts) {
  const hero = fixedColumn('cs-hero', SITE.frameWidth, 56);
  hero.paddingLeft = hero.paddingRight = SITE.margin;
  hero.paddingTop = 70;
  hero.paddingBottom = 120;
  hero.fills = [];

  const top = fixedRow('intro', SITE.content, 40);
  top.primaryAxisAlignItems = 'SPACE_BETWEEN';
  top.counterAxisAlignItems = 'MAX';
  const left = autoFrame('title', 'VERTICAL', 24);
  left.appendChild(await siteText(cs.eyebrow, fonts.label, 12, 140, SITE.muted));
  left.appendChild(await siteText(cs.title.join(''), fonts.display, 97, 94, SITE.ink, 780, -1));
  top.appendChild(left);
  const right = autoFrame('lede', 'VERTICAL', 16);
  right.appendChild(await siteText(cs.lede, fonts.body, 16.5, 150, SITE.ink, 365));
  right.appendChild(await siteText('Read the case study ↓', fonts.label, 14.5, 140, SITE.ink));
  top.appendChild(right);
  hero.appendChild(top);

  const facts = fixedRow('facts', SITE.content, 0);
  facts.primaryAxisAlignItems = 'SPACE_BETWEEN';
  facts.paddingTop = 20;
  facts.strokes = [solid(SITE.rule)];
  facts.strokeTopWeight = 1;
  facts.strokeBottomWeight = facts.strokeLeftWeight = facts.strokeRightWeight = 0;
  for (const [k, v] of cs.facts) {
    const cell = autoFrame(k, 'VERTICAL', 6);
    cell.appendChild(await siteText(k, fonts.label, 11, 140, SITE.muted));
    cell.appendChild(await siteText(v, fonts.body, 14.5, 150, SITE.ink, 260));
    facts.appendChild(cell);
  }
  hero.appendChild(facts);

  // Stills until the hero film is recorded.
  hero.appendChild(await mediaRow(cs.heroMedia, 'The rank flow: which did you like more, then the bead lands. Hero film to come.', fonts));
  return hero;
}

// Screenshots embedded by build.mjs (FILO_MEDIA: key → base64 JPEG). Missing
// keys fall back to an empty labelled slot so code.js still runs on its own.
const MEDIA = typeof FILO_MEDIA !== 'undefined' ? FILO_MEDIA : {};
const PHONE_W = 300;
const SHOT_GAP = 32;
const SHOT_PAD = 48;

function phoneShot(key, width) {
  const frame = figma.createFrame();
  frame.name = key;
  frame.cornerRadius = 28;
  frame.clipsContent = true;
  frame.strokes = [solid(SITE.rule)];
  frame.strokeWeight = 1;
  frame.resize(width, Math.round(width * 1568 / 721));
  const b64 = MEDIA[key];
  if (b64) {
    const img = figma.createImage(figma.base64Decode(b64));
    frame.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' }];
  } else {
    frame.fills = [solid(SITE.panel)];
  }
  return frame;
}

async function mediaRow(keys, caption, fonts) {
  const col = autoFrame('media', 'VERTICAL', 20);
  const row = fixedRow('shots', SITE.content, SHOT_GAP);
  row.primaryAxisAlignItems = 'CENTER';
  row.paddingTop = row.paddingBottom = 56;
  row.fills = [solid('#FFFFFF')];
  row.strokes = [solid(SITE.rule)];
  row.strokeWeight = 1;
  row.paddingLeft = row.paddingRight = SHOT_PAD;
  const fit = Math.floor((SITE.content - 2 * SHOT_PAD - SHOT_GAP * (keys.length - 1)) / keys.length);
  for (const k of keys) row.appendChild(phoneShot(k, Math.min(PHONE_W, fit)));
  col.appendChild(row);
  if (caption) col.appendChild(await siteText(caption, fonts.body, 13, 150, SITE.muted, SITE.measure));
  return col;
}

async function buildSheet(sectionSpec, fonts) {
  const [meta, heading, paragraphs, media, caption] = sectionSpec;
  const sheet = fixedColumn(meta, SITE.frameWidth, 48);
  sheet.paddingLeft = sheet.paddingRight = SITE.margin;
  sheet.paddingTop = 136;
  sheet.paddingBottom = 140;
  sheet.fills = [solid(SITE.sheet)];

  const chapter = fixedRow('chapter', SITE.content, 40);
  chapter.primaryAxisAlignItems = 'SPACE_BETWEEN';
  chapter.counterAxisAlignItems = 'CENTER';
  chapter.appendChild(await siteText(heading, fonts.display, 50, 104, SITE.ink, 900, -1));
  chapter.appendChild(await siteText(meta, fonts.label, 11, 100, SITE.ink2));
  sheet.appendChild(chapter);

  const prose = autoFrame('prose', 'VERTICAL', 20);
  for (const para of paragraphs) prose.appendChild(await siteText(para, fonts.body, 16.5, 150, SITE.ink2, SITE.measure));
  sheet.appendChild(prose);
  if (media.length) sheet.appendChild(await mediaRow(media, caption, fonts));
  return sheet;
}

async function buildFooter(fonts) {
  const foot = fixedRow('site-foot', SITE.frameWidth, 0);
  foot.primaryAxisAlignItems = 'SPACE_BETWEEN';
  foot.counterAxisAlignItems = 'CENTER';
  foot.paddingLeft = foot.paddingRight = SITE.margin;
  foot.paddingTop = foot.paddingBottom = 96;
  foot.fills = [];
  foot.appendChild(await siteText('Maria Showalter', fonts.label, 14.5, 100, SITE.ink));
  const links = autoFrame('contact', 'HORIZONTAL', 30);
  for (const l of ['GitHub', 'LinkedIn', 'X', 'YouTube', 'Email']) {
    links.appendChild(await siteText(l, fonts.label, 14.5, 100, SITE.ink2));
  }
  foot.appendChild(links);
  return foot;
}

async function buildCaseStudy(page) {
  const cs = CASE_STUDY;
  const fonts = {
    display: await siteFont('Mona Sans', 'Light', 'Light'),
    body: await siteFont('Mona Sans', 'Regular', 'Regular'),
    label: await siteFont('Mona Sans', 'Medium', 'Medium'),
    semibold: await siteFont('Mona Sans', 'SemiBold', 'Semi Bold'),
  };

  const f = fixedColumn('Case study — desktop draft (/work/filo-design-system/)', SITE.frameWidth, 0);
  f.fills = [solid('#FFFFFF')];
  page.appendChild(f);

  f.appendChild(await buildMasthead(fonts));
  f.appendChild(await buildCaseHero(cs, fonts));
  for (const spec of cs.sections) f.appendChild(await buildSheet(spec, fonts));
  f.appendChild(await buildFooter(fonts));

  // The site's faint grid sits behind the masthead and hero only (the sheets cover it).
  const heroHeight = f.children[0].height + f.children[1].height;
  const grid = siteGrid(SITE.frameWidth, Math.ceil(heroHeight));
  f.insertChild(0, grid);
  grid.layoutPositioning = 'ABSOLUTE';
  grid.x = 0;
  grid.y = 0;
}

// ─── Upsert (safe commands): find by name, create if missing, update values ──
async function upsertColorVariables() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  let color = cols.find((c) => c.name === 'Filo / Color');
  if (!color) {
    color = figma.variables.createVariableCollection('Filo / Color');
    color.renameMode(color.modes[0].modeId, 'Value');
  }
  const mode = color.modes[0].modeId;
  const all = await figma.variables.getLocalVariablesAsync('COLOR');
  const byName = new Map(all.filter((v) => v.variableCollectionId === color.id).map((v) => [v.name, v]));
  const put = (name, value, why) => {
    const v = byName.get(name) || figma.variables.createVariable(name, color, 'COLOR');
    v.setValueForMode(mode, rgba(value));
    v.description = why;
    return v;
  };
  for (const [name, l, d, why] of COLORS) {
    ctx.vars[name] = put('light/' + name, l, why);
    ctx.dark[name] = put('dark/' + name, d, why);
  }
  for (const [name, hex] of CATEGORY) {
    const v = put(name, hex, CATEGORY_NOTE);
    ctx.vars[name] = v;
    ctx.dark[name] = v;
  }
}

function applyTypeSpec(s, name, font, size, lh, track, note) {
  s.name = name;
  s.fontName = font;
  s.fontSize = size;
  s.lineHeight = { value: lh, unit: 'PIXELS' };
  s.letterSpacing = { value: track, unit: 'PIXELS' };
  s.description = note;
}

// Mona Sans ships with Figma as a Google font; its style names vary, so try each.
async function rankFont(styles, fallback) {
  for (const style of styles) {
    try {
      await figma.loadFontAsync({ family: RANK_FAMILY, style });
      return { family: RANK_FAMILY, style };
    } catch (e) {
      // Not available under this style name; try the next one, then Inter.
    }
  }
  return { family: FONT_FAMILY, style: fallback };
}

async function upsertRankStyles() {
  const byName = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const [name, size, lh, track, styles, fallback] of RANK_TYPE) {
    const font = await rankFont(styles, fallback);
    const s = byName.get(name) || figma.createTextStyle();
    applyTypeSpec(s, name, font, size, lh, track, font.family === RANK_FAMILY ? RANK_NOTE : RANK_NOTE + ' (Mona Sans missing: Inter stand-in.)');
    ctx.text[name] = s;
  }
}

async function upsertTextStyles() {
  const byName = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
  for (const [name, size, lh, track, weight] of TYPE) {
    const s = byName.get(name) || figma.createTextStyle();
    applyTypeSpec(s, name, { family: FONT_FAMILY, style: W[weight] }, size, lh, track, TYPE_NOTE);
    ctx.text[name] = s;
  }
  await upsertRankStyles();
}

// ─── Design language: thread, bead, knot (docs/design-language.md) ───────
const DL_FRAME = 'Design language — thread, bead, knot';
const DL_X = 3200;

// Exact paths from design/CategoryMark.tsx (CATEGORY_PATHS).
const CATEGORY_PATHS = {
  cafe: 'M5 10h11v3.5a5.5 5.5 0 0 1-5.5 5.5v0A5.5 5.5 0 0 1 5 13.5V10Z M16 11.5h1.25a2.25 2.25 0 0 1 0 4.5H16 M8.5 7.5c0-1.4 1.4-1.6 1.4-3 M12 7.5c0-1.4 1.4-1.6 1.4-3',
  food: 'M7 3.5v5.5a2 2 0 0 0 2 2v9.5 M11 3.5v5.5a2 2 0 0 1-2 2 M9 3.5v4 M16.5 20.5v-17c1.9.9 3 3.6 3 7.5h-3',
  bar: 'M4.5 6h15c0 4.1-3.4 7.5-7.5 7.5S4.5 10.1 4.5 6Z M12 13.5v6 M8.5 20h7',
  beauty: 'M8.4 8.2 19.5 17 M8.4 15.8 19.5 7 M6 10a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z M6 19a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z',
  experience: 'M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4V7Z M14.5 7.5v1.5 M14.5 11.25v1.5 M14.5 15v1.5',
  retail: 'M5.5 8.5h13l-1.1 11.5H6.6L5.5 8.5Z M9 8.5V7a3 3 0 0 1 6 0v1.5',
};
// [key, chip label, rank noun plural, singular] from lib/categories.ts
const CATEGORY_NOUNS = [
  ['cafe', 'Cafes', 'cafes', 'cafe'],
  ['food', 'Food', 'food spots', 'food spot'],
  ['bar', 'Bars', 'bars', 'bar'],
  ['beauty', 'Beauty', 'beauty spots', 'beauty spot'],
  ['experience', 'Experiences', 'experiences', 'experience'],
  ['retail', 'Shops', 'shops', 'shop'],
];
const LOOSE_SVG = '<svg width="120" height="36" viewBox="0 0 120 36" fill="none">'
  + '<path d="M4 26 C 30 26, 36 8, 62 12 S 96 30, 104 20" stroke="#D8423A" stroke-width="2" stroke-linecap="round"/>'
  + '<path d="M104 20 l8 -5 M104 20 l9 0 M104 20 l7 5" stroke="#D8423A" stroke-width="1.25" stroke-linecap="round"/>'
  + '<circle cx="4" cy="26" r="4" fill="#D8423A"/></svg>';

const BEAD_SIZES = [12, 20, 28, 44];
const KNOT_SIZES = [24, 36, 72];
const TONES = ['Mine', 'Friend'];
const PHONE = { w: 390, h: 844, radius: 44 };
const SLOT = 56; // spacing between beads on the rank string
const STRING_X = 56;
const CAFES_RANKED = ['Joe Coffee', 'Max Caffe', 'Kuro Kuma', 'Dear Mama Coffee', 'Silvana', 'Starbucks'];
const NEW_PLACE = 'Hungarian Pastry Shop';
const PROFILE_TOP = [
  ['cafe', 'Cafes', ['Hungarian Pastry Shop', 'Joe Coffee', 'Max Caffe']],
  ['bar', 'Bars', ['Arts and Crafts Beer Parlor', '1020 Bar', 'The Heights Bar & Grill']],
];
const MAP = {
  bg: '#E9E9E7', street: '#FFFFFF', park: '#DCDDD9', streetGap: 64,
  avenues: [[30, 'Riverside Dr'], [150, 'Broadway'], [262, 'Amsterdam Ave'], [338, 'Morningside Dr']],
  mine: [[262, 250], [262, 196], [150, 410], [262, 540], [150, 640]],
  friends: [[90, 300], [330, 430], [205, 492], [90, 600], [320, 660], [205, 236]],
};
const GLASS_SHADOW = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.12 }, offset: { x: 0, y: 6 }, radius: 18, spread: 0, visible: true, blendMode: 'NORMAL' }];

// Pill specs: [fill variable, text variable, stroke variable]
const RED = ['thread/thread', 'thread/on-thread'];
const INK = ['ink/primary', 'ink/on-ink'];
const SOFT_RED = ['thread/soft', 'thread/thread', 'thread/thread'];
const QUIET = [null, 'ink/primary', 'line/hairline'];
const SUNK = ['surface/sunk', 'ink/primary'];
const GHOST = [null, 'ink/secondary'];
const RULE_SCHEMES = [
  { title: 'Before: red everywhere', tab: RED, chipOn: RED, chipOff: SOFT_RED, friend: 'Mine', primary: RED, dock: RED },
  { title: 'After: red means yours', tab: INK, chipOn: INK, chipOff: QUIET, friend: 'Friend', primary: INK, dock: INK },
];

// ── Small builders ──
function v(name) { return ctx.vars[name]; }

function row(name, gap, nodes, align) {
  const r = autoFrame(name, 'HORIZONTAL', gap);
  r.counterAxisAlignItems = align || 'CENTER';
  for (const n of nodes) r.appendChild(n);
  return r;
}

function col(name, gap, nodes) {
  const c = autoFrame(name, 'VERTICAL', gap);
  for (const n of nodes) c.appendChild(n);
  return c;
}

function place(parent, node, x, y) {
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

// Fixed-size auto-layout box: layoutMode first, then resize, then FIXED.
function fixedBox(node, dir, w, h) {
  node.layoutMode = dir;
  node.resize(w, h);
  node.primaryAxisSizingMode = 'FIXED';
  node.counterAxisSizingMode = 'FIXED';
  node.primaryAxisAlignItems = 'CENTER';
  node.counterAxisAlignItems = 'CENTER';
  return node;
}

function glass(node) {
  node.fills = [bound(v('glass/tint'))];
  node.strokes = [bound(v('glass/edge'))];
  node.strokeWeight = 1;
  node.effects = GLASS_SHADOW;
}

// Rebind every stroke and fill under an imported SVG (or instance of one) to a variable.
function recolor(root, colorVar) {
  const paint = bound(v(colorVar));
  const nodes = 'findAll' in root ? root.findAll(() => true) : [];
  for (const n of [root].concat(nodes)) {
    if (n.type === 'FRAME' || n.type === 'COMPONENT') { n.fills = []; continue; }
    if ('strokes' in n && n.strokes.length) n.strokes = [paint];
    if ('fills' in n && n.fills !== figma.mixed && n.fills.length) n.fills = [paint];
  }
}

function markSvg(key, stroke) {
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="' + CATEGORY_PATHS[key]
    + '" stroke="#17181A" stroke-width="' + stroke + '" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

// A loose (non-component) mark, scaled like CategoryMark.tsx (2.1 stroke at 14px and under).
function markNode(key, colorVar, px) {
  const f = figma.createNodeFromSvg(markSvg(key, px <= 14 ? 2.1 : 1.75));
  f.name = 'Mark/' + key;
  f.clipsContent = false;
  recolor(f, colorVar);
  if (px !== 24) f.rescale(px / 24);
  return f;
}

function markInstance(key, colorVar) {
  const m = ctx.dl.mark[key].createInstance();
  recolor(m, colorVar);
  return m;
}

function tile(key, size, colorVar) {
  const t = fixedBox(figma.createFrame(), 'HORIZONTAL', size, size);
  t.name = 'Tile';
  t.cornerRadius = 12;
  t.fills = [bound(v('surface/sunk'))];
  t.appendChild(markInstance(key, colorVar));
  return t;
}

async function pill(content, spec, big) {
  const [fillVar, textVar, strokeVar] = spec;
  const p = autoFrame(content, 'HORIZONTAL', 6);
  p.paddingLeft = p.paddingRight = big ? 20 : 14;
  p.paddingTop = p.paddingBottom = big ? 12 : 8;
  p.counterAxisAlignItems = 'CENTER';
  p.cornerRadius = 999;
  p.fills = fillVar ? [bound(v(fillVar))] : [];
  if (strokeVar) {
    p.strokes = [bound(v(strokeVar))];
    p.strokeWeight = 1;
  }
  p.appendChild(await text(content, big ? 'Text/Body strong' : 'Text/Label', textVar));
  return p;
}

function inst(comp, chars) {
  const i = comp.createInstance();
  if (chars != null) {
    const t = i.findOne((n) => n.type === 'TEXT');
    if (t) t.characters = String(chars);
  }
  return i;
}
function bead(tone, size, content, chars) { return inst(ctx.dl.bead[tone + '/' + size + '/' + content], chars); }
function knot(tone, size, initial) { return inst(ctx.dl.knot[tone + '/' + size], initial); }

async function captioned(caption, node) {
  return col(caption, 12, [await text(caption, 'Text/Heading'), node]);
}

function variantSet(components, parent, name, description, wrapWidth) {
  const set = figma.combineAsVariants(components, parent);
  set.name = name;
  set.description = description;
  set.layoutMode = 'HORIZONTAL';
  set.itemSpacing = 16;
  set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 16;
  set.counterAxisAlignItems = 'CENTER';
  if (wrapWidth) {
    set.layoutWrap = 'WRAP';
    set.counterAxisSpacing = 16;
    set.resize(wrapWidth, 100);
    set.primaryAxisSizingMode = 'FIXED';
    set.counterAxisSizingMode = 'AUTO';
  } else {
    set.primaryAxisSizingMode = 'AUTO';
    set.counterAxisSizingMode = 'AUTO';
  }
  return set;
}

// Path data is drawn relative to its own top-left, then placed at (minX, minY) in parent.
function polylineVector(parent, name, pts, colorVar, weight) {
  const minX = Math.min.apply(null, pts.map((p) => p[0]));
  const minY = Math.min.apply(null, pts.map((p) => p[1]));
  const data = pts.map((p, i) => (i ? 'L ' : 'M ') + (p[0] - minX).toFixed(2) + ' ' + (p[1] - minY).toFixed(2)).join(' ');
  const vec = figma.createVector();
  vec.name = name;
  vec.vectorPaths = [{ windingRule: 'NONE', data }];
  vec.fills = [];
  vec.strokes = [bound(v(colorVar))];
  vec.strokeWeight = weight || 2;
  vec.strokeCap = 'ROUND';
  vec.strokeJoin = 'ROUND';
  return place(parent, vec, minX, minY);
}

function phone(name, bgHex) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(PHONE.w, PHONE.h);
  f.cornerRadius = PHONE.radius;
  f.clipsContent = true;
  f.fills = bgHex ? [solid(bgHex)] : [bound(v('surface/background'))];
  f.strokes = [bound(v('line/hairline'))];
  return f;
}

async function dlSection(title, note) {
  const s = autoFrame(title, 'VERTICAL', 32, 64);
  s.fills = [solid('#FFFFFF')];
  s.cornerRadius = 24;
  const head = autoFrame('Header', 'VERTICAL', 8);
  head.appendChild(await text(title, 'Display/Title'));
  if (note) head.appendChild(await text(note, 'Text/Callout', 'ink/secondary', 720));
  s.appendChild(head);
  return s;
}

async function subBlock(sec, title, note) {
  const b = autoFrame(title, 'VERTICAL', 12);
  b.appendChild(await text(title, 'Display/Place name'));
  if (note) b.appendChild(await text(note, 'Text/Callout', 'ink/secondary', 640));
  sec.appendChild(b);
  return b;
}

// ── c. Category marks ──
async function buildCategoryMarks(sec) {
  const r = row('Category marks', 40, [], 'MIN');
  sec.appendChild(r);
  for (const [key, chip, noun] of CATEGORY_NOUNS) {
    const f = figma.createNodeFromSvg(markSvg(key, 1.75));
    recolor(f, 'ink/primary');
    const comp = figma.createComponentFromNode(f);
    comp.name = 'Category mark/' + chip;
    comp.description = '24 grid, 1.75 stroke, round caps and joins. Path from design/CategoryMark.tsx.';
    comp.clipsContent = false;
    ctx.dl.mark[key] = comp;
    const holder = fixedBox(figma.createFrame(), 'HORIZONTAL', 72, 72);
    holder.name = 'Tile';
    holder.cornerRadius = 16;
    holder.fills = [bound(v('surface/sunk'))];
    holder.appendChild(comp);
    const cell = col(chip, 8, [holder, await text(chip, 'Text/Label'), await text('Your #2 of 5 ' + noun, 'Text/Caption', 'ink/secondary')]);
    r.appendChild(cell);
  }
}

// ── b. Vocabulary ──
async function beadComponent(tone, size, content) {
  return makeComponent('Tone=' + tone + ', Size=' + size + ', Content=' + content, async (c) => {
    fixedBox(c, 'HORIZONTAL', size, size);
    c.cornerRadius = size / 2;
    const mine = tone === 'Mine';
    c.fills = [bound(v(mine ? 'thread/thread' : 'surface/card'))];
    c.strokes = [bound(v(mine ? 'thread/thread' : 'thread/friend'))];
    c.strokeWeight = size <= 12 ? 1.5 : 2;
    if (size <= 12) return; // the map dot carries no content
    const fg = mine ? 'thread/on-thread' : 'ink/primary';
    if (content === 'Mark') {
      c.appendChild(markNode('cafe', fg, Math.round(size * 0.55)));
      return;
    }
    const n = await text('3', 'Rank/Bead', fg);
    n.name = 'Rank';
    if (size < 26) { n.fontSize = 11; n.lineHeight = { value: 13, unit: 'PIXELS' }; }
    if (size >= 44) { n.fontSize = 18; n.lineHeight = { value: 22, unit: 'PIXELS' }; }
    c.appendChild(n);
  });
}

async function buildBeads(sec) {
  const block = await subBlock(sec, 'Bead — a place', 'Yours: filled red, white Mona Sans numeral or category mark. A friend’s: white, grey ring. 12 map dot · 20 rows · 28 lists · 44 hero.');
  const comps = [];
  for (const tone of TONES) {
    for (const content of ['Number', 'Mark']) {
      for (const size of BEAD_SIZES) {
        const c = await beadComponent(tone, size, content);
        ctx.dl.bead[tone + '/' + size + '/' + content] = c;
        comps.push(c);
      }
    }
  }
  variantSet(comps, block, 'Thread/Bead', 'A place. Red only when it is yours.', 420);
}

async function knotComponent(tone, size) {
  return makeComponent('Tone=' + tone + ', Size=' + size, async (c) => {
    fixedBox(c, 'HORIZONTAL', size, size);
    c.cornerRadius = size / 2;
    const mine = tone === 'Mine';
    c.fills = [bound(v('surface/card'))];
    c.strokes = [bound(v(mine ? 'thread/thread' : 'thread/friend'))];
    c.strokeWeight = size >= 72 ? 3 : 2;
    const t = await text(mine ? 'A' : 'D', 'Text/Label', mine ? 'thread/thread' : 'ink/primary');
    t.name = 'Initial';
    t.fontSize = Math.round(size * 0.4);
    t.lineHeight = { value: Math.round(size * 0.5), unit: 'PIXELS' };
    c.appendChild(t);
  });
}

async function buildKnots(sec) {
  const block = await subBlock(sec, 'Knot — a person', 'You: red ring. A friend: grey ring, initial in ink. 24 strips · 36 rows · 72 profile.');
  const comps = [];
  for (const tone of TONES) {
    for (const size of KNOT_SIZES) {
      const c = await knotComponent(tone, size);
      ctx.dl.knot[tone + '/' + size] = c;
      comps.push(c);
    }
  }
  variantSet(comps, block, 'Thread/Knot', 'A person. Red ring only for you.');
}

async function buildThreadLines(sec) {
  const block = await subBlock(sec, 'Thread — a relationship', '2pt line, round caps. Yours red, friends grey.');
  const comps = [];
  for (const tone of TONES) {
    comps.push(await makeComponent('Tone=' + tone, async (c) => {
      c.resize(120, 8);
      c.clipsContent = false;
      const l = figma.createLine();
      l.name = 'Line';
      l.resize(118, 0);
      l.x = 1;
      l.y = 4;
      l.strokeWeight = 2;
      l.strokeCap = 'ROUND';
      l.strokes = [bound(v(tone === 'Mine' ? 'thread/thread' : 'thread/friend'))];
      c.appendChild(l);
    }));
  }
  variantSet(comps, block, 'Thread/Line', 'Red is your thread; grey is a friend’s.');
}

async function knotStripComponent() {
  return makeComponent('Thread/KnotStrip', async (c) => {
    c.layoutMode = 'HORIZONTAL';
    c.itemSpacing = 8;
    c.counterAxisAlignItems = 'CENTER';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    const knots = figma.createFrame();
    knots.name = 'Knots';
    knots.fills = [];
    knots.clipsContent = false;
    const w = 12 + 3 * 24 + 2 * 4;
    knots.resize(w, 24);
    const line = figma.createRectangle();
    line.name = 'Thread';
    line.resize(w - 12, 2);
    line.cornerRadius = 1;
    line.fills = [bound(v('thread/friend'))];
    place(knots, line, 0, 11);
    ['D', 'J', 'S'].forEach((ch, i) => place(knots, knot('Friend', 24, ch), 12 + i * 28, 0));
    c.appendChild(knots);
    const cap = await text('+5 · saved this month', 'Text/Caption', 'ink/secondary');
    cap.name = 'Caption';
    c.appendChild(cap);
    c.description = 'Replaces "Saved by @dee and 5 more" and avatar stacks. Up to 3 knots and +N.';
  });
}

function wavePoints(width, height, n, phase) {
  const steps = 48;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    pts.push([(i / steps) * width, height / 2 + height * 0.36 * Math.sin((i / steps) * n * Math.PI + phase)]);
  }
  return pts;
}

async function braidComponent() {
  const W_ = 180;
  const H_ = 40;
  const n = 5;
  return makeComponent('Thread/Braid', async (c) => {
    c.resize(W_, H_);
    c.clipsContent = false;
    polylineVector(c, 'Their thread', wavePoints(W_, H_, n, Math.PI), 'thread/friend');
    polylineVector(c, 'Your thread', wavePoints(W_, H_, n, 0), 'thread/thread');
    for (let i = 0; i < n; i++) {
      const d = figma.createEllipse();
      d.name = 'Shared place';
      d.resize(5, 5);
      d.fills = [bound(v('ink/primary'))];
      place(c, d, ((i + 1) / (n + 1)) * W_ - 2.5, H_ / 2 - 2.5);
    }
    c.description = 'Taste Twins: two threads crossing. Each crossing is a place you both ranked.';
  });
}

async function looseThreadComponent() {
  return makeComponent('Thread/LooseThread', async (c) => {
    c.layoutMode = 'VERTICAL';
    c.resize(320, 10);
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.counterAxisAlignItems = 'CENTER';
    c.itemSpacing = 12;
    c.paddingTop = c.paddingBottom = 40;
    c.paddingLeft = c.paddingRight = 20;
    const art = figma.createNodeFromSvg(LOOSE_SVG);
    art.name = 'Loose thread';
    recolor(art, 'thread/thread');
    c.appendChild(art);
    const t = await text('Your thread starts with one place.', 'Text/Heading', 'ink/primary', 280);
    t.name = 'Title';
    t.textAlignHorizontal = 'CENTER';
    c.appendChild(t);
    c.appendChild(await pill('Search places', INK, true));
    c.description = 'Empty state: one loose thread, one sentence, at most one action in ink.';
  });
}

async function buildComposites(sec) {
  const block = await subBlock(sec, 'Composites', 'KnotStrip, Braid and the LooseThread empty state.');
  const r = row('Composites', 48, [], 'CENTER');
  block.appendChild(r);
  ctx.dl.strip = await knotStripComponent();
  ctx.dl.braid = await braidComponent();
  r.appendChild(ctx.dl.strip);
  r.appendChild(ctx.dl.braid);
  r.appendChild(await looseThreadComponent());
}

async function buildVocabulary(sec) {
  await buildBeads(sec);
  await buildKnots(sec);
  await buildThreadLines(sec);
  await buildComposites(sec);
}

// ── a. The rule ──
async function mockFriends(tone) {
  const rows = [await text('Friends who saved it', 'Text/Heading')];
  for (const [ch, line] of [['D', '@dee saved it in May'], ['J', '@jonah ranked it #2'], ['S', '@sam wants to go']]) {
    rows.push(row('Friend ' + ch, 12, [knot(tone, 36, ch), await text(line, 'Text/Callout')]));
  }
  return col('Friends', 8, rows);
}

async function placeSheetMock(sc) {
  const f = fixedBox(figma.createFrame(), 'VERTICAL', 360, 640);
  f.name = 'Place sheet';
  f.primaryAxisAlignItems = 'MIN';
  f.counterAxisAlignItems = 'MIN';
  f.paddingTop = f.paddingBottom = f.paddingLeft = f.paddingRight = 20;
  f.itemSpacing = 16;
  f.cornerRadius = 28;
  f.clipsContent = true;
  f.fills = [bound(v('surface/background'))];
  f.strokes = [bound(v('line/hairline'))];
  f.appendChild(row('Tabs', 8, [await pill('Mine', sc.tab), await pill('Friends', GHOST)]));
  const title = col('Title', 2, [await text('Joe Coffee', 'Display/Place name'), await text('Cafe · Morningside Heights', 'Text/Label', 'ink/secondary')]);
  f.appendChild(row('Header', 12, [tile('cafe', 48, 'ink/primary'), title]));
  f.appendChild(row('Saved', 8, [await pill('Been', RED), await pill('Want', QUIET), bead('Mine', 28, 'Number', '1'), await text('Your #1 of 7 cafes', 'Text/Label', 'ink/secondary')]));
  f.appendChild(row('Chips', 8, [await pill('Cafes', sc.chipOn), await pill('Open now', sc.chipOff), await pill('Quiet', sc.chipOff)]));
  f.appendChild(await mockFriends(sc.friend));
  f.appendChild(row('Actions', 8, [await pill('Rank it', sc.primary, true), await pill('Share', SUNK, true)]));
  const dock = row('Dock', 4, [await pill('Map', sc.dock), await pill('Discover', GHOST), await pill('You', GHOST)]);
  dock.paddingTop = dock.paddingBottom = dock.paddingLeft = dock.paddingRight = 6;
  dock.cornerRadius = 999;
  glass(dock);
  f.appendChild(dock);
  return captioned(sc.title, f);
}

async function buildRule(sec) {
  const mocks = [];
  for (const sc of RULE_SCHEMES) mocks.push(await placeSheetMock(sc));
  sec.appendChild(row('Before and after', 48, mocks, 'MIN'));
  sec.appendChild(await text('Red appears only on your places, your rank and your thread. Primary buttons, selected chips, the active tab and friends are ink or grey.', 'Text/Callout', 'ink/secondary', 768));
}

// ── d. Place stamp ──
async function stampComponent(onMap) {
  return makeComponent('On your map=' + (onMap ? 'Yes' : 'No'), async (c) => {
    c.resize(280, 200);
    c.cornerRadius = 16;
    c.clipsContent = true;
    c.fills = [bound(v('surface/card'))];
    c.strokes = [bound(v('line/hairline'))];
    c.strokeWeight = 1;
    const cut = 120; // the 60% line
    for (const x of [-10, 270]) {
      const e = figma.createEllipse();
      e.name = 'Notch';
      e.resize(20, 20);
      e.fills = [bound(v('surface/background'))];
      e.strokes = [bound(v('line/hairline'))];
      place(c, e, x, cut - 10);
    }
    const perf = figma.createLine();
    perf.name = 'Perforation';
    perf.resize(236, 0);
    perf.strokes = [bound(v('thread/friend'))];
    perf.strokeWeight = 1;
    perf.dashPattern = [4, 4];
    place(c, perf, 22, cut);
    await stampContent(c, cut, onMap);
  });
}

async function stampContent(c, cut, onMap) {
  place(c, markInstance('cafe', 'category/cafe'), 16, 16);
  const name = await text(NEW_PLACE, 'Display/Place name', 'ink/primary', 248);
  name.name = 'Name';
  place(c, name, 16, 46);
  const hood = await text('Morningside Heights', 'Text/Caption', 'ink/secondary', 248);
  hood.name = 'Neighborhood';
  place(c, hood, 16, 46 + name.height + 4);
  place(c, ctx.dl.strip.createInstance(), 16, cut + 28);
  if (onMap) place(c, bead('Mine', 28, 'Number', '2'), 236, cut + 26);
}

function stampExample(comp, name, hood) {
  const i = comp.createInstance();
  i.findOne((n) => n.name === 'Name').characters = name;
  i.findOne((n) => n.name === 'Neighborhood').characters = hood;
  return i;
}

async function buildStamps(sec) {
  const block = row('Place stamp', 48, [], 'MIN');
  sec.appendChild(block);
  const comps = [await stampComponent(true), await stampComponent(false)];
  variantSet(comps, block, 'Thread/Place stamp', 'A ticket for places with no photo. Same size as the photo card.');
  const yes = await captioned('On your map', stampExample(comps[0], NEW_PLACE, 'Morningside Heights · Amsterdam Ave'));
  const no = await captioned('Not on your map', stampExample(comps[1], 'Max Caffe', 'Morningside Heights · Amsterdam Ave'));
  block.appendChild(row('Examples', 32, [yes, no], 'MIN'));
}

// ── e. Rank flow ──
async function heroBead(ph, y, numeral) {
  const halo = figma.createEllipse();
  halo.name = 'Halo';
  halo.resize(64, 64);
  halo.fills = [bound(v('thread/soft'))];
  place(ph, halo, STRING_X - 32, y - 32);
  const b = numeral ? bead('Mine', 44, 'Number', numeral) : bead('Mine', 44, 'Mark');
  place(ph, b, STRING_X - 22, y - 22);
  place(ph, await text(NEW_PLACE, 'Text/Body strong'), 96, y - 11);
}

// Seven slots on a red string; the new place sits at heroSlot.
async function rankString(ph, startY, heroSlot, settled) {
  const line = figma.createRectangle();
  line.name = 'String';
  line.resize(2, SLOT * 6);
  line.cornerRadius = 1;
  line.fills = [bound(v('thread/thread'))];
  place(ph, line, STRING_X - 1, startY);
  let idx = 0;
  for (let s = 0; s < 7; s++) {
    const y = startY + s * SLOT;
    if (s === heroSlot) {
      await heroBead(ph, y, settled ? String(s + 1) : null);
      continue;
    }
    place(ph, bead('Mine', 28, 'Number', settled ? s + 1 : idx + 1), STRING_X - 14, y - 14);
    place(ph, await text(CAFES_RANKED[idx], 'Text/Body'), 96, y - 11);
    idx++;
  }
}

async function rankHeader(ph, title) {
  place(ph, await text('Ranking in Cafes', 'Text/Label', 'ink/secondary'), 24, 64);
  place(ph, await text(title, 'Display/Title', 'ink/primary', 342), 24, 88);
}

async function choiceCard(name, hood) {
  const c = fixedBox(figma.createFrame(), 'VERTICAL', 163, 150);
  c.name = 'Choice — ' + name;
  c.primaryAxisAlignItems = 'MIN';
  c.counterAxisAlignItems = 'MIN';
  c.paddingTop = c.paddingBottom = c.paddingLeft = c.paddingRight = 16;
  c.itemSpacing = 6;
  c.cornerRadius = 20;
  c.fills = [bound(v('surface/card'))];
  c.strokes = [bound(v('ink/primary'))];
  c.strokeWeight = 1.5;
  c.appendChild(tile('cafe', 36, 'ink/primary'));
  c.appendChild(await text(name, 'Text/Heading', 'ink/primary', 131));
  c.appendChild(await text(hood, 'Text/Caption', 'ink/secondary', 131));
  return c;
}

async function rankComparing() {
  const ph = phone('Rank — 1 comparing');
  await rankHeader(ph, 'Which do you like more?');
  await rankString(ph, 190, 3, false);
  place(ph, await choiceCard(NEW_PLACE, 'Amsterdam Ave at 111th'), 24, 600);
  place(ph, await choiceCard(CAFES_RANKED[2], 'Amsterdam Ave at 121st'), 203, 600);
  place(ph, await text('Too close to call', 'Text/Callout', 'ink/tertiary'), 134, 776);
  return ph;
}

async function rankSliding() {
  const ph = phone('Rank — 2 sliding');
  await rankHeader(ph, 'Sliding into place');
  for (const [dy, op] of [[SLOT, 0.18], [SLOT / 2, 0.32]]) {
    const ghost = figma.createEllipse();
    ghost.name = 'Trail';
    ghost.resize(44, 44);
    ghost.opacity = op;
    ghost.fills = [bound(v('thread/thread'))];
    place(ph, ghost, STRING_X - 22, 190 + 2 * SLOT + dy - 22);
  }
  await rankString(ph, 190, 2, false);
  place(ph, await text('The red bead slides along the string to its slot as you answer. Under Reduce Motion it fades into place.', 'Text/Callout', 'ink/secondary', 342), 24, 620);
  return ph;
}

async function rankSettled() {
  const ph = phone('Rank — 3 settled');
  place(ph, await text('3', 'Rank/Hero', 'thread/thread'), 20, 64);
  place(ph, await text('#3 of 7 cafes', 'Text/Body strong'), 24, 206);
  place(ph, await text(NEW_PLACE, 'Text/Callout', 'ink/secondary'), 24, 232);
  await rankString(ph, 300, 2, true);
  place(ph, await pill('Done', INK, true), 24, 740);
  return ph;
}

async function buildRankFlow(sec) {
  const frames = [
    await captioned('1 · Comparing', await rankComparing()),
    await captioned('2 · Sliding', await rankSliding()),
    await captioned('3 · Settled', await rankSettled()),
  ];
  sec.appendChild(row('Rank flow', 40, frames, 'MIN'));
}

// ── f. Profile ──
async function menuBlock(key, chip, places) {
  const lines = [row('Category', 8, [markInstance(key, 'ink/primary'), await text(chip, 'Text/Heading')])];
  for (let i = 0; i < places.length; i++) {
    const n = await text(String(i + 1), 'Rank/List', 'thread/thread', 32);
    lines.push(row('#' + (i + 1), 12, [n, await text(places[i], 'Text/Body')]));
  }
  return col('Top three — ' + chip, 4, lines);
}

async function twinBlock() {
  return col('Taste twin', 8, [
    await text('Taste twin', 'Text/Heading'),
    row('Braid', 12, [knot('Friend', 36, 'J'), ctx.dl.braid.createInstance(), await text('82%', 'Rank/List')]),
    await text('@jonah · 5 places you both ranked', 'Text/Caption', 'ink/secondary'),
  ]);
}

async function profileHead() {
  const h = col('Head', 8, [
    knot('Mine', 72, 'A'),
    await text('Ada Lin', 'Display/Title'),
    await text('@ada · 128 followers · 96 following', 'Text/Caption', 'ink/tertiary'),
  ]);
  h.counterAxisAlignItems = 'CENTER';
  return h;
}

async function buildProfile(sec) {
  const ph = phone('Profile — taste, not followers');
  const content = autoFrame('Content', 'VERTICAL', 24);
  content.resize(342, 10);
  content.primaryAxisSizingMode = 'AUTO';
  content.counterAxisSizingMode = 'FIXED';
  const head = await profileHead();
  content.appendChild(head);
  head.layoutAlign = 'STRETCH';
  content.appendChild(await text('Your top three', 'Text/Heading', 'ink/secondary'));
  for (const [key, chip, places] of PROFILE_TOP) content.appendChild(await menuBlock(key, chip, places));
  content.appendChild(await twinBlock());
  place(ph, content, 24, 64);
  sec.appendChild(ph);
}

// ── g. Map ──
function mapStreets(ph) {
  const rect = (name, x, y, w, h, hex) => {
    const r = figma.createRectangle();
    r.name = name;
    r.resize(w, h);
    r.fills = [solid(hex)];
    return place(ph, r, x, y);
  };
  rect('Riverside Park', 0, 0, 22, PHONE.h, MAP.park);
  rect('Morningside Park', 346, 0, 44, PHONE.h, MAP.park);
  for (let y = 24; y < PHONE.h; y += MAP.streetGap) rect('Street', 0, y, PHONE.w, 3, MAP.street);
  for (const [x, label] of MAP.avenues) rect(label, x - 4, 0, 8, PHONE.h, MAP.street);
}

async function mapLabels(ph) {
  for (const [x, label] of MAP.avenues.slice(1, 3)) place(ph, await text(label, 'Text/Caption', 'ink/tertiary'), x + 8, 700);
  place(ph, await text('W 116 St', 'Text/Caption', 'ink/tertiary'), 160, 24 + 5 * MAP.streetGap + 4);
  place(ph, await text('Joe Coffee', 'Text/Label'), 280, 240);
  place(ph, await text(NEW_PLACE, 'Text/Label'), 168, 400);
}

async function mapChrome(ph) {
  const search = fixedBox(figma.createFrame(), 'HORIZONTAL', 358, 48);
  search.name = 'Glass search';
  search.primaryAxisAlignItems = 'MIN';
  search.paddingLeft = 18;
  search.cornerRadius = 24;
  glass(search);
  search.appendChild(await text('Describe a place or a vibe', 'Text/Body', 'ink/tertiary'));
  place(ph, search, 16, 60);
  place(ph, row('Segments', 8, [await pill('Mine', INK), await pill('Friends', SUNK), await pill('Cafes', SUNK)]), 16, 120);
  const dock = row('Dock', 4, [await pill('Map', INK, true), await pill('Discover', GHOST, true), await pill('You', GHOST, true)]);
  dock.paddingTop = dock.paddingBottom = dock.paddingLeft = dock.paddingRight = 6;
  dock.cornerRadius = 999;
  glass(dock);
  place(ph, dock, Math.round((PHONE.w - dock.width) / 2), PHONE.h - 82);
}

async function buildMapMock(sec) {
  const ph = phone('Map — Mine on', MAP.bg);
  mapStreets(ph);
  const thread = polylineVector(ph, 'Your thread (rank order)', MAP.mine, 'thread/thread');
  thread.opacity = 0.8;
  for (const [x, y] of MAP.friends) place(ph, bead('Friend', 20, 'Mark'), x - 10, y - 10);
  MAP.mine.forEach(([x, y], i) => place(ph, bead('Mine', 28, 'Number', i + 1), x - 14, y - 14));
  await mapLabels(ph);
  await mapChrome(ph);
  sec.appendChild(ph);
}

// ── Assembly ──
const DL_SECTIONS = [
  ['rule', 'The rule: red means yours', 'Same place sheet twice. Red now marks only your places, your rank and your thread.'],
  ['vocab', 'Vocabulary: bead, knot, thread', 'A bead is a place, a knot is a person, a thread is a relationship. Every fill and stroke is bound to Filo / Color.'],
  ['marks', 'Category marks', 'Six single-line marks on a 24 grid (design/CategoryMark.tsx), with the chip label and rank noun from lib/categories.ts.'],
  ['stamp', 'Place stamp', 'A ticket for places without a photo: notches at the 60% line, a dashed perforation, a KnotStrip, and your bead if it is on your map.'],
  ['rank', 'Rank flow', 'A string with beads on it. The new place slides to its slot, then the rank counts in at Rank/Hero.'],
  ['profile', 'Profile', 'Taste, not followers: top three per category set like a menu, and a Taste Twins braid.'],
  ['map', 'Map', 'Paper and ink: monochrome basemap, beads for pins, your thread in rank order under your beads.'],
];

async function dlTitle() {
  return col('Title', 12, [
    await text(DL_FRAME, 'Display/Hero'),
    await text('From docs/design-language.md. Rebuilt by the plugin command "Build design language (safe)": edits inside this frame are replaced on the next run.', 'Text/Callout', 'ink/secondary', 720),
  ]);
}

async function buildDesignLanguage(page) {
  ctx.dl = { bead: {}, knot: {}, mark: {} };
  const root = autoFrame(DL_FRAME, 'VERTICAL', 64, 80);
  root.x = ctx.offsetX || DL_X;
  root.y = 0;
  root.fills = [bound(v('surface/background'))];
  root.cornerRadius = 32;
  page.appendChild(root);
  root.appendChild(await dlTitle());
  const secs = {};
  for (const [key, title, note] of DL_SECTIONS) {
    secs[key] = await dlSection(title, note);
    root.appendChild(secs[key]);
  }
  // Fill in dependency order: marks and vocabulary are used by everything else.
  await buildCategoryMarks(secs.marks);
  await buildVocabulary(secs.vocab);
  await buildRule(secs.rule);
  await buildStamps(secs.stamp);
  await buildRankFlow(secs.rank);
  await buildProfile(secs.profile);
  await buildMapMock(secs.map);
  return root;
}

async function loadBaseFonts() {
  await Promise.all(Object.values(W).map((style) => figma.loadFontAsync({ family: FONT_FAMILY, style })));
}

// Touches only the design-language frame on the Components page. Variables and
// styles are upserted by name: nothing of yours is deleted.
async function rebuildDesignLanguageOnly() {
  await loadBaseFonts();
  await upsertColorVariables();
  await upsertTextStyles();
  let page = figma.root.children.find((p) => p.name === 'Components');
  if (!page) {
    page = figma.createPage();
    page.name = 'Components';
  }
  await figma.setCurrentPageAsync(page);
  for (const n of page.children.slice()) {
    if (n.name === DL_FRAME) n.remove();
  }
  ctx.offsetX = DL_X;
  const root = await buildDesignLanguage(page);
  figma.viewport.scrollAndZoomIntoView([root]);
  figma.closePlugin('Design language rebuilt. Variables and styles upserted; nothing else touched.');
}

async function main() {
  await loadBaseFonts();
  await cleanPreviousRun();
  await buildVariables();
  await buildStyles();
  await upsertRankStyles();

  const first = figma.root.children[0];
  first.name = 'Foundations';
  const pages = { Foundations: first };
  for (const name of PAGE_NAMES) {
    const p = figma.createPage();
    p.name = name;
    pages[name] = p;
  }
  // figma.create* adds nodes to the current page, so build each page while it is current.
  const steps = [
    [first, buildCover, 0],
    [first, buildFoundations, 1700],
    [pages['Components'], buildComponents, 0],
    [pages['Components'], buildThreadPage, 1500],
    [pages['Components'], buildDesignLanguage, DL_X],
    [pages['Case study \u2014 web'], buildCaseStudy, 0],
  ];
  for (const [page, build, x] of steps) {
    await figma.setCurrentPageAsync(page);
    ctx.offsetX = x;
    await build(page);
  }
  await figma.setCurrentPageAsync(pages['Foundations']);
  figma.viewport.scrollAndZoomIntoView(pages['Foundations'].children);
  figma.closePlugin('Filo scaffold built: color and size variables, 13 text styles, 4 components, 8 slots for yours, and the design-language frame.');
}

// Touches only the draft frame on the case-study page, so your own work on
// the other pages (and anything else on that page) is left alone.
async function rebuildCaseStudyOnly() {
  let page = figma.root.children.find((p) => p.name === 'Case study \u2014 web');
  if (!page) {
    page = figma.createPage();
    page.name = 'Case study \u2014 web';
  }
  await figma.setCurrentPageAsync(page);
  for (const n of page.children.slice()) {
    if (n.name.startsWith('Case study \u2014 desktop draft')) n.remove();
  }
  await loadBaseFonts();
  ctx.offsetX = 0;
  await buildCaseStudy(page);
  figma.viewport.scrollAndZoomIntoView(page.children);
  figma.closePlugin('Case-study page rebuilt. Your other pages were not touched.');
}

// Default is the safe rebuild; the full one only runs when picked by name.
const COMMANDS = { all: main, 'design-language': rebuildDesignLanguageOnly };
const run = COMMANDS[figma.command] || rebuildCaseStudyOnly;
run().catch((e) => figma.closePlugin('Scaffold stopped: ' + (e && e.message ? e.message : String(e))));
