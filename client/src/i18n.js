import i18n from 'i18next'; import { initReactI18next } from 'react-i18next'; import en from './locales/en.json';
const files = import.meta.glob('./locales/*.json');
// Language files load on demand; languages without a file fall back to English (native review still needed).
const FONT = { Devanagari:'Noto+Sans+Devanagari', Bengali:'Noto+Sans+Bengali', 'Bengali-Assamese':'Noto+Sans+Bengali', Gujarati:'Noto+Sans+Gujarati', Kannada:'Noto+Sans+Kannada', Malayalam:'Noto+Sans+Malayalam',
  Odia:'Noto+Sans+Oriya', Gurmukhi:'Noto+Sans+Gurmukhi', Tamil:'Noto+Sans+Tamil', Telugu:'Noto+Sans+Telugu', 'Perso-Arabic':'Noto+Nastaliq+Urdu', 'Meitei Mayek':'Noto+Sans+Meetei+Mayek', 'Ol Chiki':'Noto+Sans+Ol+Chiki' };
i18n.use(initReactI18next).init({ lng:'en', fallbackLng:'en', resources:{ en:{ translation:en } }, interpolation:{ escapeValue:false } });
export async function setLanguage(code, lang) {
  const f = files[`./locales/${code}.json`];
  if (f && !i18n.hasResourceBundle(code, 'translation')) i18n.addResourceBundle(code, 'translation', (await f()).default);
  await i18n.changeLanguage(code);
  document.documentElement.dir = lang?.rtl ? 'rtl' : 'ltr'; document.documentElement.lang = code;
  const fam = FONT[lang?.script]; if (fam && !document.getElementById('f-' + fam)) { const l = document.createElement('link'); l.id = 'f-' + fam; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`; document.head.appendChild(l); }
}
export default i18n;
