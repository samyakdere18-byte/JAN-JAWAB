import { Router } from 'express'; import { Project, Financial, Doc, DocPage, Complaint, Audit } from '../models.js'; import { requireRole } from '../auth.js'; import { ah, httpError } from '../lib/http.js';
import { realityCheck } from '../lib/reality.js'; import { verifyAmount, findFigures } from '../lib/docverify.js'; import { parsePages, ingestDoc } from '../services/documents.js'; import multer from 'multer';
const r = Router(), up = multer({ storage:multer.memoryStorage(), limits:{ fileSize:10 * 1024 * 1024 } });
const nearby = async p => (await Complaint.find({ projectId:p._id, 'location.coordinates':{ $exists:true } })).map(c => ({ createdAt:c.createdAt, coordinates:c.location.coordinates }));
r.get('/', ah(async (_q, res) => res.json(await Project.find().select('-timeline'))));
r.get('/:id', ah(async (req, res) => {
  const p = await Project.findById(req.params.id); if (!p) throw httpError(404, 'Project not found.');
  const [financials, docs, count] = await Promise.all([Financial.find({ projectId:p._id }), Doc.find({ projectId:p._id, visibility:'public' }), Complaint.countDocuments({ projectId:p._id })]);
  res.json({ project:p, financials, documents:docs, complaintCount:count, realityCheck:realityCheck(p, await nearby(p)) }); // missing fields stay absent: UI shows "Not available"
}));
r.get('/:id/reality-check', ah(async (req, res) => { const p = await Project.findById(req.params.id); res.json(realityCheck(p, await nearby(p))); }));
r.post('/:id/updates', requireRole('official', 'admin'), ah(async (req, res) => {   // client reads back and confirms before calling this
  const { kind, note, percent } = req.body, p = await Project.findById(req.params.id);
  p.timeline.push({ kind, note, percent, actor:req.user.sub, provenance:'official' }); await p.save();
  await Audit.create({ actor:req.user.sub, action:'project.update', ref:String(p._id), detail:{ kind, note, percent } }); res.json(p);
}));
r.post('/:id/financials', requireRole('official', 'admin'), ah(async (req, res) => {
  const { type, amountPaise, documentId, page, sourceLine } = req.body, pg = await DocPage.findOne({ documentId, page }), doc = await Doc.findById(documentId);
  const f = await Financial.create({ projectId:req.params.id, type, amountPaise, documentId, documentTitle:doc?.title, page, sourceLine, provenance:'official',
    verification:pg && verifyAmount(pg.text, amountPaise) ? 'verified' : 'unverified' });    // amount must appear on that page
  await Audit.create({ actor:req.user.sub, action:'financial.add', ref:String(f._id), detail:{ type, amountPaise, verification:f.verification } }); res.json(f);
}));
r.post('/:id/documents', requireRole('official', 'admin'), up.single('file'), ah(async (req, res) => {
  const pages = await parsePages(req.file, req.body.pages), d = await ingestDoc({ title:req.body.title || req.file?.originalname, source:req.body.source, projectId:req.params.id, uploader:req.user.sub, pages });
  res.json(d);
}));
r.post('/:id/ask', ah(async (req, res) => {
  const docs = await Doc.find({ projectId:req.params.id, status:'ready' }), pages = await DocPage.find({ documentId:{ $in:docs.map(d => d._id) } }).lean();
  const figures = findFigures(pages, req.body.question || '');
  res.json(figures.length ? { figures, note:'Each figure was found on the cited page by code.' } : { figures:[], note:'I could not verify a figure for this in the documents.' });
}));
export default r;
