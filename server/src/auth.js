import crypto from 'crypto';
import { httpError } from './lib/http.js';
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'); // random per boot if unset
const b64 = x => Buffer.from(x).toString('base64url');
const mac = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
export function sign(payload, ttl = 3600) {
  const h = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttl }));
  return `${h}.${body}.${mac(h + '.' + body)}`;
}
export function verify(token) {
  try {
    const [h, body, sig] = (token || '').split('.');
    if (!h || !body || !sig) return null;
    const good = Buffer.from(mac(h + '.' + body)), got = Buffer.from(sig);
    if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return Number.isFinite(p.exp) && p.exp * 1000 > Date.now() ? p : null;
  } catch {
    return null;
  }
}
export const optionalAuth = (req, _res, next) => { const m = /^Bearer (.+)$/.exec(req.headers.authorization || ''); req.user = m ? verify(m[1]) : null; next(); };
export const requireRole = (...roles) => (req, _res, next) =>
  !req.user ? next(httpError(401, 'Please sign in.')) : roles.length && !roles.includes(req.user.role) ? next(httpError(403, 'Not allowed for your role.')) : next();
