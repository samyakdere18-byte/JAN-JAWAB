import { Router } from 'express'; import { Poll, Vote, Suggestion, RightsCard, Notification } from '../models.js'; import { requireRole } from '../auth.js'; import { ah, httpError } from '../lib/http.js';
const r = Router();
r.get('/polls', ah(async (_q, res) => { const polls = await Poll.find().lean();
  for (const p of polls) { const v = await Vote.aggregate([{ $match:{ pollId:p._id } }, { $group:{ _id:'$optionId', n:{ $sum:1 } } }]); p.tally = Object.fromEntries(v.map(x => [x._id, x.n])); }
  res.json({ polls, note:'Jan Sabha is a community poll, not a statutory Gram Sabha or a representative vote.' }); }));
r.post('/polls/:id/vote', requireRole(), ah(async (req, res) => {
  try { await Vote.create({ pollId:req.params.id, userId:req.user.sub, optionId:req.body.optionId }); res.json({ ok:true }); }
  catch (e) { throw e.code === 11000 ? httpError(409, 'You have already voted in this poll.') : e; } }));
r.get('/suggestions', ah(async (_q, res) => res.json(await Suggestion.find().sort({ createdAt:-1 }).limit(100).select('-authorId'))));
r.post('/suggestions', requireRole(), ah(async (req, res) => res.json(await Suggestion.create({ area:req.body.area, text:String(req.body.text || '').slice(0, 500), authorId:req.user.sub }))));
r.get('/rights', ah(async (_q, res) => res.json(await RightsCard.find())));
r.get('/notifications', requireRole(), ah(async (req, res) => res.json(await Notification.find({ userId:req.user.sub }).sort({ createdAt:-1 }).limit(50))));
r.post('/notifications/read', requireRole(), ah(async (req, res) => { await Notification.updateMany({ userId:req.user.sub }, { read:true }); res.json({ ok:true }); }));
export default r;
