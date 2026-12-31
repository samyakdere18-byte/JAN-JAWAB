import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ClipboardList,
  Mic,
  MapPin,
  ChevronRight,
  Plus,
  Landmark,
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

const PIE_COLORS = ['#0f5c52', '#d95f24', '#2c4287', '#b46d0c', '#1b7a56'];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      api('/dashboard').catch(() => null),
      api('/projects').catch(() => {
        if (alive) setOffline(true);
        return [];
      }),
      api('/complaints').catch(() => []),
    ])
      .then(([d, p, c]) => {
        if (!alive) return;
        setDashboard(d);
        setProjects(Array.isArray(p) ? p : []);
        setComplaints(Array.isArray(c) ? c : []);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [user]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const stats = [
    {
      label: 'Total complaints',
      value: dashboard?.total ?? complaints.length,
      note: user ? 'Your scope' : 'Sign in for personal list',
      icon: ClipboardList,
      color: 'var(--teal)',
      bg: 'var(--teal-soft)',
    },
    {
      label: 'Resolved',
      value: dashboard?.resolved ?? complaints.filter(c => c.status === 'resolved').length,
      note: 'Closed with record',
      icon: CheckCircle2,
      color: 'var(--ok)',
      bg: 'var(--ok-soft)',
    },
    {
      label: 'In progress',
      value: dashboard?.inProgress ?? complaints.filter(c => c.status === 'in_progress').length,
      note: 'Department action',
      icon: Clock3,
      color: 'var(--info)',
      bg: 'var(--info-soft)',
    },
    {
      label: 'Pending review',
      value: dashboard?.submitted ?? complaints.filter(c => c.status === 'submitted').length,
      note: 'Awaiting acknowledgement',
      icon: AlertCircle,
      color: 'var(--saffron)',
      bg: 'var(--saffron-soft)',
    },
  ];

  // Derive real 7-day activity chart from fetched complaints
  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString(undefined, { weekday: 'short' });
      const dayItems = complaints.filter(c => c.createdAt && String(c.createdAt).slice(0, 10) === key);
      days.push({
        day: label,
        complaints: dayItems.length,
        resolved: dayItems.filter(c => c.status === 'resolved').length,
      });
    }
    return days;
  }, [complaints]);

  const pieData = useMemo(() => {
    const map = {};
    complaints.forEach(c => {
      const k = (c.category || 'other').toLowerCase();
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([name, value], idx) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
  }, [complaints]);

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Preparing your civic overview…</p>
      </div>
    );
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Citizen overview · {today}</p>
          <h1>
            {greeting}, {user?.name?.split(' ')[0] || 'Citizen'}
          </h1>
          <p className="jj-page-sub">
            Track local complaints, explore sanctioned public projects, and stay updated with verified timelines.
          </p>
        </div>
        <div className="jj-page-actions">
          <Link className="jj-btn jj-btn-ghost" to="/near-me">
            <MapPin size={16} /> Civic pulse
          </Link>
          <Link className="jj-btn jj-btn-accent" to="/">
            <Plus size={17} /> Raise complaint
          </Link>
        </div>
      </div>

      {offline && (
        <div className="jj-callout is-warn" style={{ marginBottom: 16 }}>
          <AlertCircle size={17} />
          <span>
            Live server records could not be reached right now. Start the backend server to view real complaints and project passports.
          </span>
        </div>
      )}

      <div className="jj-stat-grid">
        {stats.map(({ label, value, note, icon: Icon, color, bg }) => (
          <article className="jj-stat-card" key={label}>
            <div className="jj-stat-top">
              <span className="jj-stat-icon" style={{ background: bg, color }}>
                <Icon size={18} />
              </span>
              <ArrowUpRight size={15} style={{ color: 'var(--faint)' }} />
            </div>
            <p>{label}</p>
            <div className="jj-stat-bottom">
              <strong>{value}</strong>
              <small>{note}</small>
            </div>
          </article>
        ))}
      </div>

      <div className="jj-bento-grid">
        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Complaint activity</p>
              <h2>Last 7 days</h2>
            </div>
            <span className="jj-pill jj-pill-teal">Live records</span>
          </div>
          {complaints.length ? (
            <div className="jj-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="jjTealArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0f5c52" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0f5c52" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: '12px',
                      boxShadow: 'var(--shadow-md)',
                    }}
                  />
                  <Area type="monotone" dataKey="complaints" name="Submitted" stroke="#0f5c52" strokeWidth={2.5} fill="url(#jjTealArea)" />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#d95f24" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="jj-empty-box">
              <Mic size={26} style={{ color: 'var(--saffron)' }} />
              <h3>No complaint trend yet</h3>
              <p>Once complaints are recorded for your account, daily submission and resolution counts appear here.</p>
              <Link className="jj-btn jj-btn-primary jj-btn-sm" to="/">
                Open voice assistant
              </Link>
            </div>
          )}
        </article>

        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Departments</p>
              <h2>Category mix</h2>
            </div>
            <Link className="jj-panel-link" to="/reports">
              Details <ChevronRight size={14} />
            </Link>
          </div>
          {pieData.length ? (
            <>
              <div className="jj-pie-box">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={56} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                      {pieData.map(x => (
                        <Cell key={x.name} fill={x.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'var(--surface)',
                        border: '1px solid var(--line)',
                        borderRadius: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="jj-pie-center">
                  <strong>{complaints.length}</strong>
                  <small>{complaints.length === 1 ? 'report' : 'reports'}</small>
                </div>
              </div>
              <div className="jj-legend-grid">
                {pieData.map(x => (
                  <span className="jj-legend-item" key={x.name}>
                    <i style={{ background: x.color }} /> {x.name} <b>{x.value}</b>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="jj-empty-box">
              <ClipboardList size={24} />
              <h3>No category data</h3>
              <p>{user ? 'Submit a complaint to see category breakdown.' : 'Sign in to view your complaint categories.'}</p>
            </div>
          )}
        </article>

        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Recent activity</p>
              <h2>Latest complaints</h2>
            </div>
            <Link className="jj-panel-link" to="/reports">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {complaints.length ? (
            complaints.slice(0, 5).map((c, i) => (
              <div className="jj-feed-row" key={c.publicId || i}>
                <span className={`jj-feed-icon tone-${i % 4}`}>
                  <AlertCircle size={17} />
                </span>
                <div className="jj-feed-meta">
                  <strong className="jj-mono">{c.publicId}</strong>
                  <small>{c.originalText || c.category || 'Civic report'}</small>
                </div>
                <span className={`jj-pill status-${c.status || 'submitted'}`}>
                  {(c.status || 'submitted').replace('_', ' ')}
                </span>
              </div>
            ))
          ) : (
            <div className="jj-empty-box">
              <Mic size={24} style={{ color: 'var(--teal)' }} />
              <h3>Start with your voice</h3>
              <p>Explain an issue once. JAN-JAWAB drafts the complaint and asks you to confirm before saving.</p>
              <Link className="jj-btn jj-btn-accent jj-btn-sm" to="/">
                Speak now
              </Link>
            </div>
          )}
        </article>

        <article className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Public records</p>
              <h2>Project passports</h2>
            </div>
            <Link className="jj-panel-link" to="/projects">
              Explore <ChevronRight size={14} />
            </Link>
          </div>
          {projects.length ? (
            projects.slice(0, 4).map((p, i) => (
              <Link className="jj-feed-row" to="/projects" key={p._id || i}>
                <span className={`jj-feed-icon tone-${(i + 2) % 4}`}>
                  <Landmark size={17} />
                </span>
                <div className="jj-feed-meta">
                  <strong>{p.title}</strong>
                  <small>
                    {p.village || 'Community area'} · {p.status || 'Active'}
                  </small>
                </div>
                <ChevronRight size={16} style={{ color: 'var(--faint)' }} />
              </Link>
            ))
          ) : (
            <div className="jj-empty-box">
              <Landmark size={24} />
              <h3>No projects loaded</h3>
              <p>Public infrastructure passports appear here when records are published.</p>
            </div>
          )}
        </article>
      </div>

      <div className="jj-voice-cta-banner">
        <div>
          <h3>Have something to report in your locality?</h3>
          <p>No long forms. Speak naturally in Marathi, Hindi, English, or explore 22 scheduled Indian languages.</p>
        </div>
        <Link className="jj-btn jj-btn-accent jj-btn-lg" to="/">
          <Mic size={18} /> Open voice studio
        </Link>
      </div>
    </section>
  );
}
