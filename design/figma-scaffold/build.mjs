// Embeds the case-study screenshots into the plugin: writes plugin.js =
// FILO_MEDIA (key → base64 JPEG, 600px wide) + code.js. Run: node build.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mediaRoot = join(here, '../../docs/case-study-media');
const folders = { spring: 'spring-2026', dec: 'december-2026' };
const tmp = mkdtempSync(join(tmpdir(), 'filo-media-'));
const media = {};

for (const [prefix, folder] of Object.entries(folders)) {
  for (const file of readdirSync(join(mediaRoot, folder)).filter((f) => f.endsWith('.png'))) {
    const out = join(tmp, `${prefix}-${file.replace('.png', '.jpg')}`);
    execFileSync('sips', ['-Z', '1300', '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', join(mediaRoot, folder, file), '--out', out], { stdio: 'ignore' });
    media[`${prefix}/${file.replace('.png', '')}`] = readFileSync(out).toString('base64');
  }
}

const code = readFileSync(join(here, 'code.js'), 'utf8');
writeFileSync(join(here, 'plugin.js'), `const FILO_MEDIA = ${JSON.stringify(media)};\n${code}`);
console.log(`plugin.js written with ${Object.keys(media).length} images`);
