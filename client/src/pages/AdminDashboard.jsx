import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Building2, CheckCircle2, ClipboardList, ShieldAlert, Download } from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api('/complaints').catch(() => []), api('/audit').catch(() => [])])
      .then(([c, a]) => {
        setComplaints(Array.isArray(c) ? c : []);
        setAudit(Array.isArray(a) ? a : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const resolved = complaints.filter(c => c.status === 'resolved').length;
  const rate = complaints.length ? Math.round((resolved / complaints.length) * 100) : 0;

  const statusData = useMemo(() => {
    const labels = [
      ['submitted', 'Submitted'],
      ['acknowledged', 'Acknowledged'],
      ['in_progress', 'In progress'],
      ['resolved', 'Resolved'],
      ['rejected', 'Rejected'],
    ];
    return labels.map(([k, name]) => ({
      name,
      count: complaints.filter(c => c.status === k).length,
    }));
  }, [complaints]);

  const cards = [
    [ClipboardList, 'Total complaints', complaints.length, `${rate}% resolved`, 'var(--teal)', 'var(--teal-soft)'],
    [CheckCircle2, 'Resolved', resolved, 'Verified closures', 'var(--ok)', 'var(--ok-soft)'],
    [Building2, 'Audit entries', audit.length, 'Immutable log', 'var(--indigo)', 'var(--indigo-soft)'],
    [ShieldAlert, 'Escalations', audit.filter(a => a.action?.includes('escal')).length, 'Flagged events', 'var(--saffron)', 'var(--saffron-soft)'],
  ];

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading administration console…</p>
      </div>
    );
  }

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Administration</p>
          <h1>System accountability</h1>
          <p className="jj-page-sub">Monitor resolution rates, immutable audit entries, and privacy-safe public exports.</p>
        </div>
        <div className="jj-page-actions">
          <Link className="jj-btn jj-btn-accent" to="/audit">
            <Download size={16} /> Export reports
          </Link>
        </div>
      </div>

      <div className="jj-stat-grid">
        {cards.map(([Icon, label, value, sub, color, bg]) => (
          <article className="jj-stat-card" key={label}>
            <div className="jj-stat-top">
              <span className="jj-stat-icon" style={{ background: bg, color }}><Icon size={18} /></span>
            </div>
            <p>{label}</p>
            <div className="jj-stat-bottom">
              <strong>{value}</strong>
              <small>{sub}</small>
            </div>
          </article>
        ))}
      </div>

      <div className="jj-bento-grid">
        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Lifecycle distribution</p>
              <h2>Complaints by status</h2>
            </div>
          </div>
          <div className="jj-chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: 'var(--saffron-soft)' }}
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px' }}
                />
                <Bar dataKey="count" name="Complaints" fill="#d95f24" radius={[8, 8, 2, 2]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Transparency</p>
              <h2>Public summary</h2>
            </div>
          </div>
          <div className="jj-feed-row">
            <span className="jj-feed-icon tone-3"><CheckCircle2 size={17} /></span>
            <div className="jj-feed-meta">
              <strong>{rate}% resolution rate</strong>
              <small>Computed directly from active database records</small>
            </div>
          </div>
          <div className="jj-feed-row">
            <span className="jj-feed-icon tone-2"><ShieldAlert size={17} /></span>
            <div className="jj-feed-meta">
              <strong>{complaints.length} complaints recorded</strong>
              <small>Exports strip personal names and phone numbers</small>
            </div>
          </div>
          <div className="jj-feed-row">
            <span className="jj-feed-icon tone-1"><ClipboardList size={17} /></span>
            <div className="jj-feed-meta">
              <strong>{audit.length} audit actions</strong>
              <small>Append-only administrative trail</small>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
