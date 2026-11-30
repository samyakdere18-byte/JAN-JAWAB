import crypto from 'crypto'; import { Doc, DocPage } from '../models.js'; import { httpError } from '../lib/http.js';
// Page-by-page text. Scanned PDFs (no text layer) need OCR/Gemini extraction: TODO, flagged as failed for now.
export async function parsePages(file, rawPages) {
  if (rawPages) return JSON.parse(rawPages);
  if (!file) throw httpError(400, 'Send a file or a pages array.');
  if (file.mimetype === 'application/pdf') {
    const { default:pdf } = await import('pdf-parse'), pages = [];
    await pdf(file.buffer, { pagerender: p => p.getTextContent().then(tc => { const s = tc.items.map(i => i.str).join(' '); pages.push(s); return s; }) });
    if (!pages.some(p => p.trim())) throw httpError(422, 'No text layer found. Scanned PDFs need extraction, which is not built yet.');
    return pages;
  }
  return file.buffer.toString('utf8').split('\f');
}
export async function ingestDoc({ title, source, projectId, uploader, pages }) {
  const d = await Doc.create({ title, source, projectId, uploader, pages:pages.length, sha256:crypto.createHash('sha256').update(pages.join('\f')).digest('hex') });
  await DocPage.insertMany(pages.map((text, i) => ({ documentId:d._id, page:i + 1, text })));
  d.status = 'ready'; await d.save(); return d;
}
