// Reviewed templates come first; free text is never machine-translated silently.
// mr/hi strings are DRAFTS: reviewed:false until a native speaker signs off (see proposal section 9).
export const reviewed = { en: true, mr: false, hi: false };
const T = {
 en: { askPlace:'Which village and which part of the road? Please choose one.', readback:'I understood: "{text}" at {place}. It is saved in BolSakshi, not yet sent to a government office. Shall I submit it?',
       tapConfirm:'Please tap Confirm to save. Voice confirmation is not yet verified for this language.', saved:'Saved. Your complaint ID is {id}.',
       notFound:'I could not find this in the records.', notRecorded:'No reason is recorded.', figure:'{type} amount: {amount}. Source: {doc}, page {page}.',
       noFigure:'I could not verify a figure for this in the documents.', login:'Please sign in to see your complaints.', unknown:'I did not understand. Please say it another way or type it.' },
 mr: { askPlace:'कोणते गाव आणि रस्त्याचा कोणता भाग? कृपया एक निवडा.', readback:'मला असे समजले: "{text}", ठिकाण: {place}. हे बोलसाक्षीमध्ये जतन आहे, सरकारी कार्यालयाकडे अजून पाठवलेले नाही. मी सादर करू का?',
       tapConfirm:'जतन करण्यासाठी कृपया पुष्टी बटण दाबा.', saved:'जतन झाले. तुमचा तक्रार क्रमांक {id} आहे.', notFound:'हे नोंदींमध्ये सापडले नाही.', notRecorded:'कारण नोंदवलेले नाही.' },
 hi: { askPlace:'कौन सा गाँव और सड़क का कौन सा हिस्सा? कृपया एक चुनें।', readback:'मैंने समझा: "{text}", स्थान: {place}. यह बोलसाक्षी में सहेजा है, सरकारी कार्यालय को अभी नहीं भेजा गया। क्या मैं जमा करूँ?',
       tapConfirm:'सहेजने के लिए कृपया पुष्टि बटन दबाएँ।', saved:'सहेजा गया। आपकी शिकायत संख्या {id} है।', notFound:'यह रिकॉर्ड में नहीं मिला।', notRecorded:'कारण दर्ज नहीं है।' }
};
export function t(lang, key, vars = {}) {
  const useLang = T[lang]?.[key] ? lang : 'en';
  const text = T[useLang][key].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return { text, textLang: useLang };
}
