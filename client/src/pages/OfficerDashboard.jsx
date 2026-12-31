import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AlertTriangle, ClipboardCheck, Clock3, UserRoundCheck, ArrowUpRight, Building2, ChevronRight } from 'lucide-react';
import { api } from '../api';

export default function OfficerDashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/complaints')
      .then(r => setRows(Array.isArray(r) ? r : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  const pending = rows.filter(r => r.status === 'submitted' || r.status === 'acknowledged').length;
  const progress = rows.filter(r => r.status === 'in_progress').length;
  const resolved = rows.filter(r => r.status === 'resolved').length;

  const byCategory = useMemo(() => {
    const map = {};
    rows.forEach(r => {
      const k = r.category || 'other';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count,
    }));
  }, [rows]);

  const cards = [
    ['Assigned complaints', rows.length, AlertTriangle, 'var(--teal)', 'var(--teal-soft)'],
    ['Needs attention', pending, Clock3, 'var(--warn)', 'var(--warn-soft)'],
    ['In progress', progress, UserRoundCheck, 'var(--info)', 'var(--info-soft)'],
    ['Resolved', resolved, ClipboardCheck, 'var(--ok)', 'var(--ok-soft)'],
  ];

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading department workspace…</p>
      </div>
    );
  }

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Department workspace</p>
          <h1>Complaint operations</h1>
          <p className="jj-page-sub">Monitor jurisdiction queues, inspect categories, and jump straight to the official action desk.</p>
        </div>
        <div className="jj-page-actions">
          <Link className="jj-btn jj-btn-ghost" to="/audit">Audit ledger</Link>
          <Link className="jj-btn jj-btn-primary" to="/official">
            <Building2 size={16} /> Open official desk
          </Link>
        </div>
      </div>

      <div className="jj-stat-grid">
        {cards.map(([label, value, Icon, color, bg]) => (
          <article className="jj-stat-card" key={label}>
            <div className="jj-stat-top">
              <span className="jj-stat-icon" style={{ background: bg, color }}><Icon size={18} /></span>
              <ArrowUpRight size={14} style={{ color: 'var(--faint)' }} />
            </div>
            <p>{label}</p>
            <div className="jj-stat-bottom">
              <strong>{value}</strong>
              <small>Live count</small>
            </div>
          </article>
        ))}
      </div>

      <div className="jj-bento-grid">
        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Department breakdown</p>
              <h2>Complaints by category</h2>
            </div>
          </div>
          {byCategory.length ? (
            <div className="jj-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: 'var(--teal-soft)' }}
                    contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px' }}
                  />
                  <Bar dataKey="count" name="Complaints" fill="#0f5c52" radius={[8, 8, 2, 2]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="jj-empty-box"><p>No assigned complaints in this jurisdiction yet.</p></div>
          )}
        </article>

        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Action queue</p>
              <h2>Requires review</h2>
            </div>
            <Link className="jj-panel-link" to="/official">Act <ChevronRight size={14} /></Link>
          </div>
          {rows.length ? (
            rows.slice(0, 6).map((r, i) => (
              <Link className="jj-feed-row" to="/official" key={r.publicId || i}>
                <span className={`jj-feed-icon tone-${i % 4}`}><AlertTriangle size={16} /></span>
                <div className="jj-feed-meta">
                  <strong className="jj-mono">{r.publicId}</strong>
                  <small>{r.category} · {(r.status || 'submitted').replace('_', ' ')}</small>
                </div>
                <span className={`jj-pill status-${r.status}`}>{(r.status || '').replace('_', ' ')}</span>
              </Link>
            ))
          ) : (
            <div className="jj-empty-box"><p>No assigned complaints available.</p></div>
          )}
        </article>
      </div>
    </section>
  );
}
