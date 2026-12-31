import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  Bell,
  Copy,
  Check,
  ThumbsUp,
  MapPin,
  Calendar,
  AlertTriangle,
  ClipboardList,
  LogIn,
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth.jsx';
import BrandMark from '../components/BrandMark.jsx';

export default function Reports() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const load = () =>
    api('/complaints')
      .then(list => setRows(Array.isArray(list) ? list : []))
      .catch(e => setErr(e.message));

  useEffect(() => {
    if (user) {
      load();
      api('/notifications').then(list => setNotifications(Array.isArray(list) ? list : [])).catch(() => {});
      api('/dashboard').then(setDashboard).catch(() => {});
    }
  }, [user]);

  const copyId = async id => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {}
  };

  if (!user) {
    return (
      <section className="jj-empty-page">
        <div className="jj-empty-seal">
          <BrandMark size={56} />
        </div>
        <p className="jj-kicker">Complaint history</p>
        <h1>Track your voice complaints</h1>
        <p>Sign in to follow complaint reference IDs, department status notes, and full timestamped timelines.</p>
        <div className="jj-empty-actions">
          <Link className="jj-btn jj-btn-primary jj-btn-lg" to="/login">
            <LogIn size={17} /> Sign in or create account
          </Link>
          <Link className="jj-btn jj-btn-ghost jj-btn-lg" to="/">
            <Mic size={17} /> Raise a complaint
          </Link>
        </div>
      </section>
    );
  }

  const list = rows || [];
  const unread = notifications.filter(x => !x.read).length;
  const visible = list.filter(c => filter === 'all' || c.status === filter);
  const countOf = key => (key === 'all' ? dashboard?.total ?? list.length : list.filter(c => c.status === key).length);

  const filters = [
    ['all', 'All'],
    ['submitted', 'Submitted'],
    ['acknowledged', 'Acknowledged'],
    ['in_progress', 'In progress'],
    ['resolved', 'Resolved'],
  ];

  return (
    <section className="jj-page jj-page-narrow">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Personal tracker</p>
          <h1>My complaints</h1>
          <p className="jj-page-sub">Follow every citizen report from submission through official action and closure.</p>
        </div>
        <div className="jj-page-actions">
          {unread > 0 && (
            <button
              type="button"
              className="jj-btn jj-btn-ghost"
              onClick={() =>
                api('/notifications/read', { method: 'POST' })
                  .then(() => setNotifications(x => x.map(n => ({ ...n, read: true }))))
                  .catch(() => {})
              }
            >
              <Bell size={16} /> Mark {unread} read
            </button>
          )}
          <Link className="jj-btn jj-btn-accent" to="/">
            <Mic size={16} /> New complaint
          </Link>
        </div>
      </div>

      {err && (
        <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertTriangle size={17} />
          <span>{err}</span>
        </div>
      )}

      {notifications.filter(x => !x.read).slice(0, 2).map(n => (
        <div className="jj-callout is-ok" key={n._id || n.ref} style={{ marginBottom: 12 }}>
          <Bell size={16} />
          <span>{n.message}</span>
        </div>
      ))}

      <div className="jj-filter-pills" role="tablist" aria-label="Filter complaints by status">
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`jj-filter-pill${filter === key ? ' is-active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {label} <b>{countOf(key)}</b>
          </button>
        ))}
      </div>

      {rows === null && !err && (
        <div className="jj-loader" role="status">
          <span className="jj-spinner" />
          <p>Loading your complaints…</p>
        </div>
      )}

      {rows && visible.length === 0 && (
        <div className="jj-panel jj-empty-box" style={{ minHeight: 260 }}>
          <ClipboardList size={30} style={{ color: 'var(--teal)' }} />
          <h3>{list.length === 0 ? 'No complaints yet' : 'No matches for this filter'}</h3>
          <p>
            {list.length === 0
              ? 'Use the voice assistant to describe a local issue and receive a trackable reference ID.'
              : 'Switch back to All to see your complete complaint history.'}
          </p>
          {list.length === 0 ? (
            <Link className="jj-btn jj-btn-accent" to="/">
              <Mic size={16} /> Start a voice complaint
            </Link>
          ) : (
            <button type="button" className="jj-btn jj-btn-ghost" onClick={() => setFilter('all')}>
              Show all complaints
            </button>
          )}
        </div>
      )}

      <div className="jj-report-list">
        {visible.map(c => (
          <article key={c.publicId} className="jj-report-card">
            <div className="jj-report-top">
              <div className="jj-report-id-group">
                <strong className="jj-report-id" dir="ltr">{c.publicId}</strong>
                <button
                  type="button"
                  className="jj-icon-btn"
                  style={{ width: 30, height: 30 }}
                  onClick={() => copyId(c.publicId)}
                  aria-label={`Copy ID ${c.publicId}`}
                >
                  {copiedId === c.publicId ? <Check size={14} style={{ color: 'var(--ok)' }} /> : <Copy size={14} />}
                </button>
                {c.category && <span className="jj-pill">{c.category}</span>}
              </div>
              <span className={`jj-pill status-${c.status}`}>{(c.status || 'submitted').replace('_', ' ')}</span>
            </div>

            <p className="jj-report-text">{c.originalText}</p>

            <div className="jj-report-meta">
              {c.village && (
                <span>
                  <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {c.village}
                </span>
              )}
              {c.createdAt && (
                <span>
                  <Calendar size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              )}
              {c.provenance && <span className="jj-pill jj-pill-indigo">{c.provenance}</span>}
            </div>

            {c.events?.length > 0 && (
              <ol className="jj-timeline">
                {c.events.map((e, i) => (
                  <li key={i}>
                    <small>{new Date(e.at).toLocaleDateString()}</small>
                    <strong>{(e.status || '').replace('_', ' ')}</strong>
                    {e.note ? ` — ${e.note}` : ''}
                  </li>
                ))}
              </ol>
            )}

            <div className="jj-report-foot">
              <button
                type="button"
                className="jj-btn jj-btn-ghost jj-btn-sm"
                onClick={() => api(`/complaints/${c.publicId}/support`, { method: 'POST' }).then(load).catch(() => {})}
              >
                <ThumbsUp size={14} /> Support · <span className="jj-mono">{c.supporters?.length || 0}</span>
              </button>
              <Link className="jj-panel-link" to="/near-me">
                View Civic Pulse →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
