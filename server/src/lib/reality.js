import { haversine } from './geo.js';
// Puts plan, official updates and citizen evidence side by side. Flags differences for review; proves nothing.
export const plannedPercentAt = (milestones = [], date = new Date()) =>
  milestones.filter(m => new Date(m.plannedDate) <= date).reduce((p, m) => Math.max(p, m.plannedPercent), 0);
export function realityCheck(project, nearbyComplaints = [], now = new Date()) {
  const official = (project.timeline || []).filter(t => t.percent != null).sort((a, b) => new Date(a.at) - new Date(b.at));
  const last = official.at(-1), planned = plannedPercentAt(project.milestones, now), flags = [];
  if (last && last.percent < planned - 15) flags.push(`Official progress ${last.percent}% is more than 15 points behind the plan (${planned}%). Review.`);
  if (!last && planned > 0) flags.push(`Plan expects ${planned}% but no official update is recorded.`);
  if (last && last.percent >= 90) {
    const after = nearbyComplaints.filter(c => new Date(c.createdAt) > new Date(last.at) && project.location?.coordinates &&
      haversine(project.location.coordinates, c.coordinates) <= 200);
    if (after.length) flags.push(`${after.length} citizen report(s) near this road since it was recorded ${last.percent}% complete. Unverified; review.`);
  }
  return { plannedPercent: planned, officialPercent: last?.percent ?? null, flags, disclaimer: 'Differences are flagged for review. This does not show wrongdoing.' };
}
