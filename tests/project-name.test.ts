import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  acceptProjectNameDraft,
  projectNameLength,
  textLength,
} from '../miniprogram/domain/input-limits';
import { initialForm, makeProject } from '../miniprogram/domain/model';

/** Keyboard emoji sequences must consume one visible slot regardless of UTF-16 or component count. */
test('名称按完整Emoji计数：家庭、肤色职业、旗帜、键帽、变体和标签旗均不拆开', () => {
  const england = String.fromCodePoint(
    0x1f3f4,
    0xe0067,
    0xe0062,
    0xe0065,
    0xe006e,
    0xe0067,
    0xe007f,
  );
  for (const emoji of ['😀', '👨‍👩‍👧‍👦', '👩🏽‍💻', '🇨🇳', '1️⃣', '#️⃣', '🏳️‍🌈', '❤️', england]) {
    assert.equal(projectNameLength(emoji), 1, emoji);
    assert.equal(projectNameLength(emoji.repeat(6)), 6, emoji);
    assert.equal(acceptProjectNameDraft(emoji.repeat(6), ''), true);
    const form = { ...initialForm(), name: emoji.repeat(6) };
    assert.equal(makeProject(form, 0).name, form.name);
    assert.equal(acceptProjectNameDraft(emoji.repeat(7), form.name), false);
    assert.throws(() => makeProject({ ...form, name: emoji.repeat(7) }, 0));
  }
  assert.equal(projectNameLength('一二三四五六'), 6);
  // This fix is specific to names; note counters and search retain their existing code-point limits.
  assert.equal(textLength('👨‍👩‍👧‍👦'), 7);
});

/** Editing in the middle may replace a whole symbol, but an oversized insertion cannot remove the old suffix. */
test('名称混排、删除、替换与超限粘贴使用同一边界，ZWJ不能把任意文字连成一个字绕过上限', () => {
  const before = '阅读👩🏽‍💻🇨🇳1️⃣动';
  assert.equal(projectNameLength(before), 6);
  assert.equal(acceptProjectNameDraft('阅👨‍👩‍👧‍👦👩🏽‍💻🇨🇳1️⃣动', before), true);
  assert.equal(acceptProjectNameDraft('阅新读👩🏽‍💻🇨🇳1️⃣动', before), false);
  assert.equal(acceptProjectNameDraft('阅读🇨🇳1️⃣动', before), true);
  assert.equal(acceptProjectNameDraft('', before), true);
  assert.ok(projectNameLength('一‍二‍三‍四‍五‍六‍七') > 6);
});

/** Property tables are development-time test oracles only; cover their boundaries and UTF-16 edge cases.
 * This prevents a compatibility fix from widening ZWJ grouping or silently breaking uncommon scripts/emoji.
 */
test('静态UTF-16计数与原Unicode规则在属性边界、混排和孤立代理字符上等价，原型同步', () => {
  const legacy =
    /\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}[\p{M}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]*(?:\u200D\p{Extended_Pictographic}[\p{M}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]*)*|[\s\S]/gu;
  const samples = new Set(['', '\ud800', '\udfff', '\ud800A', '🇨🇳🇺', '1⃣', '一‍二', '🏽‍💻']);
  // Membership transitions include both ends of every range and the adjacent non-members.
  for (const property of [/\p{Extended_Pictographic}/u, /\p{M}/u]) {
    let previous = false;
    for (let cp = 0; cp <= 0x10ffff; cp++) {
      const member = property.test(String.fromCodePoint(cp));
      if (member !== previous) {
        samples.add(String.fromCodePoint(cp));
        if (cp > 0) samples.add(String.fromCodePoint(cp - 1));
      }
      previous = member;
    }
  }
  for (const symbol of samples) {
    for (const text of [
      symbol,
      '❤️' + symbol,
      symbol + '🏽',
      symbol + '‍💻',
      '阅' + symbol + '🇨🇳1️⃣',
    ])
      assert.equal(
        projectNameLength(text),
        (text.match(legacy) || []).length,
        JSON.stringify(text),
      );
  }
  const expression = (file: string) => {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    return source.match(/const projectNameSymbols =\s*([^;]+);/)![1];
  };
  const native = expression('../miniprogram/domain/input-limits.ts');
  assert.equal(expression('../prototype/app.js'), native);
  assert.equal(vm.runInNewContext(`(${native}).flags`), 'g');
  assert.ok(!native.includes('\\p{'));
});
