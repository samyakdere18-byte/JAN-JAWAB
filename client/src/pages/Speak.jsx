import { useEffect, useReducer, useRef, useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { useTranslation } from 'react-i18next';
import { api } from '../api'; import { setLanguage } from '../i18n'; import { useRecorder } from '../voice/useRecorder';
// idle > requesting permission > recording > transcribing > reviewing > thinking > speaking > awaiting confirmation > error
const init = { st:'idle', log:[], draft:null, sources:null, options:null, doneId:null, error:null, transcript:'' };
function red(s, a) {
  switch (a.type) {
    case 'st': return { ...s, st:a.st, error:null };
    case 'transcript': return { ...s, st:'reviewing', transcript:a.text };
    case 'user': return { ...s, log:[...s.log, { who:'you', text:a.text }], transcript:'', options:null };
    case 'reply': { const r = a.r; return { ...s, st:r.awaitingConfirmation ? 'awaiting confirmation' : 'speaking', draft:r.draft ?? s.draft, sources:r.sources ?? null, options:r.options ?? null, log:[...s.log, { who:'bolsakshi', text:r.text }] }; }
    case 'done': return { ...s, st:'idle', draft:null, doneId:a.id, log:[...s.log, { who:'bolsakshi', text:a.text }] };
    case 'error': return { ...s, st:'error', error:a.msg };
    default: return s;
  }
}
export default function Speak() {
  const { t } = useTranslation(), nav = useNavigate(), [langs, setLangs] = useState([]), [lang, setLang] = useState('mr'), [started, setStarted] = useState(false);
  const [s, d] = useReducer(red, init), [session, setSession] = useState(null), req = useRef(0), audioRef = useRef(null);
  const rec = useRecorder({ onAutoStop: () => stopRec() }), cur = langs.find(l => l.code === lang);
  useEffect(() => { api('/languages').then(setLangs).catch(() => {}); }, []);
  useEffect(() => { if (cur) setLanguage(lang, cur); }, [cur?.code]);

  const stopSpeech = () => { speechSynthesis.cancel(); audioRef.current?.pause(); };
  async function speak(text, textLang) {
    d({ type:'st', st:'speaking' });
    try { const r = await api('/voice/speak', { method:'POST', body:{ text, language:textLang || lang } });
      if (r.audioBase64) { const a = audioRef.current = new Audio(`data:${r.mime};base64,${r.audioBase64}`); a.onended = () => d({ type:'st', st:'idle' }); await a.play(); return; } } catch {}
    try { const u = new SpeechSynthesisUtterance(text); u.lang = textLang || lang; u.onend = () => d({ type:'st', st:'idle' }); speechSynthesis.speak(u); } catch { d({ type:'st', st:'idle' }); }
  }
  async function turn(text, choice) {
    const id = ++req.current; stopSpeech(); d({ type:'user', text: text || '(selected)' }); d({ type:'st', st:'thinking' });
    try { const r = await api('/voice/turns', { method:'POST', body:{ text, language:lang, sessionId:session, choice } }); if (id !== req.current) return;
      setSession(r.sessionId); d({ type:'reply', r }); if (r.navigate) nav(r.navigate); if (!r.awaitingConfirmation) speak(r.text, r.textLang); else speak(r.text, r.textLang).then(() => d({ type:'st', st:'awaiting confirmation' }));
    } catch (e) { d({ type:'error', msg:e.message }); }
  }
  async function startRec() {
    stopSpeech(); req.current++; d({ type:'st', st:'requesting permission' });
    try { await rec.start(); d({ type:'st', st:'recording' }); } catch { d({ type:'error', msg:'Microphone is blocked. Allow it in your browser settings, or type below.' }); }
  }
  async function stopRec() {
    d({ type:'st', st:'transcribing' }); const blob = await rec.stop(), f = new FormData(); f.append('audio', blob, 'a.wav'); f.append('language', lang);
    try { const r = await api('/voice/transcribe', { method:'POST', form:f }); d({ type:'transcript', text:r.transcript }); }
    catch { d({ type:'error', msg:'Could not recognise speech for this language right now. Please type instead.' }); }
  }
  async function confirm() {
    try { const r = await api(`/complaints/drafts/${s.draft.id}/confirm`, { method:'POST', body:{ version:s.draft.version, idempotencyKey:`${s.draft.id}-${s.draft.version}` } });
      const text = `Saved. Complaint ID ${r.spoken || r.publicId}. ${r.notice || ''}`; d({ type:'done', id:r.publicId, text }); speak(text, 'en'); } catch (e) { d({ type:'error', msg:e.message }); }
  }
  if (!started) return (
    <section className="jj-voice-page">
      <div className="jj-voice-copy">
        <p className="jj-kicker"><i/> Voice-first civic service · Demo</p>
        <h1>Speak.<br/><em>Be heard.</em></h1>
        <p className="jj-voice-lead">Explain your complaint naturally. JAN-JAWAB identifies the issue, location and department, then reads the summary back for confirmation.</p>
        <div className="jj-language"><label htmlFor="voice-language">Speaking in</label><select id="voice-language" value={lang} onChange={e => setLang(e.target.value)}>{langs.map(l => <option key={l.code} value={l.code}>{l.native} · {l.name}</option>)}</select></div>
        {cur && cur.status !== 'full' && <p className="jj-provider">{cur.name}: <b>{cur.status === 'planned' ? 'not yet tested' : cur.status}</b>. Text mode is always available.</p>}
        <div className="jj-voice-actions"><button className="jj-primary" onClick={() => setStarted(true)}>● Start voice complaint</button><button className="jj-outline" onClick={() => nav('/reports')}>Track a complaint ↗</button></div>
      </div>
      <div className="jj-voice-stage" aria-label="Voice complaint assistant">
        <div className="jj-orbit jj-orbit-one"/><div className="jj-orbit jj-orbit-two"/>
        <button className="jj-voice-core" onClick={() => setStarted(true)} aria-label="Start voice complaint"><span className="jj-core-icon">🎙</span><small>Tap to speak</small></button>
        <div className="jj-float jj-float-road"><span>ROAD</span><strong>Demogaon</strong><small>Project nearby</small></div>
        <div className="jj-float jj-float-voice"><span>VOICE</span><strong>मराठी</strong><small>Language ready</small></div>
        <div className="jj-float jj-float-status"><span>STATUS</span><strong>Demo synced</strong><small>Records available</small></div>
      </div>
      <p className="jj-demo-note">Fictional demo records · Nothing is sent to a government office</p>
    </section>);
  const busy = ['thinking', 'transcribing'].includes(s.st);
  return (<section className="chat">
    <div className="bar"><span className="pill live" aria-live="polite"><i /> {s.st}</span><button onClick={() => setStarted(false)}>{cur?.native || lang} · exit</button></div>
    <ol className="log" aria-live="polite">{s.log.map((m, i) => <li key={i} className={m.who}>{m.text}</li>)}</ol>
    {s.doneId && <p className="big" dir="ltr">{s.doneId}</p>}
    {s.options && <div className="chips">{s.options.map(o => <button key={o.placeId || o.projectId} onClick={() => turn('', o)}>{o.label}</button>)}</div>}
    {s.sources && <div className="sources-card"><span>Source records</span><table className="src"><tbody>{s.sources.map((r, i) => <tr key={i}><td>{r.type}</td><td dir="ltr">{r.amount}</td><td>{r.document}{r.page ? `, p.${r.page}` : ''}</td><td>{r.provenance}</td></tr>)}</tbody></table></div>}
    {s.error && <p role="alert" className="err">{s.error}</p>}
    {s.st === 'awaiting confirmation' && <div className="row"><button className="go" onClick={confirm}>{t('confirm')}</button><button onClick={() => d({ type:'st', st:'idle' })}>{t('edit')}</button></div>}
    {s.st === 'reviewing' && <div className="row"><input value={s.transcript} onChange={e => d({ type:'transcript', text:e.target.value })} aria-label="Transcript" /><button className="go" onClick={() => turn(s.transcript)}>{t('send')}</button></div>}
    <div className="micwrap"><div className="mic-aura"><button className={'mic' + (s.st === 'recording' ? ' rec' : '')} disabled={busy} onClick={s.st === 'recording' ? stopRec : startRec} aria-label={s.st === 'recording' ? t('stop') : t('mic')}>{s.st === 'recording' ? `■ ${rec.secs}s` : '🎙'}</button></div>{s.st === 'recording' && <progress max="0.3" value={rec.level} aria-label="Level" />}</div>
    <form className="chat-composer" onSubmit={e => { e.preventDefault(); const v = e.target.q.value; e.target.reset(); if (v.trim()) turn(v); }}><input name="q" placeholder="Ask in your language…" aria-label="Type your message" /><button aria-label="Send">➤</button></form>
    <p className="hints">Try: “My village road is damaged.” · “How much was sanctioned?” · “Why is the work delayed?”</p>
  </section>);
}
