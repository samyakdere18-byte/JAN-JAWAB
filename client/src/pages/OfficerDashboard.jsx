import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, ClipboardCheck, Clock3, UserRoundCheck, ArrowUpRight } from 'lucide-react';
import { api } from '../api';

export default function OfficerDashboard(){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true);
 useEffect(()=>{api('/complaints').then(setRows).catch(()=>setRows([])).finally(()=>setLoading(false));},[]);
 const pending=rows.filter(r=>r.status==='submitted'||r.status==='acknowledged').length;
 const progress=rows.filter(r=>r.status==='in_progress').length;
 const resolved=rows.filter(r=>r.status==='resolved').length;
 const data=[{n:'Mon',v:8},{n:'Tue',v:12},{n:'Wed',v:7},{n:'Thu',v:15},{n:'Fri',v:11},{n:'Sat',v:6},{n:'Sun',v:9}];
 const cards=[['Assigned complaints',rows.length,AlertTriangle,'#8b78e6'],['Needs attention',pending,Clock3,'#d99c53'],['In progress',progress,UserRoundCheck,'#6e91b6'],['Resolved',resolved,ClipboardCheck,'#55aa7a']];
 if(loading)return <div className="jj-loader"><span/><p>Loading department workspace…</p></div>;
 return <section className="citizen-dashboard">
  <div className="jj-heading"><div><p className="jj-kicker">Department workspace</p><h1>Complaint operations</h1><p>Review, assign and resolve citizen reports.</p></div><div className="jj-heading-actions"><Link className="jj-outline" to="/audit">Audit view</Link><Link className="jj-primary" to="/reports">All complaints</Link></div></div>
  <div className="jj-stat-grid">{cards.map(([label,value,Icon,color])=><article className="jj-stat" key={label}><div className="jj-stat-top"><span className="jj-stat-icon" style={{backgroundColor:color+'18',color}}><Icon size={18}/></span></div><p>{label}</p><div><strong>{value}</strong><small><ArrowUpRight size={12}/> Live</small></div></article>)}</div>
  <div className="jj-dashboard-grid"><article className="jj-panel jj-trends"><div className="jj-panel-heading"><div><p>Department activity</p><h2>Weekly workload</h2></div><select><option>This week</option></select></div><div className="jj-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="n" axisLine={false} tickLine={false}/><Tooltip cursor={{fill:'#f3f1fb'}}/><Bar dataKey="v" fill="#8b78e6" radius={[8,8,2,2]}/></BarChart></ResponsiveContainer></div></article><article className="jj-panel jj-projects"><div className="jj-panel-heading"><div><p>Action queue</p><h2>Requires review</h2></div></div>{rows.slice(0,6).map((r,i)=><Link className="jj-project-row" to="/reports" key={r.publicId||i}><span className="jj-category"><AlertTriangle size={16}/></span><div><strong>{r.publicId}</strong><small>{r.category} · {r.status?.replace('_',' ')}</small></div></Link>)}{!rows.length&&<div className="jj-empty"><p>No assigned complaints available.</p></div>}</article></div>
 </section>
}
