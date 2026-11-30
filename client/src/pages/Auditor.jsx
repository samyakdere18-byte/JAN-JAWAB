import { useEffect, useState } from 'react'; import { api, download } from '../api';
export default function Auditor() { const [log, setLog] = useState([]), [cat, setCat] = useState(''), [yr, setYr] = useState(''), [err, setErr] = useState('');
  useEffect(() => { api('/audit').then(setLog).catch(e => setErr(e.message)); }, []);
  const qs = f => `/exports?format=${f}${cat ? '&category=' + cat : ''}${yr ? '&year=' + yr : ''}`;
  return (<section><h2>Audit and exports</h2><p className="note">Exports remove names and phone numbers. Filters are printed on the report.</p>
    <div className="row"><select value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{['road', 'water', 'streetlight', 'waste'].map(c => <option key={c}>{c}</option>)}</select>
      <input placeholder="Year" value={yr} onChange={e => setYr(e.target.value)} size={5} /><button onClick={() => download(qs('csv'), 'complaints.csv')}>Download CSV</button><button onClick={() => download(qs('html'), 'complaints.html')}>Download report</button></div>
    {err && <p className="err" role="alert">{err}</p>}<h3>Audit history</h3><div className="scroll"><table className="src"><tbody>{log.map(a => <tr key={a._id}><td>{new Date(a.at).toLocaleString()}</td><td>{a.action}</td><td dir="ltr">{a.ref}</td></tr>)}</tbody></table></div></section>); }
