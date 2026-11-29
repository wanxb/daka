import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Generate static UTF-16 ranges at development time: Android must never parse Unicode properties or /u.
 * Keep the native and prototype expressions identical without adding a runtime library or changing counting policy.
 */
const escape = (value) => '\\u' + value.toString(16).padStart(4, '0');
function characterClass(values) {
  if (values.length === 1) return escape(values[0]);
  const parts = [];
  for (let i = 0; i < values.length; i++) {
    const first = values[i];
    while (values[i + 1] === values[i] + 1) i++;
    parts.push(escape(first) + (values[i] === first ? '' : '-' + escape(values[i])));
  }
  return '[' + parts.join('') + ']';
}

function propertyPattern(property) {
  const oracle = new RegExp('^\\p{' + property + '}$', 'u');
  const bmp = [],
    astral = new Map();
  for (let cp = 0; cp <= 0x10ffff; cp++) {
    if (!oracle.test(String.fromCodePoint(cp))) continue;
    if (cp <= 0xffff) bmp.push(cp);
    else {
      const high = 0xd800 + ((cp - 0x10000) >> 10);
      if (!astral.has(high)) astral.set(high, []);
      astral.get(high).push(0xdc00 + ((cp - 0x10000) & 0x3ff));
    }
  }
  // Merge equal low-surrogate sets so wide emoji ranges do not expand to thousands of alternatives.
  const groups = new Map();
  for (const [high, low] of astral) {
    const key = characterClass(low);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(high);
  }
  const parts = bmp.length ? [characterClass(bmp)] : [];
  for (const [low, high] of groups) parts.push(characterClass(high) + low);
  return '(?:' + parts.join('|') + ')';
}

export function buildProjectNameSymbols() {
  const picture = propertyPattern('Extended_Pictographic');
  const suffix =
    '(?:' + propertyPattern('M') + '|\\ud83c[\\udffb-\\udfff]|\\udb40[\\udc20-\\udc7f])';
  // Consume valid surrogate pairs before the single-code-unit fallback, preserving old /u behavior for all text.
  const pattern =
    '(?:\\ud83c[\\udde6-\\uddff]){2}|[#*0-9]\\ufe0f?\\u20e3|' +
    picture +
    suffix +
    '*(?:\\u200d' +
    picture +
    suffix +
    '*)*|' +
    '[\\ud800-\\udbff][\\udc00-\\udfff]|[\\s\\S]';
  return '/' + pattern + '/g';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const expression = buildProjectNameSymbols();
  for (const path of ['../miniprogram/domain/input-limits.ts', '../prototype/app.js']) {
    const file = new URL(path, import.meta.url);
    const original = readFileSync(file, 'utf8');
    if (!/const projectNameSymbols =[\s\S]*?;/.test(original))
      throw new Error('Missing name expression: ' + path);
    writeFileSync(
      file,
      original.replace(
        /const projectNameSymbols =[\s\S]*?;/,
        'const projectNameSymbols =\n  ' + expression + ';',
      ),
    );
  }
  console.log('Synced Android-safe name counting (Unicode ' + process.versions.unicode + ').');
}
