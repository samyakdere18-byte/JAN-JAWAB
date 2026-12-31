import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Building2,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../auth.jsx';
import BrandMark from '../components/BrandMark.jsx';

const GREETINGS = [
  'Speak. Be heard.',
  'बोलें। सुनी जाए।',
  'बोला. ऐकू या.',
  'பேசுங்கள். கேட்கப்படும்.',
  'বলুন। শোনা হবে।',
];

export default function Login() {
  const { login, accountLogin, register, user, logout } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', village: '', role: 'citizen' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [greetIdx, setGreetIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setGreetIdx(i => (i + 1) % GREETINGS.length), 3200);
    return () => clearInterval(id);
  }, []);

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') await register(form);
      else await accountLogin({ email: form.email, password: form.password });
      nav('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async role => {
    setError('');
    setLoading(true);
    try {
      await login(role);
      nav(role === 'official' ? '/official' : role === 'auditor' || role === 'admin' ? '/audit' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <section className="jj-auth-shell" style={{ gridTemplateColumns: '1fr', maxWidth: 540 }}>
        <div className="jj-auth-form-pane" style={{ alignItems: 'center', textAlign: 'center' }}>
          <BrandMark size={54} />
          <p className="jj-kicker" style={{ marginTop: 14 }}>Active session</p>
          <h1>Welcome, {user.name}</h1>
          <p className="jj-auth-lead">
            <span className="jj-pill jj-pill-teal" style={{ marginRight: 6 }}>{user.role}</span>
            {user.village || 'JAN-JAWAB community'}
            {user.demo ? ' · demo account' : ''}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="jj-btn jj-btn-primary" onClick={() => nav('/dashboard')}>
              Open overview <ArrowRight size={16} />
            </button>
            <button type="button" className="jj-btn jj-btn-ghost" onClick={logout}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="jj-auth-shell">
      <aside className="jj-auth-visual">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandMark size={40} />
            <strong style={{ letterSpacing: '0.1em', fontFamily: 'var(--font-display)' }}>JAN-JAWAB</strong>
          </div>
          <div style={{ marginTop: 34 }}>
            <span className="jj-auth-greeting">{GREETINGS[greetIdx]}</span>
            <h2>Voice-first public accountability.</h2>
            <p>
              Sign in to report civic issues, track timelines, vote in Jan Sabha, or manage departmental workflows with read-back safety.
            </p>
          </div>
          <ul className="jj-auth-points">
            <li><CheckCircle2 size={16} color="#f6a96b" /> Multilingual voice &amp; text interaction</li>
            <li><CheckCircle2 size={16} color="#f6a96b" /> Separate, source-cited budget records</li>
            <li><CheckCircle2 size={16} color="#f6a96b" /> Privacy-preserving public maps &amp; exports</li>
          </ul>
        </div>
        <p style={{ fontSize: '0.75rem', opacity: 0.72, marginTop: 32 }}>
          Prototype platform · Fictional demo data available below
        </p>
      </aside>

      <div className="jj-auth-form-pane">
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="jj-auth-lead">Access JAN-JAWAB as a citizen, public official, or auditor.</p>

        <div className="jj-seg-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'is-active' : ''}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'is-active' : ''}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Create account
          </button>
        </div>

        {error && (
          <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 14 }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form className="jj-auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Full name
              <input name="name" value={form.name} onChange={update} autoComplete="name" placeholder="e.g. Asha Deshmukh" required />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <div className="jj-pw-wrap">
              <input
                name="password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={update}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={mode === 'register' ? 8 : 1}
                required
              />
              <button
                type="button"
                className="jj-pw-toggle"
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>
          {mode === 'register' && (
            <>
              <label>
                Village or ward
                <input name="village" value={form.village} onChange={update} placeholder="Demogaon" />
              </label>
              <p style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                Official and auditor access requires a separately verified account.
              </p>
            </>
          )}
          <button type="submit" className="jj-btn jj-btn-accent jj-btn-lg" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="jj-divider">or explore a demo role</div>

        <div className="jj-role-grid">
          <button type="button" className="jj-role-card" disabled={loading} onClick={() => demoLogin('citizen')}>
            <User size={18} style={{ color: 'var(--teal)' }} />
            <strong>Citizen</strong>
            <small>Report &amp; track</small>
          </button>
          <button type="button" className="jj-role-card" disabled={loading} onClick={() => demoLogin('official')}>
            <Building2 size={18} style={{ color: 'var(--saffron)' }} />
            <strong>Official</strong>
            <small>Action desk</small>
          </button>
          <button type="button" className="jj-role-card" disabled={loading} onClick={() => demoLogin('auditor')}>
            <ShieldCheck size={18} style={{ color: 'var(--indigo)' }} />
            <strong>Auditor</strong>
            <small>Logs &amp; exports</small>
          </button>
        </div>
      </div>
    </section>
  );
}
