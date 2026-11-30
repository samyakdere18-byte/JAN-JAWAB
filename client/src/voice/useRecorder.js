import { useRef, useState } from 'react'; import { resample, encodeWav } from './wav';
// Mic opens only after a tap; recording ends by tap or at 30 s. Raw audio is never stored client-side beyond this call.
export function useRecorder({ maxSeconds = 30, onAutoStop } = {}) {
  const ref = useRef({}), [level, setLevel] = useState(0), [secs, setSecs] = useState(0);
  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio:{ noiseSuppression:true, echoCancellation:true, channelCount:1 } });
    const ctx = new AudioContext(); await ctx.audioWorklet.addModule('/pcm-worklet.js');
    const src = ctx.createMediaStreamSource(stream), node = new AudioWorkletNode(ctx, 'pcm'), chunks = [];
    node.port.onmessage = e => { chunks.push(e.data); setLevel(Math.sqrt(e.data.reduce((s, x) => s + x * x, 0) / e.data.length)); };
    src.connect(node); const t0 = Date.now();
    const timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); setSecs(s); if (s >= maxSeconds) onAutoStop?.(); }, 250);
    ref.current = { stream, ctx, node, chunks, timer };
  }
  async function stop() {
    const { stream, ctx, node, chunks, timer } = ref.current; clearInterval(timer); node.disconnect(); stream.getTracks().forEach(t => t.stop());
    const rate = ctx.sampleRate; await ctx.close(); const n = chunks.reduce((s, c) => s + c.length, 0), all = new Float32Array(n); let o = 0; chunks.forEach(c => { all.set(c, o); o += c.length; });
    setLevel(0); setSecs(0); return encodeWav(resample(all, rate));
  }
  return { start, stop, level, secs };
}
