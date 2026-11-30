import { useEffect, useState } from 'react'; import { api } from '../api';
const rs = p => '₹' + (p / 100).toLocaleString('en-IN'), NA = 'Not available';
export default function Projects() { const [list, setList] = useState([]), [pp, setPp] = useState(null), [q, setQ] = useState(''), [ans, setAns] = useState(null);
  useEffect(() => { api('/projects').then(setList); }, []);
  const open = async id => { setAns(null); setPp(await api('/projects/' + id)); };
  if (!pp) return (<section><h2>Projects</h2>{list.map(p => <article key={p._id} className="card"><h3>{p.title}</h3><p>{p.village} · {p.status} · {p.provenance}</p><button onClick={() => open(p._id)}>Open passport</button></article>)}</section>);
  const { project: p, financials, documents, realityCheck: rc } = pp;
  return (<section><button onClick={() => setPp(null)}>← Projects</button><h2>{p.title}</h2>
    <p>Department: {p.department || NA} · Contractor: {p.contractor || NA} · Status: {p.status || NA} <span className="pill">{p.provenance}</span></p>
    <h3>Money (types kept separate)</h3><table className="src"><tbody>{financials.length ? financials.map(f => <tr key={f._id}><td>{f.type}</td><td dir="ltr">{rs(f.amountPaise)}</td><td>{f.documentTitle}, p.{f.page}</td><td>{f.verification}</td></tr>) : <tr><td>{NA}</td></tr>}</tbody></table>
    <h3>Reality Check</h3><p>Plan: {rc.plannedPercent}% · Latest official: {rc.officialPercent ?? NA}%</p>{rc.flags.map((f, i) => <p key={i} className="note">{f}</p>)}<p className="hints">{rc.disclaimer}</p>
    <ol className="tl">{p.timeline.map((t, i) => <li key={i}>{new Date(t.at).toLocaleDateString()} · {t.kind}{t.percent != null ? ` ${t.percent}%` : ''}: {t.note} <span className="pill">{t.provenance}</span></li>)}</ol>
    <h3>Ask the documents</h3><p>{documents.map(d => d.title).join(', ') || NA}</p>
    <form className="row" onSubmit={async e => { e.preventDefault(); setAns(await api(`/projects/${p._id}/ask`, { method:'POST', body:{ question:q } })); }}><input value={q} onChange={e => setQ(e.target.value)} placeholder="How much was sanctioned?" /><button>Ask</button></form>
    {ans && <div className="card">{ans.figures.map((f, i) => <p key={i}>{f.type}: <b dir="ltr">{rs(f.amountPaise)}</b> · page {f.page} · “{f.line}”</p>)}<p className="hints">{ans.note}</p></div>}
  </section>); }
