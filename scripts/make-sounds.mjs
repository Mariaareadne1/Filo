// Synthesises Filo's few sounds (docs/design-language.md, "Sound"): a bead
// click in three pitch tiers × four variants (so repeats never sound
// identical), and a paper tear. Modal synthesis: a few damped sine modes plus
// a short noise transient. Deterministic (seeded) so reruns produce the same
// files. Run: node scripts/make-sounds.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
mkdirSync(out, { recursive: true });

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8);
  head.write('fmt ', 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

/** A glass bead dropping onto a string: three inharmonic modes, fast decay. */
function bead(base) {
  const len = Math.floor(RATE * 0.18);
  const modes = [[1, 1, 38], [2.76, 0.45, 55], [5.4, 0.2, 80]].map(([r, a, d]) => [base * r * (1 + (rand() - 0.5) * 0.06), a, d]);
  return Array.from({ length: len }, (_, i) => {
    const t = i / RATE;
    const tone = modes.reduce((s, [f, a, d]) => s + a * Math.exp(-d * t) * Math.sin(2 * Math.PI * f * t), 0);
    const click = (rand() * 2 - 1) * Math.exp(-900 * t) * 0.5;
    const attack = Math.min(1, i / 40);
    return (tone * 0.42 + click) * attack;
  });
}

/** Paper tearing along a perforation: grainy band-limited noise with ticks. */
function tear() {
  const len = Math.floor(RATE * 0.32);
  let lp = 0;
  return Array.from({ length: len }, (_, i) => {
    const t = i / RATE;
    lp += 0.35 * ((rand() * 2 - 1) - lp);
    const tick = (i % 900 < 30) ? (rand() * 2 - 1) * 0.6 : 0;
    const env = Math.min(1, t / 0.02) * Math.exp(-6 * t);
    return (lp * 0.7 + tick) * env * 0.6;
  });
}

const tiers = { high: 1320, mid: 990, low: 740 };
for (const [tier, base] of Object.entries(tiers)) {
  for (let v = 1; v <= 4; v++) writeFileSync(join(out, `bead-${tier}-${v}.wav`), wav(bead(base)));
}
writeFileSync(join(out, 'tear.wav'), wav(tear()));
console.log('sounds written to', out);
