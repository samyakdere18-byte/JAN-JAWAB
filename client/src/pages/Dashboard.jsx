import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [map, setMap] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([api('/dashboard'), api('/projects'), api('/map')])
      .then(([d, p, m]) => { setData(d); setProjects(p); setMap(m); })
      .catch(e => setError(e.message));
  }, [user]);

  if (!user) return <section className="dashboard-empty"><h1>Your civic workspace</h1><p>Sign in to see reports, projects and stakeholder tools.</p><Link className="primary-link" to="/login">Create an account</Link></section>;

  const roleLabel = user.role === 'official' ? 'Government workspace' : user.role === 'auditor' || user.role === 'admin' ? 'Accountability workspace' : 'Citizen workspace';
  const stats = [
    { label:'Total reports', value:data?.total || 0, change:'+ demo activity', icon:'▤', tone:'violet' },
    { label:'In progress', value:data?.inProgress || 0, change:'Active cases', icon:'↗', tone:'blue' },
    { label:'Resolved', value:data?.resolved || 0, change:'Verified closure', icon:'✓', tone:'green' },
    { label:'Public projects', value:projects.length, change:'In this area', icon:'◫', tone:'gold' }
  ];

  return (
    <section className="stake-dashboard">
      <div className="dash-heading"><div><p className="eyebrow">{roleLabel}</p><h1>Good morning, {user.name?.split(' ')[0] || 'citizen'}</h1><p>Here is the latest state of public works in your community.</p></div><div className="dash-tools"><button className="icon-tool" title="Notifications">♧</button><Link to="/reports" className="icon-tool" title="My reports">▤</Link><span className="dash-avatar">{user.name?.charAt(0) || 'U'}</span></div></div>
      {error && <p className="err">{error}</p>}
      <div className="dashboard-grid">
        <article className="dash-main">
          <div className="dash-card-heading"><div><p>Community activity</p><h2>Civic report activity</h2></div><select aria-label="Time range"><option>Last 30 days</option><option>Last 90 days</option></select></div>
          <div className="metric-row">{stats.map(s => <div className="metric-card" key={s.label}><div className={`metric-icon ${s.tone}`}>{s.icon}</div><span>{s.label}</span><strong>{s.value}</strong><small>{s.change}</small></div>)}</div>
          <div className="activity-chart" aria-label="Community activity chart"><div className="chart-labels"><span>16</span><span>12</span><span>8</span><span>4</span><span>0</span></div><div className="chart-canvas"><svg viewBox="0 0 700 220" preserveAspectRatio="none" role="img"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7867d8" stopOpacity=".22"/><stop offset="1" stopColor="#7867d8" stopOpacity="0"/></linearGradient></defs><path d="M0 168 C70 145,90 110,145 126 S225 180,285 150 S365 95,425 112 S500 158,555 116 S640 45,700 70 L700 220 L0 220 Z" fill="url(#area)"/><path d="M0 168 C70 145,90 110,145 126 S225 180,285 150 S365 95,425 112 S500 158,555 116 S640 45,700 70" fill="none" stroke="#7867d8" strokeWidth="5" strokeLinecap="round"/><circle cx="425" cy="112" r="7" fill="#fff" stroke="#7867d8" strokeWidth="4"/></svg><div className="chart-days"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div>
        </article>

        <aside className="dash-side">
          <article className="priority-card"><div className="dash-card-heading"><div><p>Community</p><h3>Priority issues</h3></div><button>Week⌄</button></div>{(map?.spots || []).slice(0,4).map((s,i) => <div className="priority-row" key={i}><span className={`priority-glyph p${i}`}>{['R','W','D','L'][i]}</span><div><strong>{s.category || ['Road repairs','Water supply','Drainage','Streetlights'][i]}</strong><small>{s.count || i+2} recurring reports</small></div><b>{72-i*11}%</b></div>)}</article>

          <article className="work-card"><div className="dash-card-heading"><div><p>Upcoming</p><h3>Public work updates</h3></div></div>{projects.slice(0,4).map((p,i) => <Link className="work-row" key={p._id} to="/projects"><span className={`work-thumb w${i}`} /> <div><strong>{p.title}</strong><small>{p.village || 'Demogaon'} · {p.status}</small></div><b>›</b></Link>)}</article>
        </aside>

        <article className="recent-card"><div className="dash-card-heading"><div><p>Recent activity</p><h2>Latest reports</h2></div><Link to="/reports">View all →</Link></div>{data?.recent?.length ? data.recent.map(r => <div className="recent-row" key={r.publicId}><span className="recent-icon">{String(r.category || 'C').charAt(0).toUpperCase()}</span><div><strong>{r.publicId}</strong><small>{r.category} · {r.village || 'Community report'}</small></div><span className={`state state-${r.status}`}>{r.status?.replace('_',' ')}</span></div>) : <p className="hints">No recent reports available.</p>}</article>

        {(user.role === 'auditor' || user.role === 'admin' || user.role === 'official') && <article className="report-launch"><div><p>Report generation</p><h2>Turn civic data into evidence</h2><small>Create CSV or printable reports with source and verification details.</small></div><Link to="/audit">Generate report ↗</Link></article>}
      </div>
    </section>
  );
}
