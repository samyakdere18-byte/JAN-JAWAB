// Amounts are verified by code against the exact page text. The model never writes a figure.
const UNIT = { lakh: 1e5, lakhs: 1e5, crore: 1e7, crores: 1e7 };
export function parseAmounts(text = '') {
  const out = [], re = /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)\s*(lakhs?|crores?)?/gi;
  for (const m of text.matchAll(re)) {
    const n = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isNaN(n)) out.push(Math.round(n * (UNIT[(m[2] || '').toLowerCase()] || 1) * 100));
  }
  return out;
}
export const verifyAmount = (pageText, paise) => parseAmounts(pageText).includes(paise);
const TYPES = { sanctioned: /sanction|मंजूर/i, released: /releas|वितरित/i, spent: /spent|expend|खर्च/i, estimated: /estimat|अंदाज/i };
export function wantedType(question = '') { return Object.keys(TYPES).find(t => TYPES[t].test(question)) || null; }
// Returns every verified candidate; if the question names no type ("allocated"), caller shows all.
export function findFigures(pages, question) {
  const want = wantedType(question), found = [];
  for (const p of pages) for (const line of p.text.split(/\r?\n/)) {
    const type = Object.keys(TYPES).find(t => TYPES[t].test(line));
    const amt = parseAmounts(line)[0];
    if (type && amt != null && (!want || want === type) && verifyAmount(p.text, amt))
      found.push({ type, amountPaise: amt, page: p.page, line: line.trim(), verified: true });
  }
  return found;
}
