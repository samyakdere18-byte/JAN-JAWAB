import { classify } from './gemini.js';
export const INTENTS = ['report_issue','track_complaint','ask_budget','ask_project_status','find_projects','explain_document','ask_rights','find_patterns',
  'participate','notifications','export','navigate','confirm','cancel','correct','unknown'];
const rules = [
 ['confirm', /^\s*(yes|haan|ho|हो|हाँ|होय|confirm)\b|नोंदवा/i], ['cancel', /^\s*(no|cancel|nahi|नाही|नहीं|रद्द)\b/i],
 ['track_complaint', /(previous|my) complaint|status of my|तक्रारीचं काय|मेरी शिकायत/i], ['notifications', /my updates|read.*updates|माझे अपडेट/i],
 ['ask_project_status', /why.*(delay|incomplete|finished|not done)|पूर्ण का/i], ['ask_budget', /sanction|allocat|budget|fund|निधी|मंजूर|बजट/i],
 ['explain_document', /explain.*document|document.*explain|दस्तऐवज/i], ['find_projects', /projects? near|nearby projects|जवळील प्रकल्प/i],
 ['find_patterns', /repeated|keep failing|recurring|pattern/i], ['ask_rights', /\brti\b|right to information|my rights|escalate|हक्क|अधिकार/i],
 ['participate', /\b(i support|suggest|vote|poll)\b|सुचवा|मतदान/i], ['export', /download|export/i],
 ['navigate', /^\s*(open|go to|show) (my )?(reports|map|projects|rights|languages)/i],
 ['report_issue', /report|complain|pothole|damaged|leak|broken|तक्रार|खराब|गड्ढ|शिकायत/i]];
const CATS = [['road', /road|pothole|रस्ता|सडक|गड्ढ/i], ['water', /water|leak|पाणी|पानी/i], ['streetlight', /light|दिवा|बत्ती/i], ['waste', /waste|garbage|कचरा/i]];
export const categoryOf = t => CATS.find(([, re]) => re.test(t))?.[0] ?? 'road';
export async function understand(text = '') {
  const t = text.trim(), ai = await classify(t);           // Gemini when configured; validated
  if (ai) return { ...ai, text:t, category: ai.category || categoryOf(t) };
  const hit = rules.find(([, re]) => re.test(t));
  return { intent: hit ? hit[0] : 'unknown', category: categoryOf(t), text:t };
}
