import { VoiceSession, Draft, Project, Financial, Place, Complaint, Notification, RightsCard, LanguageCapability, DocPage, Doc } from '../models.js';
import { understand } from '../nlu.js'; import { t } from '../templates.js'; import { findPlaces } from '../lib/gazetteer.js';
import { findFigures } from '../lib/docverify.js'; import { flagRepeats } from '../lib/risk.js';
import { confirmDraft, spokenId, NOTICE } from './complaints.js';
const rupees = p => '₹' + (p / 100).toLocaleString('en-IN');
const NAV = { reports:'/reports', map:'/near-me', projects:'/projects', rights:'/rights', languages:'/languages' };
// Handlers are fixed code. The model only classifies; it never writes data or figures.
export async function handleTurn({ body, user }) {
  const { text = '', language = 'mr', choice } = body;
  let s = body.sessionId ? await VoiceSession.findById(body.sessionId).catch(() => null) : null;
  if (!s) s = await VoiceSession.create({ userId:user?.sub, language });
  s.language = language; s.expiresAt = new Date(Date.now() + 15 * 60e3);
  const ctx = s.context || {}, out = (key, vars, extra = {}) => ({ ...t(language, key, vars), sessionId:s._id, ...extra });
  const save = async () => { s.context = { ...ctx }; s.markModified('context'); await s.save(); };
  const cap = await LanguageCapability.findOne({ code:language }).lean();

  if (choice?.placeId && ctx.draftId) {                                           // tapped a clarification option
    const p = await Place.findById(choice.placeId), d = await Draft.findById(ctx.draftId);
    if (p && d) { d.fields = { ...d.fields, placeId:p._id, village:p.names.get('en'), coordinates:p.location?.coordinates }; d.version++; d.markModified('fields'); await d.save();
      return out('readback', { text:d.fields.text, place:d.fields.village }, { intent:'report_issue', draft:{ id:d._id, version:d.version }, awaitingConfirmation:true }); }
  }
  const u = await understand(text);
  switch (u.intent) {
    case 'confirm': {
      if (!ctx.draftId) return out('unknown', {}, { intent:'unknown' });
      if (cap?.status !== 'full') return out('tapConfirm', {}, { intent:'confirm', awaitingConfirmation:true }); // tap-only until a native speaker verifies yes/no
      const d = await Draft.findById(ctx.draftId), r = await confirmDraft({ draftId:d._id, version:d.version, key:`voice-${d._id}-${d.version}`, actor:user });
      delete ctx.draftId; await save(); return out('saved', { id:r.spoken }, { intent:'confirm', complaintId:r.publicId, notice:NOTICE });
    }
    case 'cancel': if (ctx.draftId) { await Draft.deleteOne({ _id:ctx.draftId }); delete ctx.draftId; await save(); } return out('unknown', {}, { intent:'cancel', text:'Cancelled. Nothing was saved.', textLang:'en' });
    case 'report_issue': case 'correct': case 'unknown': {
      if (u.intent === 'unknown' && !ctx.draftId) return out('unknown', {}, { intent:'unknown' });
      const places = await Place.find({ type:'village' }), matches = findPlaces(text, places);
      let d = ctx.draftId ? await Draft.findById(ctx.draftId) : null;
      if (!d) d = await Draft.create({ sessionId:String(s._id), userId:user?.sub, fields:{ language } });
      else { d.version++; }
      d.fields = { ...d.fields, text:text || d.fields.text, category:u.category };
      if (matches.length === 1) d.fields = { ...d.fields, placeId:matches[0]._id, village:matches[0].names.get('en'), coordinates:matches[0].location?.coordinates };
      d.markModified('fields'); await d.save(); ctx.draftId = String(d._id); await save();
      if (!d.fields.placeId) { const opts = matches.length > 1 ? matches : places.slice(0, 6);
        return out('askPlace', {}, { intent:'report_issue', draft:{ id:d._id, version:d.version }, options:opts.map(p => ({ placeId:p._id, label:[...p.names.values()].join(' / ') })) }); }
      return out('readback', { text:d.fields.text, place:d.fields.village }, { intent:'report_issue', draft:{ id:d._id, version:d.version }, awaitingConfirmation:true });
    }
    case 'track_complaint': {
      if (!user) return out('login', {}, { intent:u.intent, navigate:'/login' });
      const c = await Complaint.findOne({ citizenId:user.sub }).sort({ createdAt:-1 });
      return c ? out('unknown', {}, { intent:u.intent, text:`Complaint ${spokenId(c.publicId)} is ${c.status}. Last update: ${c.events.at(-1)?.note || c.events.at(-1)?.status}.`, textLang:'en' }) : out('notFound', {}, { intent:u.intent });
    }
    case 'ask_budget': case 'ask_project_status': case 'explain_document': {
      const projects = await Project.find(), named = projects.filter(p => text.toLowerCase().includes(p.village?.toLowerCase() || '\0'));
      const p = projects.find(x => String(x._id) === ctx.projectId) || (named.length === 1 ? named[0] : projects.length === 1 ? projects[0] : null);
      if (!p) return out('unknown', {}, { intent:u.intent, text:'Which project do you mean?', textLang:'en', options:projects.slice(0, 6).map(x => ({ projectId:x._id, label:x.title })) });
      ctx.projectId = String(p._id); await save();
      if (u.intent === 'ask_project_status') return p.recordedDelayReason ? out('unknown', {}, { intent:u.intent, text:`Recorded reason: ${p.recordedDelayReason}`, textLang:'en', provenance:'official' }) : out('notRecorded', {}, { intent:u.intent });
      const docs = await Doc.find({ projectId:p._id }), pages = await DocPage.find({ documentId:{ $in:docs.map(d => d._id) } }).sort({ page:1 }).lean();
      const figs = findFigures(pages, text); const recs = await Financial.find({ projectId:p._id, verification:'verified' });
      const rows = figs.length ? figs.map(f => ({ ...f, document:docs.find(d => String(d._id) === String(pages.find(x => x.page === f.page)?.documentId))?.title })) : recs.map(r => ({ type:r.type, amountPaise:r.amountPaise, page:r.page, document:r.documentTitle, line:r.sourceLine }));
      if (!rows.length) return out('noFigure', {}, { intent:u.intent });
      const first = rows[0];   // if the question names no type ("allocated"), every type is shown in sources
      return out('figure', { type:first.type, amount:rupees(first.amountPaise), doc:first.document, page:first.page }, { intent:u.intent,
        sources:rows.map(r => ({ type:r.type, amount:rupees(r.amountPaise), document:r.document, page:r.page, line:r.line, provenance:'public_document' })) });
    }
    case 'find_projects': { const ps = await Project.find().limit(3); ctx.projectId = ps[0] ? String(ps[0]._id) : undefined; await save();
      return out('unknown', {}, { intent:u.intent, text:ps.length ? 'Nearby projects: ' + ps.map(p => p.title).join('; ') : 'No projects found.', textLang:'en', navigate:'/near-me' }); }
    case 'ask_rights': { const cards = await RightsCard.find(), c = cards.find(x => x.keywords.some(k => text.toLowerCase().includes(k)));
      return c ? out('unknown', {}, { intent:u.intent, text:c.text.get(language) || c.text.get('en'), textLang:c.text.get(language) ? language : 'en', sources:[{ document:c.source, line:`Reviewed ${c.reviewedOn?.toISOString().slice(0, 10)}`, provenance:'official' }] }) : out('notFound', {}, { intent:u.intent }); }
    case 'find_patterns': { const cs = await Complaint.find({ 'location.coordinates':{ $exists:true } }), hits = flagRepeats(cs.map(c => ({ id:String(c._id), category:c.category, coordinates:c.location.coordinates, createdAt:c.createdAt, duplicateOf:c.duplicateOf })));
      return out('unknown', {}, { intent:u.intent, text:hits.length ? `${hits.length} repeated problem spot(s). Rule: ${hits[0].rule}.` : 'No repeated spots under the current rule.', textLang:'en', provenance:'ai_analysis', navigate:'/near-me' }); }
    case 'notifications': { if (!user) return out('login', {}, { navigate:'/login' }); const ns = await Notification.find({ userId:user.sub, read:false }); await Notification.updateMany({ userId:user.sub, read:false }, { read:true });
      return out('unknown', {}, { intent:u.intent, text:ns.length ? ns.map(n => n.message).join(' ') : 'No new updates.', textLang:'en' }); }
    case 'navigate': { const k = Object.keys(NAV).find(k => text.toLowerCase().includes(k)); return out('unknown', {}, { intent:u.intent, navigate:NAV[k], text:'Opening.', textLang:'en' }); }
    case 'participate': return out('unknown', {}, { intent:u.intent, navigate:'/jan-sabha', text:'Opening Jan Sabha. Suggestions here are not a statutory Gram Sabha vote.', textLang:'en' });
    case 'export': return out('unknown', {}, { intent:u.intent, navigate:'/auditor', text:'Choose filters and tap Download. Personal data is removed.', textLang:'en' });
    default: return out('unknown', {}, { intent:'unknown' });
  }
}
