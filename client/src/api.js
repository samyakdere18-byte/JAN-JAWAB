let token = sessionStorage.getItem('bs_token');
export const setToken = t => { token = t; t ? sessionStorage.setItem('bs_token', t) : sessionStorage.removeItem('bs_token'); };
export async function api(path, { method = 'GET', body, form, raw } = {}) {
  const r = await fetch('/api' + path, { method, headers:{ ...(token && { Authorization:'Bearer ' + token }), ...(body && { 'Content-Type':'application/json' }) }, body: form || (body && JSON.stringify(body)) });
  if (raw && r.ok) return r;
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Request failed'), { status:r.status, data:j }); return j;
}
export async function download(path, name) { const r = await api(path, { raw:true }), a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name; a.click(); }
