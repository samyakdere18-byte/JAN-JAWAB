import { useEffect, useState } from 'react'; import { api } from '../api'; import { useAuth } from '../auth.jsx';
export default function JanSabha() { const { user } = useAuth(), [d, setD] = useState(null), [s, setS] = useState([]), [txt, setTxt] = useState(''), [msg, setMsg] = useState(''), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const load = () => { Promise.all([api('/polls'), api('/suggestions')]).then(([polls,suggestions])=>{setD(polls);setS(suggestions)}).catch(e=>setError(e.message)).finally(()=>setLoading(false)); }; useEffect(load, []);
  const vote = (id, optionId) => api(`/polls/${id}/vote`, { method:'POST', body:{ optionId } }).then(load).catch(e => setMsg(e.message));
  if (loading) return <section className="jj-empty-page"><div className="jj-loader"><span/><p>Loading community priorities…</p></div></section>;
  if (error) return <section className="jj-empty-page"><p className="jj-kicker">Community participation unavailable</p><h1>Could not load public priorities</h1><p>{error}</p><button className="jj-primary" onClick={load}>Try again</button></section>;
  return (<section className="jan-page">
    <div className="jj-heading"><div><p className="jj-kicker">Community participation</p><h1>JAN-SABHA</h1><p>Share local priorities and discuss public improvements.</p></div></div>
    {msg && <p className="auth-error" role="alert">{msg}</p>}
    <p className="jan-disclaimer">{d?.note || 'Community polls are public discussion tools, not official government resolutions.'}</p>
    <div className="jan-grid">
      <div>{d?.polls?.map(p => <article className="jj-panel jan-poll" key={p._id}><p className="jj-kicker">Open priority poll</p><h2>{p.question}</h2><div className="jan-options">{p.options.map(o => <button key={o.id} disabled={!user} onClick={() => vote(p._id,o.id)}><span>{o.label}</span><b>{p.tally[o.id] || 0}</b></button>)}</div>{!user && <p className="hints">Sign in to participate.</p>}</article>)}</div>
      <aside className="jj-panel jan-suggestions"><div className="jj-panel-heading"><div><p>Community ideas</p><h2>Suggestions</h2></div></div>{user && <form className="jan-form" onSubmit={async e => {e.preventDefault(); if(!txt.trim())return; await api('/suggestions',{method:'POST',body:{text:txt,area:user.village}}).then(()=>{setTxt('');load()}).catch(e=>setMsg(e.message))}}><input value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Suggest a local improvement…"/><button aria-label="Submit suggestion">➤</button></form>}<div className="jan-list">{s.length?s.map(x=><div key={x._id}><span>“</span><p>{x.text}</p></div>):<p className="hints">No suggestions yet. Be the first to add an idea.</p>}</div></aside>
    </div>
  </section>); }
