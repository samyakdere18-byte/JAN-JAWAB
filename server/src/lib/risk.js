import { haversine } from './geo.js';
// Starting rule from the proposal: 3+ distinct complaints of one category within 100 m over 12 months.
// Duplicates (duplicateOf set) are excluded first. Rule-based history, not failure prediction.
export function flagRepeats(items, { minCount = 3, radius = 100, months = 12, now = new Date() } = {}) {
  const since = new Date(now); since.setMonth(since.getMonth() - months);
  const live = items.filter(c => !c.duplicateOf && c.coordinates && new Date(c.createdAt) >= since);
  const seen = new Set(), out = [];
  for (const c of live) {
    const group = live.filter(o => o.category === c.category && haversine(c.coordinates, o.coordinates) <= radius);
    const key = c.category + ':' + group.map(g => g.id).sort().join(',');
    if (group.length >= minCount && !seen.has(key)) {
      seen.add(key);
      out.push({ category: c.category, count: group.length, center: c.coordinates, ids: group.map(g => g.id),
        rule: `${minCount}+ distinct ${c.category} complaints within ${radius} m in ${months} months` });
    }
  }
  return out;
}
