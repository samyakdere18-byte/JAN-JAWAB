import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Building2, Users, ClipboardList, ShieldAlert, Download } from 'lucide-react';
import { api } from '../api';

export default function AdminDashboard(){
 const [complaints,setComplaints]=useState([]),[audit,setAudit]=useState([]),[loading,setLoading]=useState(true);
 useEffect(()=>{Promise.all([api('/complaints').catch(()=>[]),api('/audit').catch(()=>[])]).then(([c,a])=>{setComplaints(c||[]);setAudit(a||[])}).finally(()=>setLoading(false));},[]);
 const resolved=complaints.filter(c=>c.status==='resolved').length;
 const rate=complaints.length?Math.round(resolved/complaints.length*100):0;
 const cards=[[Users,'Registered users','Demo / live',undefined],[Building2,'Departments','Department count',undefined],[ClipboardList,'Complaints',complaints.length,'#8b78e6'],[ShieldAlert,'Escalations',audit.filter(a=>a.action?.includes('escal')).length,'#db6d82']];
 const data=[{n:'Jan',v:18},{n:'Feb',v:26},{n:'Mar',v:21},{n:'Apr',v:34},{n:'May',v:29},{n:'Jun',v:42}];
 if(loading)return <div className="jj-loader"><span/><p>Loading administration…</p></div>;
 return <section className="citizen-dashboard"><div className="jj-heading"><div><p className="jj-kicker">Administration</p><h1>System accountability</h1><p>Monitor departments and public complaint trends.</p></div><div className="jj-heading-actions"><Link className="jj-primary" to="/audit"><Download size={16}/> Generate report</Link></div></div>
 <div className="jj-stat-grid">{cards.map(([Icon,label,value,color],i)=><article className="jj-stat" key={label}><div className="jj-stat-top"><span className="jj-stat-icon" style={{backgroundColor:(color||'#8b78e6')+'18',color:color||'#8b78e6'}}><Icon size={18}/></span></div><p>{label}</p><div><strong>{typeof value==='number'?value:value||'—'}</strong><small>{i===2?`${rate}% resolved`:'System data'}</small></div></article>)}</div>
 <div className="jj-dashboard-grid"><article className="jj-panel jj-trends"><div className="jj-panel-heading"><div><p>Complaint trends</p><h2>Monthly volume</h2></div><select><option>Last 6 months</option></select></div><div className="jj-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="n" axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="v" fill="#a99ae8" radius={[8,8,2,2]}/></BarChart></ResponsiveContainer></div></article><article className="jj-panel jj-projects"><div className="jj-panel-heading"><div><p>Transparency</p><h2>Public statistics</h2></div></div><div className="jj-complaint-row"><span className="jj-category"><ShieldAlert size={16}/></span><div><strong>{rate}% resolution rate</strong><small>Calculated from available complaint records</small></div></div><div className="jj-complaint-row"><span className="jj-category c2"><ClipboardList size={16}/></span><div><strong>{complaints.length} reports</strong><small>No personally identifiable data exposed</small></div></div></article></div></section>
}
