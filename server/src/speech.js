// One interface, providers swappable per language. Provider request shapes below follow public docs as
// recalled and are UNVERIFIED against live accounts: test each before relying on it (proposal section 8).
import { LanguageCapability } from './models.js';
const SARVAM = { mr:'mr-IN', hi:'hi-IN', bn:'bn-IN', gu:'gu-IN', kn:'kn-IN', ml:'ml-IN', or:'od-IN', pa:'pa-IN', ta:'ta-IN', te:'te-IN', en:'en-IN' };
const providers = {
  sarvam: {
    async transcribe(buf, lang) {
      if (!process.env.SARVAM_API_KEY || !SARVAM[lang]) throw new Error('sarvam unavailable');
      const f = new FormData(); f.append('file', new Blob([buf], { type:'audio/wav' }), 'a.wav'); f.append('language_code', SARVAM[lang]);
      const r = await fetch('https://api.sarvam.ai/speech-to-text', { method:'POST', headers:{ 'api-subscription-key':process.env.SARVAM_API_KEY }, body:f });
      if (!r.ok) throw new Error('sarvam ' + r.status);
      return { transcript:(await r.json()).transcript, provider:'sarvam' };
    },
    async synthesize(text, lang) {
      if (!process.env.SARVAM_API_KEY || !SARVAM[lang]) throw new Error('sarvam tts unavailable');
      const r = await fetch('https://api.sarvam.ai/text-to-speech', { method:'POST', headers:{ 'api-subscription-key':process.env.SARVAM_API_KEY, 'Content-Type':'application/json' },
        body:JSON.stringify({ text, target_language_code:SARVAM[lang] }) });
      if (!r.ok) throw new Error('sarvam ' + r.status);
      return { audioBase64:(await r.json()).audios?.[0], mime:'audio/wav', provider:'sarvam' };
    } },
  bhashini: {
    async transcribe() { throw new Error('bhashini adapter not configured: implement pipeline call once access is approved'); }, // TODO
    async synthesize() { throw new Error('bhashini adapter not configured'); } } // TODO
};
async function chain(lang, op, ...args) {
  const cap = await LanguageCapability.findOne({ code:lang }).lean();
  const order = [cap?.providers?.primary || process.env.SPEECH_PRIMARY, cap?.providers?.backup || process.env.SPEECH_FALLBACK].filter(Boolean);
  for (const name of order) { try { return await providers[name][op](...args); } catch { /* try the next provider */ } }
  throw new Error('no speech provider available');
}
export const transcribe = (buf, lang) => chain(lang, 'transcribe', buf, lang);
export const synthesize = async (text, lang) => { try { return await chain(lang, 'synthesize', text, lang); } catch { return { audioBase64:null, text, fallback:'browser' }; } };
