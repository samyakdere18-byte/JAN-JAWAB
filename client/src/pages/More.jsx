import { Link } from 'react-router-dom';
import {
  Landmark,
  Vote,
  Scale,
  Languages,
  Building2,
  ShieldCheck,
  LogIn,
  Sun,
  Moon,
  AlertCircle,
  Briefcase,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { useTheme } from '../theme.jsx';

export default function More() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const tiles = [
    { to: '/projects', title: 'Project Passports', desc: 'Budgets, Reality Checks & cited docs', icon: Landmark, tone: '' },
    { to: '/jan-sabha', title: 'Jan Sabha', desc: 'Community polls & local suggestions', icon: Vote, tone: 'tone-3' },
    { to: '/rights', title: 'Know your rights', desc: 'RTI & grievance escalation summaries', icon: Scale, tone: 'tone-2' },
    { to: '/languages', title: 'Language support', desc: '22 scheduled Indian languages + English', icon: Languages, tone: 'tone-1' },
    ...(user?.role === 'official' || user?.role === 'admin'
      ? [
          { to: '/officer-dashboard', title: 'Officer board', desc: 'Department workload analytics', icon: Briefcase, tone: '' },
          { to: '/official', title: 'Official desk', desc: 'Read-back status & inspection updates', icon: Building2, tone: 'tone-1' },
        ]
      : []),
    ...(user?.role === 'auditor' || user?.role === 'admin' || user?.role === 'official'
      ? [{ to: '/audit', title: 'Audit & exports', desc: 'Anonymised CSV & printable reports', icon: ShieldCheck, tone: 'tone-2' }]
      : []),
    ...(user?.role === 'admin'
      ? [{ to: '/admin-dashboard', title: 'Admin console', desc: 'System accountability overview', icon: SlidersHorizontal, tone: 'tone-3' }]
      : []),
    { to: '/login', title: user ? 'Switch account' : 'Sign in', desc: user ? `Active: ${user.name} (${user.role})` : 'Citizen, official or auditor demo', icon: LogIn, tone: '' },
  ];

  return (
    <section className="jj-page jj-page-narrow">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Hub &amp; transparency charter</p>
          <h1>More &amp; settings</h1>
          <p className="jj-page-sub">Explore every JAN-JAWAB workspace, adjust appearance, and review platform honesty commitments.</p>
        </div>
        <button type="button" className="jj-btn jj-btn-ghost" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
        </button>
      </div>

      <div className="jj-more-grid" style={{ marginBottom: 20 }}>
        {tiles.map(({ to, title, desc, icon: Icon, tone }) => (
          <Link key={to} className="jj-more-tile" to={to}>
            <span className={`jj-feed-icon ${tone}`}><Icon size={18} /></span>
            <div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="jj-callout is-warn">
        <AlertCircle size={18} />
        <div>
          <strong style={{ display: 'block', marginBottom: 3 }}>Honest prototype charter</strong>
          <span>
            JAN-JAWAB is a prototype using fictional demo data. It cannot prove corruption, certify construction quality, or explain a delay unless an official record states why. It complements—never replaces—official grievance portals.
          </span>
        </div>
      </div>
    </section>
  );
}
