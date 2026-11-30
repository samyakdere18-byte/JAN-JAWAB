import test from 'node:test'; import assert from 'node:assert/strict';
import { toCsv, csvCell } from '../src/lib/csv.js'; import { flagRepeats } from '../src/lib/risk.js'; import { parseAmounts, verifyAmount, findFigures } from '../src/lib/docverify.js';
import { realityCheck } from '../src/lib/reality.js'; import { sign, verify } from '../src/auth.js'; import { findPlaces } from '../src/lib/gazetteer.js'; import { t } from '../src/templates.js';
test('csv escapes formulas and adds BOM', () => { assert.equal(csvCell('=1+1'), "'=1+1"); assert.ok(toCsv([{ a:'x,y' }], ['a']).startsWith('\uFEFFa\r\n"x,y"')); });
test('risk rule: 3 within 100 m, duplicates excluded', () => {
  const now = new Date(), mk = (i, dup) => ({ id:'c' + i, category:'road', coordinates:[73.79 + i * 0.0002, 19.99], createdAt:now, duplicateOf:dup });
  assert.equal(flagRepeats([mk(0), mk(1), mk(2)]).length, 1); assert.equal(flagRepeats([mk(0), mk(1), mk(2, 'x')]).length, 0);
  assert.equal(flagRepeats([mk(0), mk(1), { ...mk(2), coordinates:[74, 20] }]).length, 0);
});
test('amounts parsed in paise and verified on page', () => {
  assert.deepEqual(parseAmounts('Rs 45,00,000 and ₹2 lakh'), [450000000, 20000000]); assert.ok(verifyAmount('Sanctioned Rs 45,00,000', 450000000)); assert.ok(!verifyAmount('Rs 1', 450000000));
});
test('findFigures keeps types separate; "allocated" returns all', () => {
  const pages = [{ page:2, text:'Sanctioned amount: Rs 45,00,000\nReleased so far: Rs 20,00,000' }];
  assert.equal(findFigures(pages, 'how much sanctioned')[0].type, 'sanctioned'); assert.equal(findFigures(pages, 'how much allocated').length, 2);
});
test('reality check flags lag and says it proves nothing', () => {
  const r = realityCheck({ milestones:[{ plannedDate:'2026-01-01', plannedPercent:90 }], timeline:[{ percent:40, at:'2026-02-01' }] }, [], new Date('2026-06-01'));
  assert.equal(r.flags.length, 1); assert.match(r.disclaimer, /not show wrongdoing/);
});
test('jwt signs, verifies, rejects tampering', () => { const k = sign({ sub:'u', role:'official' }); assert.equal(verify(k).role, 'official'); assert.equal(verify(k.slice(0, -2) + 'xx'), null); assert.equal(verify(sign({ sub:'u' }, -5)), null); });
test('gazetteer matches aliases in any script; templates fall back to English', () => {
  assert.equal(findPlaces('रस्ता डेमो गाव जवळ', [{ names:{ en:'Demogaon' }, aliases:['डेमो गाव'] }]).length, 1);
  assert.equal(t('ta', 'saved', { id:'1' }).textLang, 'en'); assert.equal(t('mr', 'saved', { id:'1' }).textLang, 'mr');
});
