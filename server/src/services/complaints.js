import crypto from 'crypto';
import { Draft, Complaint, Audit, Notification } from '../models.js';
import { httpError } from '../lib/http.js';
export const NOTICE = 'This is saved in BolSakshi. It is not yet sent to a government office.';
export const spokenId = id => id.split('').join(' ');
// Confirmation names a version and carries an idempotency key: retries return the same ID,
// and any correction (version bump) requires a fresh read-back.
export async function confirmDraft({ draftId, version, key, actor }) {
  const d = await Draft.findById(draftId);
  if (!d) throw httpError(404, 'Draft expired. Please speak again.');
  if (d.complaintId && d.confirmedKey === key) return { publicId:d.complaintId, repeat:true };
  if (d.complaintId) throw httpError(409, 'This draft was already submitted.');
  if (d.version !== version) throw httpError(409, 'The draft changed. Please read it back and confirm again.');
  const f = d.fields, publicId = 'BS' + crypto.randomInt(100000, 1000000);
  await Complaint.create({ publicId, citizenId:actor?.sub || null, category:f.category, originalText:f.text, language:f.language, placeId:f.placeId, village:f.village,
    location:f.coordinates ? { type:'Point', coordinates:f.coordinates } : undefined, projectId:f.projectId, events:[{ status:'submitted', actor:'citizen' }], provenance:'citizen_report' });
  d.complaintId = publicId; d.confirmedKey = key; await d.save();
  await Audit.create({ actor:'citizen:' + (actor?.sub || d.sessionId), action:'complaint.create', ref:publicId });
  return { publicId, spoken:spokenId(publicId), notice:NOTICE };
}
export async function setStatus(complaint, status, note, actor) {
  complaint.status = status; complaint.events.push({ status, note, actor:actor.sub }); await complaint.save();
  await Audit.create({ actor:actor.sub, action:'complaint.status', ref:complaint.publicId, detail:{ status, note } });
  if (complaint.citizenId) await Notification.create({ userId:complaint.citizenId, ref:complaint.publicId, message:`Complaint ${complaint.publicId} is now ${status}${note ? ': ' + note : ''}.` });
}
// Public/auditor views never expose names or phone numbers.
export const publicView = c => ({ publicId:c.publicId, category:c.category, status:c.status, village:c.village, createdAt:c.createdAt, provenance:c.provenance,
  supporters:c.supporters?.length || 0, text:c.originalText });
