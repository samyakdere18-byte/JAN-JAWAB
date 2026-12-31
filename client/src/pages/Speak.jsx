import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Mic,
  Square,
  Send,
  ArrowUpRight,
  FileCheck2,
  ClipboardList,
  Landmark,
  Vote,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ShieldCheck,
  LogOut,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { api } from '../api';
import { setLanguage } from '../i18n';
import { useRecorder } from '../voice/useRecorder';
import { FALLBACK_LANGUAGES } from '../data/fallbackLanguages';

const FEATURED_CODES = ['mr', 'hi', 'en', 'bn', 'ta', 'te', 'gu', 'kn', 'ur'];

const HINTS = [
  'My village road is damaged.',
  'How much was sanctioned?',
  'Why is the work delayed?',
];

const init = {
  st: 'idle',
  log: [],
  draft: null,
  sources: null,
  options: null,
  doneId: null,
  error: null,
  transcript: '',
};

function red(s, a) {
  switch (a.type) {
    case 'st':
      return { ...s, st: a.st, error: null };
    case 'transcript':
      return { ...s, st: 'reviewing', transcript: a.text };
    case 'user':
      return { ...s, log: [...s.log, { who: 'you', text: a.text }], transcript: '', options: null };
    case 'reply': {
      const r = a.r;
      return {
        ...s,
        st: r.awaitingConfirmation ? 'awaiting confirmation' : 'speaking',
        draft: r.draft ?? s.draft,
        sources: r.sources ?? null,
        options: r.options ?? null,
        log: [...s.log, { who: 'janjawab', text: r.text }],
      };
    }
    case 'done':
      return { ...s, st: 'idle', draft: null, doneId: a.id, log: [...s.log, { who: 'janjawab', text: a.text }] };
    case 'error':
      return { ...s, st: 'error', error: a.msg };
    default:
      return s;
  }
}

export default function Speak() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [langs, setLangs] = useState(FALLBACK_LANGUAGES);
  const [offlineRegistry, setOfflineRegistry] = useState(false);
  const [lang, setLang] = useState('mr');
  const [started, setStarted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [s, d] = useReducer(red, init);
  const [session, setSession] = useState(null);
  const req = useRef(0);
  const audioRef = useRef(null);
  const logEndRef = useRef(null);

  const rec = useRecorder({ onAutoStop: () => stopRec() });
  const cur = langs.find(l => l.code === lang) || FALLBACK_LANGUAGES.find(l => l.code === lang);
  const featured = FEATURED_CODES.map(code => langs.find(l => l.code === code)).filter(Boolean);

  useEffect(() => {
    api('/languages')
      .then(list => {
        if (Array.isArray(list) && list.length) {
          setLangs(list);
          setOfflineRegistry(false);
        }
      })
      .catch(() => setOfflineRegistry(true));
  }, []);

  useEffect(() => {
    if (cur) setLanguage(lang, cur);
  }, [lang, cur?.script]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [s.log.length]);

  const stopSpeech = () => {
    try {
      speechSynthesis.cancel();
    } catch {}
    audioRef.current?.pause();
  };

  async function speak(text, textLang) {
    d({ type: 'st', st: 'speaking' });
    try {
      const r = await api('/voice/speak', { method: 'POST', body: { text, language: textLang || lang } });
      if (r.audioBase64) {
        const a = (audioRef.current = new Audio(`data:${r.mime};base64,${r.audioBase64}`));
        a.onended = () => d({ type: 'st', st: 'idle' });
        await a.play();
        return;
      }
    } catch {}
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = textLang || lang;
      u.onend = () => d({ type: 'st', st: 'idle' });
      u.onerror = () => d({ type: 'st', st: 'idle' });
      speechSynthesis.speak(u);
    } catch {
      d({ type: 'st', st: 'idle' });
    }
  }

  async function turn(text, choice) {
    const id = ++req.current;
    stopSpeech();
    d({ type: 'user', text: text || choice?.label || '(selected)' });
    d({ type: 'st', st: 'thinking' });
    try {
      const r = await api('/voice/turns', { method: 'POST', body: { text, language: lang, sessionId: session, choice } });
      if (id !== req.current) return;
      setSession(r.sessionId);
      d({ type: 'reply', r });
      if (r.navigate) nav(r.navigate);
      if (!r.awaitingConfirmation) speak(r.text, r.textLang);
      else speak(r.text, r.textLang).then(() => d({ type: 'st', st: 'awaiting confirmation' }));
    } catch (e) {
      d({ type: 'error', msg: e.message });
    }
  }

  async function startRec() {
    stopSpeech();
    req.current++;
    d({ type: 'st', st: 'requesting permission' });
    try {
      await rec.start();
      d({ type: 'st', st: 'recording' });
    } catch {
      d({ type: 'error', msg: 'Microphone is blocked. Allow it in your browser settings, or type below.' });
    }
  }

  async function stopRec() {
    d({ type: 'st', st: 'transcribing' });
    const blob = await rec.stop();
    const f = new FormData();
    f.append('audio', blob, 'a.wav');
    f.append('language', lang);
    try {
      const r = await api('/voice/transcribe', { method: 'POST', form: f });
      d({ type: 'transcript', text: r.transcript });
    } catch {
      d({ type: 'error', msg: 'Could not recognise speech for this language right now. Please type instead.' });
    }
  }

  async function confirm() {
    try {
      const r = await api(`/complaints/drafts/${s.draft.id}/confirm`, {
        method: 'POST',
        body: { version: s.draft.version, idempotencyKey: `${s.draft.id}-${s.draft.version}` },
      });
      const text = `Saved. Complaint ID ${r.spoken || r.publicId}. ${r.notice || ''}`;
      d({ type: 'done', id: r.publicId, text });
      speak(text, 'en');
    } catch (e) {
      d({ type: 'error', msg: e.message });
    }
  }

  const copyId = async () => {
    if (!s.doneId) return;
    try {
      await navigator.clipboard.writeText(s.doneId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  if (!started) {
    return (
      <div className="jj-voice-wrap">
        <section className="jj-voice-hero">
          <div className="jj-voice-copy">
            <p className="jj-kicker">
              <span className="jj-live-dot" /> Voice-first civic service · Prototype
            </p>
            <h1>
              Speak.
              <br />
              <em>Be heard.</em>
            </h1>
            <p className="jj-voice-lead">
              Describe a civic issue naturally in your own language. JAN-JAWAB extracts the
              location, category, and department, then reads every detail back before saving.
            </p>

            <div className="jj-lang-select-row">
              <label className="jj-field-label" htmlFor="voice-language">
                Speaking in
                <select id="voice-language" value={lang} onChange={e => setLang(e.target.value)}>
                  {langs.map(l => (
                    <option key={l.code} value={l.code}>
                      {l.native} · {l.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="jj-script-strip" role="group" aria-label="Quick language selector">
              {featured.map(l => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  className={`jj-script-chip${lang === l.code ? ' is-active' : ''}`}
                  onClick={() => setLang(l.code)}
                >
                  {l.native}
                </button>
              ))}
            </div>

            {cur && cur.status !== 'full' && (
              <p className="jj-provider-note">
                <strong>{cur.name}</strong> status:{' '}
                <span>{cur.status === 'planned' ? 'planned (not yet tested)' : cur.status}</span>
                {offlineRegistry ? ' · Showing offline registry.' : ''} Text input is always available.
              </p>
            )}

            <div className="jj-voice-actions">
              <button type="button" className="jj-btn jj-btn-accent jj-btn-lg" onClick={() => setStarted(true)}>
                <Mic size={19} /> Start voice complaint
              </button>
              <Link className="jj-btn jj-btn-ghost jj-btn-lg" to="/reports">
                Track a complaint <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="jj-demo-stamp">
              <ShieldCheck size={14} /> Fictional demo records · Nothing is sent to a government office
            </div>
          </div>

          <div className="jj-voice-stage" aria-label="Interactive acoustic voice assistant stage">
            <svg className="jj-orbit-svg" viewBox="0 0 440 440" fill="none" aria-hidden="true">
              <circle className="jj-orbit-spin" cx="220" cy="220" r="196" stroke="var(--teal)" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="6 10" />
              <circle cx="220" cy="220" r="158" stroke="var(--saffron)" strokeOpacity="0.22" strokeWidth="1" />
              <circle className="jj-orbit-spin-rev" cx="220" cy="220" r="126" stroke="var(--indigo)" strokeOpacity="0.24" strokeWidth="1.4" strokeDasharray="2 7" />
              {/* Subtle geometric tick marks */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
                <line
                  key={deg}
                  x1="220"
                  y1="14"
                  x2="220"
                  y2="26"
                  stroke="var(--teal)"
                  strokeOpacity="0.3"
                  strokeWidth="1.5"
                  transform={`rotate(${deg} 220 220)`}
                />
              ))}
            </svg>

            <button
              type="button"
              className="jj-voice-core"
              onClick={() => setStarted(true)}
              aria-label="Tap to open voice assistant"
            >
              <Mic size={44} strokeWidth={1.8} />
              <small>Tap to speak</small>
            </button>

            <div className="jj-float-card jj-float-a">
              <span>Language</span>
              <strong lang={cur?.code}>{cur?.native || 'मराठी'}</strong>
              <small>{cur?.script || 'Devanagari'} script</small>
            </div>

            <div className="jj-float-card jj-float-b">
              <span>Read-back</span>
              <strong>Confirm first</strong>
              <small>Zero silent submits</small>
            </div>

            <div className="jj-float-card jj-float-c">
              <span>Coverage</span>
              <strong>22 + 1 tongues</strong>
              <small>Text always ready</small>
            </div>
          </div>
        </section>

        <section className="jj-pillars" aria-label="How JAN-JAWAB works">
          <button type="button" className="jj-pillar-card" onClick={() => setStarted(true)}>
            <div className="jj-pillar-top">
              <span className="jj-pillar-icon"><Mic size={19} /></span>
              <span className="jj-pillar-num">01</span>
            </div>
            <h3>Speak</h3>
            <p>Report local road, water, drainage, or streetlight issues naturally by voice or text.</p>
          </button>

          <Link className="jj-pillar-card" to="/projects">
            <div className="jj-pillar-top">
              <span className="jj-pillar-icon"><Landmark size={19} /></span>
              <span className="jj-pillar-num">02</span>
            </div>
            <h3>Understand</h3>
            <p>Explore sanctioned vs released budgets, Reality Checks, and page-cited documents.</p>
          </Link>

          <Link className="jj-pillar-card" to="/reports">
            <div className="jj-pillar-top">
              <span className="jj-pillar-icon"><ClipboardList size={19} /></span>
              <span className="jj-pillar-num">03</span>
            </div>
            <h3>Track</h3>
            <p>Follow complaint IDs through every status update with transparent timestamps.</p>
          </Link>

          <Link className="jj-pillar-card" to="/jan-sabha">
            <div className="jj-pillar-top">
              <span className="jj-pillar-icon"><Vote size={19} /></span>
              <span className="jj-pillar-num">04</span>
            </div>
            <h3>Participate</h3>
            <p>Vote in community priority polls and share local improvement ideas in Jan Sabha.</p>
          </Link>
        </section>
      </div>
    );
  }

  const busy = ['thinking', 'transcribing'].includes(s.st);
  const stateTone =
    s.st === 'recording' ? 'is-recording' : s.st === 'awaiting confirmation' ? 'is-confirm' : '';
  const waveScale = Math.min(1, rec.level * 4.2);

  return (
    <section className="jj-chat-studio">
      <div className="jj-chat-bar">
        <div className={`jj-chat-state ${stateTone}`} aria-live="polite">
          {s.st === 'speaking' ? <Volume2 size={14} /> : <span className="jj-live-dot" />}
          <span>{s.st}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="jj-pill jj-pill-teal" lang={cur?.code}>
            {cur?.native || lang}
          </span>
          <button
            type="button"
            className="jj-btn jj-btn-ghost jj-btn-sm"
            onClick={() => {
              stopSpeech();
              setStarted(false);
            }}
          >
            <LogOut size={14} /> Exit
          </button>
        </div>
      </div>

      <ol className="jj-chat-log" aria-live="polite">
        {!s.log.length ? (
          <div className="jj-chat-welcome">
            <Sparkles size={28} style={{ color: 'var(--saffron)', marginBottom: 8 }} />
            <h3>Ready when you are</h3>
            <p>
              Tap the microphone below to speak in <strong lang={cur?.code}>{cur?.native || cur?.name}</strong>,
              or pick a sample question beneath the composer.
            </p>
          </div>
        ) : (
          s.log.map((m, i) => (
            <li key={i} className={`jj-bubble ${m.who === 'you' ? 'is-you' : 'is-assistant'}`}>
              <span className="jj-bubble-label">{m.who === 'you' ? 'You' : 'JAN-JAWAB'}</span>
              {m.text}
            </li>
          ))
        )}
        <div ref={logEndRef} />
      </ol>

      {s.doneId && (
        <div className="jj-done-banner">
          <div>
            <p className="jj-kicker" style={{ color: 'var(--ok)', marginBottom: 2 }}>
              <CheckCircle2 size={14} /> Complaint saved
            </p>
            <p className="jj-done-id" dir="ltr">{s.doneId}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="jj-btn jj-btn-ghost jj-btn-sm" onClick={copyId}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy ID'}
            </button>
            <Link className="jj-btn jj-btn-primary jj-btn-sm" to="/reports">
              View in My complaints
            </Link>
          </div>
        </div>
      )}

      {s.options && (
        <div className="jj-chips-row">
          {s.options.map(o => (
            <button
              type="button"
              className="jj-chip-btn"
              key={o.placeId || o.projectId || o.label}
              onClick={() => turn('', o)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      {s.sources && (
        <div className="jj-sources-card">
          <div className="jj-sources-title">
            <BookOpen size={14} /> Source records (figures kept separate)
          </div>
          <div className="jj-table-wrap">
            <table className="jj-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Document</th>
                  <th>Provenance</th>
                </tr>
              </thead>
              <tbody>
                {s.sources.map((r, i) => (
                  <tr key={i}>
                    <td><strong>{r.type}</strong></td>
                    <td className="jj-mono" dir="ltr">{r.amount}</td>
                    <td>{r.document}{r.page ? `, p.${r.page}` : ''}</td>
                    <td><span className="jj-pill jj-pill-indigo">{r.provenance}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {s.error && (
        <div className="jj-callout is-danger" role="alert">
          <AlertTriangle size={17} />
          <span>{s.error}</span>
        </div>
      )}

      {s.st === 'awaiting confirmation' && (
        <div className="jj-confirm-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileCheck2 size={20} style={{ color: 'var(--warn)' }} />
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Please review before submitting</strong>
              <small style={{ color: 'var(--muted)' }}>Your complaint is saved only when you confirm.</small>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="jj-btn jj-btn-ghost jj-btn-sm" onClick={() => d({ type: 'st', st: 'idle' })}>
              {t('edit', 'Edit')}
            </button>
            <button type="button" className="jj-btn jj-btn-accent jj-btn-sm" onClick={confirm}>
              <CheckCircle2 size={15} /> {t('confirm', 'Confirm and save')}
            </button>
          </div>
        </div>
      )}

      {s.st === 'reviewing' && (
        <div className="jj-review-bar">
          <input
            value={s.transcript}
            onChange={e => d({ type: 'transcript', text: e.target.value })}
            aria-label="Edit transcript before sending"
          />
          <button type="button" className="jj-btn jj-btn-primary" onClick={() => turn(s.transcript)}>
            <Send size={15} /> {t('send', 'Send')}
          </button>
        </div>
      )}

      <div className="jj-mic-dock">
        <div
          className="jj-mic-halo"
          style={s.st === 'recording' ? { transform: `scale(${1 + waveScale * 0.14})` } : undefined}
        >
          <button
            type="button"
            className={`jj-mic-btn${s.st === 'recording' ? ' is-rec' : ''}`}
            disabled={busy}
            onClick={s.st === 'recording' ? stopRec : startRec}
            aria-label={s.st === 'recording' ? t('stop', 'Tap to stop') : t('mic', 'Tap to speak')}
          >
            {s.st === 'recording' ? (
              <>
                <Square size={22} fill="currentColor" />
                <span className="jj-mono">{rec.secs}s</span>
              </>
            ) : (
              <Mic size={28} />
            )}
          </button>
        </div>
        {s.st === 'recording' && (
          <div className="jj-wave-bars" aria-label="Audio input level">
            {[0.4, 0.75, 1, 0.85, 0.55, 0.9, 0.5].map((m, idx) => (
              <i key={idx} style={{ height: `${Math.max(4, Math.round(4 + waveScale * 18 * m))}px` }} />
            ))}
          </div>
        )}
      </div>

      <form
        className="jj-composer"
        onSubmit={e => {
          e.preventDefault();
          const v = e.target.q.value;
          e.target.reset();
          if (v.trim()) turn(v);
        }}
      >
        <input name="q" placeholder="Ask or describe your issue in your language…" aria-label="Type your message" />
        <button type="submit" className="jj-composer-send" aria-label="Send message">
          <Send size={17} />
        </button>
      </form>

      <div className="jj-hint-chips" aria-label="Example prompts">
        {HINTS.map(h => (
          <button key={h} type="button" className="jj-hint-chip" disabled={busy} onClick={() => turn(h)}>
            “{h}”
          </button>
        ))}
      </div>
    </section>
  );
}
