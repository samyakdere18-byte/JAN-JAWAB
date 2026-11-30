import bcrypt from 'bcrypt';
import { Router } from 'express';
import { User } from '../models.js';
import { sign } from '../auth.js';
import { ah, httpError } from '../lib/http.js';

const r = Router();

// Real phone OTP needs an SMS provider. Prototype uses clearly marked demo accounts.
r.post('/otp', (_q, _s, next) => next(httpError(501, 'Phone OTP needs an SMS provider. Use account sign-in or a demo account.')));

r.post('/register', ah(async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 80);
  const email = String(req.body.email || '').trim().toLowerCase();
  const village = String(req.body.village || '').trim().slice(0, 80);
  const role = 'citizen';
  const password = String(req.body.password || '');
  if (name.length < 2) throw httpError(400, 'Enter your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, 'Enter a valid email address.');
  if (password.length < 8) throw httpError(400, 'Password must contain at least 8 characters.');
  if (await User.findOne({ email })) throw httpError(409, 'An account already exists with this email.');
  const u = await User.create({ name, email, village, role, passwordHash:await bcrypt.hash(password, 12), demo:false });
  const token = sign({ sub:String(u._id), role:u.role, name:u.name, village:u.village }, 8 * 3600);
  res.status(201).json({ token, user:{ name:u.name, role:u.role, village:u.village, demo:false } });
}));

r.post('/login', ah(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const u = await User.findOne({ email, demo:false });
  if (!u || !u.passwordHash || !(await bcrypt.compare(String(req.body.password || ''), u.passwordHash))) throw httpError(401, 'Email or password is incorrect.');
  const token = sign({ sub:String(u._id), role:u.role, name:u.name, village:u.village }, 8 * 3600);
  res.json({ token, user:{ name:u.name, role:u.role, village:u.village, demo:false } });
}));

r.post('/demo', ah(async (req, res) => {
  if (process.env.DEMO_MODE === 'false') throw httpError(403, 'Demo accounts are disabled.');
  const u = await User.findOne({ demo:true, role:req.body.role });
  if (!u) throw httpError(404, 'No such demo account. Run npm run seed.');
  res.json({ token:sign({ sub:String(u._id), role:u.role, name:u.name, village:u.village }, 8 * 3600), user:{ name:u.name, role:u.role, village:u.village, demo:true } });
}));

r.get('/me', (req, res) => res.json(req.user || null));
export default r;
