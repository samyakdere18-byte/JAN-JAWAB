import { useEffect, useState } from 'react'; import { api } from '../api';
const label = { planned:'Planned integration', text:'Text interaction available', partial:'Partially supported', full:'Fully tested' };
export default function Languages() { const [l, setL] = useState([]); useEffect(() => { api('/languages').then(setL); }, []);
  return (<section><h2>Language support</h2><p className="note">A status is shown only with a dated test record. Today none has been tested.</p>
    <div className="scroll"><table className="src"><thead><tr><th>Language</th><th>Script</th><th>Status</th><th>Tested</th><th>Speech output backup</th></tr></thead><tbody>
      {l.map(x => <tr key={x.code}><td lang={x.code}>{x.native} · {x.name}</td><td>{x.script}{x.rtl ? ' (right to left)' : ''}</td><td>{label[x.status]}</td><td>{x.lastTested ? new Date(x.lastTested).toLocaleDateString() : 'Never'}</td><td>{x.sarvamTTS ? 'Yes' : 'No'}</td></tr>)}</tbody></table></div></section>); }
