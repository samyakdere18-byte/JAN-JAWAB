// Seed for the language registry (stored in MongoDB as LanguageCapability). All start "planned";
// never claim more without a dated test. [code, English, native, script, rtl, sarvamTTS, bhashiniDetect]
const rows = [
 ['as','Assamese','অসমীয়া','Bengali-Assamese',0,0,1],['bn','Bengali','বাংলা','Bengali',0,1,1],
 ['brx','Bodo','बड़ो','Devanagari',0,0,0],['doi','Dogri','डोगरी','Devanagari',0,0,1],
 ['gu','Gujarati','ગુજરાતી','Gujarati',0,1,1],['hi','Hindi','हिन्दी','Devanagari',0,1,1],
 ['kn','Kannada','ಕನ್ನಡ','Kannada',0,1,1],['ks','Kashmiri','کٲشُر','Perso-Arabic',1,0,1],
 ['kok','Konkani','कोंकणी','Devanagari',0,0,1],['mai','Maithili','मैथिली','Devanagari',0,0,0],
 ['ml','Malayalam','മലയാളം','Malayalam',0,1,1],['mni','Manipuri (Meitei)','ꯃꯤꯇꯩꯂꯣꯟ','Meitei Mayek',0,0,1],
 ['mr','Marathi','मराठी','Devanagari',0,1,1],['ne','Nepali','नेपाली','Devanagari',0,0,1],
 ['or','Odia','ଓଡ଼ିଆ','Odia',0,1,1],['pa','Punjabi','ਪੰਜਾਬੀ','Gurmukhi',0,1,1],
 ['sa','Sanskrit','संस्कृतम्','Devanagari',0,0,1],['sat','Santali','ᱥᱟᱱᱛᱟᱲᱤ','Ol Chiki',0,0,1],
 ['sd','Sindhi','سنڌي','Perso-Arabic',1,0,1],['ta','Tamil','தமிழ்','Tamil',0,1,1],
 ['te','Telugu','తెలుగు','Telugu',0,1,1],['ur','Urdu','اردو','Perso-Arabic',1,0,0]];
const base = { status:'planned', testedAccents:[], limitations:[], lastTested:null, providers:{ primary:'bhashini', backup:null } };
export const LANGUAGES = [
  ...rows.map(([code,name,native,script,rtl,sTTS,det]) => ({ code,name,native,script,rtl:!!rtl,sarvamTTS:!!sTTS,bhashiniDetect:!!det,...base,
    providers:{ primary:'bhashini', backup: sTTS ? 'sarvam' : null } })),
  { code:'en', name:'English', native:'English', script:'Latin', rtl:false, sarvamTTS:true, bhashiniDetect:true, ...base, providers:{ primary:'bhashini', backup:'sarvam' } }];
