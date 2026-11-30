# BolSakshi (बोलसाक्षी): voice-first civic platform (MERN)

React + Vite, Node + Express, MongoDB (Mongoose). Built from the proposal's section 21 scope. All data is fictional demo data.

## Run
```
# needs Node 20+ and MongoDB (local or Atlas)
cd server && npm i && cp .env.example .env && npm run seed && npm start   # API :4000
cd client && npm i && npm run dev                                          # app :5173
cd server && npm test                                                      # 7 logic tests
```
Sign in with demo accounts (citizen / official / auditor / admin) on the Sign in page. Open the app in Chrome on Android over HTTPS or localhost for the microphone.

## What works
- **Voice journey:** tap mic → 16 kHz WAV (AudioWorklet) → transcript you can edit → intent → clarification (place choices) → read-back → Confirm tap → complaint ID. Tap-to-interrupt cancels audio and stale requests. Text input always available.
- **Safety:** drafts are versioned; confirm names the version with an idempotency key; voice "yes" is disabled until a language is marked Fully tested (tap only); official writes are read back; audit log is append-only; AI never writes data or figures.
- **Grounded answers:** documents stored page by page; figures are found and verified in code on the cited page; sanctioned/released/spent/estimated kept separate; delay questions answer "no reason recorded" unless one is.
- **Views:** Near me map (OSM, blurred locations, repeated-problem rule), Project Passport + Reality Check timeline, Jan Sabha, rights cards, Language support registry (22 + English, all "Planned"), My reports + notifications, Official desk, Auditor (audit history, CSV with BOM and formula escaping, printable report).
- **Registry:** `PATCH /api/languages/:code` refuses a status above "planned" without a test date.

## Needs your keys or work before real use
- **Speech:** Bhashini adapter is a stub (apply for access). Sarvam calls are written from memory of its docs and are **untested**. With no keys, mic recording reports "unavailable" and typing works.
- **Gemini** (optional): set `GEMINI_API_KEY`; never use real citizen data on the free tier. Check the current model name.
- **Not built:** real phone OTP, scanned-PDF extraction, EXIF stripping/malware scan, true PDF files (printable HTML instead), MUI (plain CSS used), hands-free barge-in, offline, phone line.
- **Translations:** English plus draft Marathi/Hindi UI and voice templates (`reviewed:false`). The other 20 languages fall back to English until native speakers supply and review files in `client/src/locales`.
- **Untested:** I could not run the client build, MongoDB or any browser in my environment. Run `npm run build` and the demo script from proposal section 22 on a real phone first. The language test plan (section 9) still needs doing with native speakers.
