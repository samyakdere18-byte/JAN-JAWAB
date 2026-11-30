import { Router } from 'express'; import { Complaint, Project, Audit, LanguageCapability, LanguageTestRun } from '../models.js'; import { requireRole } from '../auth.js'; import { ah, httpError } from '../lib/http.js';
import { flagRepeats } from '../lib/risk.js'; import { blur } from '../lib/geo.js'; import { toCsv } from '../lib/csv.js'; import { LANGUAGES } from '../languages.js';
const r = Router();
const live = async () => (await Complaint.find({ 'location.coordinates':{ $exists:true } })).map(c => ({ id:String(c._id), publicId:c.publicId, category:c.category, status:c.status, coordinates:c.location.coordinates, createdAt:c.createdAt, duplicateOf:c.duplicateOf }));
r.get('/map', ah(async (_q, res) => { const cs = await live(), ps = await Project.find().select('title status location provenance');
  res.json({ complaints:cs.map(c => ({ category:c.category, status:c.status, at:blur(c.coordinates), provenance:'citizen_report' })), projects:ps, spots:flagRepeats(cs).map(s => ({ ...s, center:blur(s.center), ids:undefined })) }); }));
r.get('/patterns', ah(async (_q, res) => res.json(flagRepeats(await live()).map(s => ({ ...s, center:blur(s.center), ids:undefined })))));
r.get('/exports', requireRole('auditor', 'admin', 'official'), ah(async (req, res) => {
  const q = {}; if (req.query.category) q.category = req.query.category; if (req.query.year) q.createdAt = { $gte:new Date(`${req.query.year}-01-01`), $lt:new Date(`${+req.query.year + 1}-01-01`) };
  const rows = (await Complaint.find(q)).map(c => ({ publicId:c.publicId, category:c.category, status:c.status, village:c.village, createdAt:c.createdAt.toISOString(), provenance:c.provenance, text:c.originalText })); // no names or phones
  const cols = ['publicId', 'category', 'status', 'village', 'createdAt', 'provenance', 'text'];
  if (req.query.format === 'html') {   // printable report; embed Noto fonts and test Indic shaping/RTL before relying on it
    res.type('html').send(`<!doctype html><meta charset=utf-8><style>body{font-family:'Noto Sans Devanagari',sans-serif}td,th{border:1px solid #999;padding:4px}</style><h1>BolSakshi export</h1><p>Filters: ${JSON.stringify(req.query).replace(/</g, '&lt;')} · ${rows.length} records · ${new Date().toISOString()} · Complaints are citizen reports, unverified.</p><table><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map(x => `<tr>${cols.map(c => `<td>${String(x[c] ?? '').replace(/</g, '&lt;')}</td>`).join('')}</tr>`).join('')}</table>`);
  } else res.type('text/csv; charset=utf-8').attachment('complaints.csv').send(toCsv(rows, cols));
  await Audit.create({ actor:req.user.sub, action:'export', detail:{ q:req.query, n:rows.length } });
}));
r.get('/audit', requireRole('auditor', 'admin'), ah(async (_q, res) => res.json(await Audit.find().sort({ at:-1 }).limit(200))));
r.get('/languages', ah(async (_q, res) => { const db = await LanguageCapability.find().lean(); res.json(db.length ? db : LANGUAGES); }));
r.patch('/languages/:code', requireRole('admin'), ah(async (req, res) => {          // no status above "planned" without a dated test record
  const { status, lastTested, testedAccents, limitations } = req.body;
  if (status && status !== 'planned' && !lastTested) throw httpError(400, 'A dated test record (lastTested) is required to raise a status.');
  res.json(await LanguageCapability.findOneAndUpdate({ code:req.params.code }, { status, lastTested, testedAccents, limitations }, { new:true })); }));
r.post('/languages/:code/test-runs', requireRole('admin'), ah(async (req, res) => res.json(await LanguageTestRun.create({ ...req.body, code:req.params.code }))));
r.get('/languages/:code/test-runs', ah(async (req, res) => res.json(await LanguageTestRun.find({ code:req.params.code }).sort({ at:-1 }))));
r.get('/dashboard', requireRole(), ah(async (req, res) => {
  const { role, sub, village } = req.user;
  const q = role === 'citizen' || role === 'volunteer'
    ? { citizenId: sub }
    : role === 'official'
      ? { village }
      : {};
  const [total, submitted, acknowledged, inProgress, resolved, recent] = await Promise.all([
    Complaint.countDocuments(q),
    Complaint.countDocuments({ ...q, status: 'submitted' }),
    Complaint.countDocuments({ ...q, status: 'acknowledged' }),
    Complaint.countDocuments({ ...q, status: 'in_progress' }),
    Complaint.countDocuments({ ...q, status: 'resolved' }),
    Complaint.find(q).sort({ createdAt: -1 }).limit(5).select('publicId category status village createdAt')
  ]);
  res.json({ total, submitted, acknowledged, inProgress, resolved, recent });
}));
export default r;
