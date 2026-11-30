import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

export default function Reports() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');

  const load = () => api('/complaints').then(setRows).catch(e => setErr(e.message));

  useEffect(() => {
    if (user) {
      load();
      api('/notifications').then(setNotifications).catch(() => {});
      api('/dashboard').then(setDashboard).catch(() => {});
    }
  }, [user]);

  if (!user) return (
    <section className="jj-empty-page">
      <div className="jj-empty-illustration"><span>JJ</span><i/><i/><i/></div>
      <p className="jj-kicker">Complaint history</p>
      <h1>Track your voice complaints</h1>
      <p>Sign in to see your complaint timeline, department updates and resolution status.</p>
      <div className="jj-empty-actions"><Link className="jj-primary" to="/login">Create or sign in</Link><Link className="jj-outline" to="/">Raise a complaint</Link></div>
    </section>
  );

  const unread = notifications.filter(x => !x.read).length;
  const visible = rows?.filter(c => filter === 'all' || c.status === filter) || [];
  const stats = [
    ['All', dashboard?.total || 0, 'all'],
    ['Submitted', dashboard?.submitted || 0, 'submitted'],
    ['In progress', dashboard?.inProgress || 0, 'in_progress'],
    ['Resolved', dashboard?.resolved || 0, 'resolved']
  ];

  return (
    <section>
      <div className="bar"><div><p className="pill">Personal dashboard</p><h2>My reports</h2></div>{unread > 0 && <button onClick={() => api('/notifications/read', { method:'POST' }).then(() => setNotifications(x => x.map(n => ({ ...n, read:true }))))}>{unread} new updates</button>}</div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="stats-grid">
        {stats.map(([label, value, key]) => <button className={`stat-card${filter === key ? ' active' : ''}`} key={key} onClick={() => setFilter(key)}><strong>{value}</strong><span>{label}</span></button>)}
      </div>
      {notifications.filter(x => !x.read).slice(0, 2).map(n => <p className="note" key={n._id || n.ref}>{n.message}</p>)}
      {rows?.length === 0 && <div className="card"><h3>No reports yet</h3><p>Go to Speak and describe a local problem.</p><Link to="/">Start a report</Link></div>}
      {visible.map(c => (
        <article key={c.publicId} className="card report-card">
          <div className="report-heading"><h3 dir="ltr">{c.publicId}</h3><span className={`pill status-${c.status}`}>{c.status.replace('_', ' ')}</span></div>
          <p>{c.originalText}</p>
          <ol className="tl">{c.events.map((e, i) => <li key={i}>{new Date(e.at).toLocaleDateString()} · {e.status}{e.note ? ': ' + e.note : ''}</li>)}</ol>
          <div className="row"><button onClick={() => api(`/complaints/${c.publicId}/support`, { method:'POST' }).then(load)}>Support · {c.supporters?.length || 0}</button></div>
        </article>
      ))}
    </section>
  );
}
