// Browsers record different formats (Chrome WebM, Safari MP4); raw PCM -> 16 kHz mono WAV avoids that.
export function resample(data, from, to = 16000) {
  if (from === to) return data; const ratio = from / to, out = new Float32Array(Math.floor(data.length / ratio));
  for (let i = 0; i < out.length; i++) { const p = i * ratio, i0 = Math.floor(p), i1 = Math.min(i0 + 1, data.length - 1); out[i] = data[i0] + (data[i1] - data[i0]) * (p - i0); }
  return out;
}
export function encodeWav(samples, rate = 16000) {
  const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true)); return new Blob([buf], { type:'audio/wav' });
}
