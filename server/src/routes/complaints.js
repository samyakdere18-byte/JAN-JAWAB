import { Router } from 'express'; import multer from 'multer'; import crypto from 'crypto'; import fs from 'fs'; import path from 'path';
import { Complaint, Draft, Evidence, Audit } from '../models.js'; import { requireRole } from '../auth.js'; import { ah, httpError } from '../lib/http.js';
import { confirmDraft, setStatus, publicView } from '../services/complaints.js'; import { categoryOf } from '../nlu.js';
const r = Router(), up = multer({ storage:multer.memoryStorage(), limits:{ fileSize:5 * 1024 * 1024 }, fileFilter:(_q, f, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(f.mimetype)) });
r.post('/drafts', ah(async (req, res) => {
  const { id, text, language, village } = req.body;
  const d = id ? await Draft.findByIdAndUpdate(id, { $set:{ 'fields.text':text, 'fields.category':categoryOf(text) }, $inc:{ version:1 } }, { new:true })
               : await Draft.create({ sessionId:'rest', userId:req.user?.sub, fields:{ text, language, village, category:categoryOf(text) } });
  res.json({ id:d._id, version:d.version, fields:d.fields });
}));
r.post('/drafts/:id/confirm', ah(async (req, res) => res.json(await confirmDraft({ draftId:req.params.id, version:req.body.version, key:req.body.idempotencyKey, actor:req.user }))));
r.get('/', requireRole(), ah(async (req, res) => {
  const { role, sub, village } = req.user, q = role === 'citizen' || role === 'volunteer' ? { citizenId:sub } : role === 'official' ? { village } : {};
  const rows = await Complaint.find(q).sort({ createdAt:-1 }).limit(200);
  res.json(role === 'auditor' ? rows.map(publicView) : rows);
}));
r.get('/:id', requireRole(), ah(async (req, res) => {
  const c = await Complaint.findOne({ publicId:req.params.id }); if (!c) throw httpError(404, 'Complaint not found.');
  const mine = c.citizenId === req.user.sub, staff = ['official', 'auditor', 'admin'].includes(req.user.role);
  if (!mine && !staff) throw httpError(403, 'Not your complaint.'); res.json(staff && !mine && req.user.role === 'auditor' ? publicView(c) : c);
}));
r.patch('/:id/status', requireRole('official', 'admin'), ah(async (req, res) => {
  const c = await Complaint.findOne({ publicId:req.params.id }); if (!c) throw httpError(404, 'Complaint not found.');
  if (req.user.role === 'official' && c.village !== req.user.village) throw httpError(403, 'Outside your jurisdiction.');
  await setStatus(c, req.body.status, req.body.note, req.user); res.json(c);
}));
r.post('/:id/support', requireRole(), ah(async (req, res) => {
  const c = await Complaint.findOneAndUpdate({ publicId:req.params.id }, { $addToSet:{ supporters:req.user.sub } }, { new:true }); res.json({ supporters:c.supporters.length });
}));
r.get('/:id/duplicates', requireRole('official', 'admin'), ah(async (req, res) => {   // suggestion only: a person decides
  const c = await Complaint.findOne({ publicId:req.params.id }), since = new Date(c.createdAt - 30 * 864e5);
  res.json(await Complaint.find({ _id:{ $ne:c._id }, placeId:c.placeId, category:c.category, createdAt:{ $gte:since } }).select('publicId originalText createdAt'));
}));
r.patch('/:id/duplicate-of', requireRole('official', 'admin'), ah(async (req, res) => {
  const [c, o] = await Promise.all([Complaint.findOne({ publicId:req.params.id }), Complaint.findOne({ publicId:req.body.of })]);
  c.duplicateOf = o._id; await c.save(); await Audit.create({ actor:req.user.sub, action:'complaint.duplicate', ref:c.publicId, detail:{ of:o.publicId } }); res.json(c);
}));
r.post('/:id/evidence', requireRole(), up.single('photo'), ah(async (req, res) => {
  if (!req.file) throw httpError(400, 'Send a JPEG, PNG or WebP photo under 5 MB.');
  const c = await Complaint.findOne({ publicId:req.params.id }); if (!c || c.citizenId !== req.user.sub) throw httpError(403, 'Not your complaint.');
  const sha256 = crypto.createHash('sha256').update(req.file.buffer).digest('hex'), key = sha256 + '.bin';
  fs.mkdirSync('uploads', { recursive:true }); fs.writeFileSync(path.join('uploads', key), req.file.buffer);   // TODO: strip EXIF, malware scan, move to private object storage
  const e = await Evidence.create({ complaintId:c._id, fileKey:key, sha256, mime:req.file.mimetype }); await Audit.create({ actor:req.user.sub, action:'evidence.add', ref:c.publicId, detail:{ sha256 } });
  res.json({ id:e._id, sha256, note:'The hash shows later changes; it does not prove the photo is genuine.' });
}));
export default r;
