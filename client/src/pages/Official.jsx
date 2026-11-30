import { useEffect, useState } from 'react'; import { api } from '../api';
const ST = ['acknowledged', 'in_progress', 'resolved', 'rejected'];
export default function Official() { const [rows, setRows] = useState([]), [proj, setProj] = useState([]), [msg, setMsg] = useState(''), [note, setNote] = useState({});
  const load = () => { api('/complaints').then(setRows); api('/projects').then(setProj); }; useEffect(load, []);
  const set = async (id, status) => { if (!confirm(`Set ${id} to "${status}" with note: "${note[id] || ''}"? This is read back and saved with your name.`)) return;   // read-back before every official write
    try { await api(`/complaints/${id}/status`, { method:'PATCH', body:{ status, note:note[id] } }); setMsg('Saved. Citizen notified.'); load(); } catch (e) { setMsg(e.message); } };
  const upd = async id => { const n = prompt('Inspection note'), pc = prompt('Percent complete (0-100)'); if (n && confirm(`Save inspection note "${n}" at ${pc}%?`)) { await api(`/projects/${id}/updates`, { method:'POST', body:{ kind:'inspection', note:n, percent:+pc } }); setMsg('Project update saved.'); } };
  return (<section><h2>Official desk</h2>{msg && <p className="note" role="status">{msg}</p>}
    {rows.map(c => <article key={c.publicId} className="card"><h3 dir="ltr">{c.publicId} <span className="pill">{c.status}</span></h3><p>{c.originalText}</p><input placeholder="Note to citizen" onChange={e => setNote({ ...note, [c.publicId]:e.target.value })} />
      <div className="row">{ST.map(s => <button key={s} onClick={() => set(c.publicId, s)}>{s}</button>)}</div></article>)}
    <h3>Projects</h3>{proj.map(p => <p key={p._id}>{p.title} <button onClick={() => upd(p._id)}>Add inspection note</button></p>)}</section>); }
