import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowUpRight, CheckCircle2, Clock3, AlertCircle, Mic2, MapPin, IndianRupee, ChevronRight, Plus } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api('/dashboard').catch(()=>null), api('/projects').catch(()=>[]), api('/complaints').catch(()=>[])])
      .then(([d,p,c]) => { setDashboard(d); setProjects(p || []); setComplaints(c || []); })
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label:'Total complaints', value:dashboard?.total || complaints.length || 0, change:'All time', icon:ClipboardIcon, color:'#8b78e6' },
    { label:'Resolved', value:dashboard?.resolved || 0, change:'Latest status', icon:CheckCircle2, color:'#55aa7a' },
    { label:'In progress', value:dashboard?.inProgress || 0, change:'Department action', icon:Clock3, color:'#e4a44e' },
    { label:'Pending', value:dashboard?.submitted || 0, change:'Awaiting review', icon:AlertCircle, color:'#db6d82' }
  ];
  const chart = [
    {day:'Mon', complaints:4, resolved:3},{day:'Tue',complaints:7,resolved:5},{day:'Wed',complaints:5,resolved:4},{day:'Thu',complaints:9,resolved:6},{day:'Fri',complaints:8,resolved:7},{day:'Sat',complaints:12,resolved:8},{day:'Sun',complaints:10,resolved:9}
  ];
  const pie = [
    {name:'Road',value:38,color:'#8b78e6'}, {name:'Water',value:24,color:'#b7a8ef'}, {name:'Waste',value:18,color:'#e6dff8'}, {name:'Other',value:20,color:'#cfd4d0'}
  ];

  if (loading) return <div className="jj-loader"><span/><p>Preparing your civic overview…</p></div>;

  return (
    <section className="citizen-dashboard">
      <div className="jj-heading"><div><p className="jj-kicker">Citizen overview</p><h1>Good morning, {user?.name?.split(' ')[0] || 'Citizen'} <span>👋</span></h1><p>Track local issues and public work from one place.</p></div><div className="jj-heading-actions"><Link className="jj-outline" to="/near-me"><MapPin size={16}/> Public pulse</Link><Link className="jj-primary" to="/"><Plus size={17}/> Raise complaint</Link></div></div>

      <div className="jj-stat-grid">{stats.map(({label,value,change,icon:Icon,color}) => <article className="jj-stat" key={label}><div className="jj-stat-top"><span className="jj-stat-icon" style={{backgroundColor:color+'18',color}}><Icon size={18}/></span><button aria-label={`${label} options`}>•••</button></div><p>{label}</p><div><strong>{value}</strong><small><ArrowUpRight size={12}/> {change}</small></div></article>)}</div>

      <div className="jj-dashboard-grid">
        <article className="jj-panel jj-trends"><div className="jj-panel-heading"><div><p>Complaint analytics</p><h2>Status over time</h2></div><select><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="jj-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart} margin={{top:15,right:8,left:-28,bottom:0}}><defs><linearGradient id="jjArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b78e6" stopOpacity=".28"/><stop offset="1" stopColor="#8b78e6" stopOpacity="0"/></linearGradient></defs><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip contentStyle={{border:'0',borderRadius:'12px',boxShadow:'0 12px 30px rgba(36,36,44,.12)'}}/><Area type="monotone" dataKey="complaints" stroke="#8b78e6" strokeWidth={3} fill="url(#jjArea)"/><Area type="monotone" dataKey="resolved" stroke="#55aa7a" strokeWidth={2} fill="transparent"/></AreaChart></ResponsiveContainer></div></article>

        <article className="jj-panel jj-distribution"><div className="jj-panel-heading"><div><p>Departments</p><h2>Complaint mix</h2></div><button>View all</button></div><div className="jj-pie"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} innerRadius={58} outerRadius={82} paddingAngle={4} dataKey="value" stroke="none">{pie.map(x=><Cell key={x.name} fill={x.color}/>)}</Pie></PieChart></ResponsiveContainer><div className="jj-pie-center"><strong>100</strong><small>reports</small></div></div><div className="jj-legend">{pie.map(x=><span key={x.name}><i style={{background:x.color}}/> {x.name}<b>{x.value}%</b></span>)}</div></article>

        <article className="jj-panel jj-complaints"><div className="jj-panel-heading"><div><p>Live activity</p><h2>Recent complaints</h2></div><Link to="/reports">View all <ChevronRight size={14}/></Link></div>{complaints.length ? complaints.slice(0,4).map((c,i)=><div className="jj-complaint-row" key={c.publicId || i}><span className={`jj-category c${i%4}`}><AlertCircle size={17}/></span><div><strong>{c.publicId || `JJ-${1000+i}`}</strong><small>{c.originalText || c.category || 'Local infrastructure report'}</small></div><span className={`jj-status s-${c.status || 'submitted'}`}>{c.status?.replace('_',' ') || 'Submitted'}</span></div>) : <div className="jj-empty"><Mic2 size={26}/><h3>Start with your voice</h3><p>Explain the problem once. JAN-JAWAB can prepare the complaint for review.</p><Link to="/">Speak now</Link></div>}</article>

        <article className="jj-panel jj-projects"><div className="jj-panel-heading"><div><p>Nearby work</p><h2>Public projects</h2></div><Link to="/projects">Explore</Link></div>{projects.slice(0,3).map((p,i)=><Link className="jj-project-row" to="/projects" key={p._id || i}><span className={`jj-project-art art${i}`}><MapPin size={15}/></span><div><strong>{p.title || 'Public infrastructure project'}</strong><small>{p.village || 'Community area'} · {p.status || 'Active'}</small></div><ChevronRight size={15}/></Link>)}</article>
      </div>
    </section>
  );
}

function ClipboardIcon({size=18}) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h4"/></svg>; }
