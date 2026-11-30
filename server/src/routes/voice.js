import { Router } from 'express'; import multer from 'multer';
import { ah, httpError } from '../lib/http.js'; import { handleTurn } from '../services/turn.js'; import { transcribe, synthesize } from '../speech.js';
const r = Router(), upload = multer({ storage:multer.memoryStorage(), limits:{ fileSize:2 * 1024 * 1024 } }); // audio stays in memory, never written to disk
r.post('/transcribe', upload.single('audio'), ah(async (req, res) => {
  if (!req.file) throw httpError(400, 'No audio received.');
  try { res.json(await transcribe(req.file.buffer, req.body.language || 'mr')); }
  catch { res.status(503).json({ error:'Speech recognition is unavailable for this language right now. Please type instead.', fallback:'text' }); }
}));
r.post('/speak', ah(async (req, res) => res.json(await synthesize(req.body.text || '', req.body.language || 'mr'))));
r.post('/turns', ah(async (req, res) => res.json(await handleTurn({ body:req.body, user:req.user }))));
export default r;
