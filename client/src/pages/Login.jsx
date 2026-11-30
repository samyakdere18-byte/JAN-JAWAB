import { useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { useAuth } from '../auth.jsx';
export default function Login() { const { login, accountLogin, register, user, logout } = useAuth(), nav = useNavigate();
  const [mode, setMode] = useState('login'), [form, setForm] = useState({ name:'', email:'', password:'', village:'', role:'citizen' }), [error, setError] = useState(''), [loading, setLoading] = useState(false);
  const update = e => setForm({ ...form, [e.target.name]:e.target.value }), submit = async e => { e.preventEvent?.(); e.preventDefault(); setError(''); setLoading(true);
    try { if (mode === 'register') await register(form); else await accountLogin({ email:form.email, password:form.password }); nav('/dashboard'); } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, demoLogin = async role => { setError(''); setLoading(true);
    try { await login(role); nav(role === 'official' ? '/official' : role === 'auditor' || role === 'admin' ? '/audit' : '/dashboard'); } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  if (user) return (<section className="auth-page"><div className="auth-card"><span className="auth-mark">बो</span><p className="eyebrow">Active session</p><h2>Welcome, {user.name}</h2><p>{user.role} · {user.village || 'BolSakshi community'}</p><div className="row"><button className="go" onClick={() => nav('/dashboard')}>Open dashboard</button><button onClick={logout}>Sign out</button></div></div></section>);
  return (<section className="auth-page"><div className="auth-card"><span className="auth-mark">बो</span><p className="eyebrow">BolSakshi account</p><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="auth-lead">Use the platform as a citizen, public official or auditor.</p>
      <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button><button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <form className="auth-form" onSubmit={submit}>
        {mode === 'register' && <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required /></label>}
        <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 8 : 1} required /></label>
        {mode === 'register' && <><label>Village or ward<input name="village" value={form.village} onChange={update} placeholder="Demogaon" /></label><p className="auth-note">Official and auditor access requires a separately verified account.</p></>}
        <button className="auth-submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      </form>
      <div className="demo-divider"><span>or explore a demo role</span></div>
      <div className="demo-roles"><button onClick={() => demoLogin('citizen')}>Citizen</button><button onClick={() => demoLogin('official')}>Official</button><button onClick={() => demoLogin('auditor')}>Auditor</button></div>
    </div>
  </section>);
}
