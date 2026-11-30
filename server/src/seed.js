import 'dotenv/config'; import mongoose from 'mongoose';
import * as M from './models.js'; import { LANGUAGES } from './languages.js'; import { ingestDoc } from './services/documents.js';
await mongoose.connect(process.env.MONGO_URI);
await Promise.all(Object.values(M).filter(m => m.deleteMany && m !== M.Audit).map(m => m.deleteMany()));   // dev seed only; the Audit hook blocks this, so skip it below
await M.LanguageCapability.insertMany(LANGUAGES);
await M.User.insertMany([['citizen','Demo Citizen'],['official','Demo Officer'],['auditor','Demo Auditor'],['admin','Demo Admin']].map(([role,name]) => ({ role, name, village:'Demogaon', demo:true })));
const pt = (lng, lat) => ({ type:'Point', coordinates:[lng, lat] });
const v1 = await M.Place.create({ type:'village', names:{ en:'Demogaon', mr:'डेमोगाव' }, aliases:['डेमो गाव','demo gaon','demogaon'], location:pt(73.79, 19.99) });
await M.Place.create({ type:'village', names:{ en:'Testwadi', mr:'टेस्टवाडी' }, aliases:['testwadi','टेस्ट वाडी'], location:pt(73.85, 20.02) });
const p = await M.Project.create({ title:'Demo Gram Road (fictional)', village:'Demogaon', placeId:v1._id, department:'Demo PWD', contractor:'Demo Contractor Pvt Ltd (fictional)', status:'in progress',
  location:pt(73.79, 19.99), provenance:'demo', milestones:[{ name:'Base layer', plannedDate:new Date('2026-03-01'), plannedPercent:40 }, { name:'Surfacing', plannedDate:new Date('2026-08-01'), plannedPercent:90 }],
  timeline:[{ kind:'milestone', note:'Base layer complete', percent:40, actor:'seed', at:new Date('2026-03-10'), provenance:'demo' }] });
const doc = await ingestDoc({ title:'Demo sanction order.pdf', source:'Fictional demo document', projectId:p._id, uploader:'seed',
  pages:['Demo Gram Road order.\nEstimated cost: Rs 52,00,000', 'Technical sanction.\nSanctioned amount: Rs 45,00,000\nReleased so far: Rs 20,00,000'] });
await M.Financial.insertMany([['sanctioned',4500000_00,2,'Sanctioned amount: Rs 45,00,000'],['released',2000000_00,2,'Released so far: Rs 20,00,000'],['estimated',5200000_00,1,'Estimated cost: Rs 52,00,000']]
  .map(([type, amountPaise, page, sourceLine]) => ({ projectId:p._id, type, amountPaise, page, sourceLine, documentId:doc._id, documentTitle:doc.title, verification:'verified', provenance:'demo' })));
const cit = await M.User.findOne({ role:'citizen' });
await M.Complaint.insertMany([0, 1, 2].map(i => ({ publicId:'BS10000' + i, citizenId:String(cit._id), category:'road', originalText:'Pothole near school (demo)', language:'en', village:'Demogaon', placeId:v1._id, projectId:p._id,
  location:pt(73.79 + i * 0.0002, 19.99), events:[{ status:'submitted' }], provenance:'demo' })));
await M.Poll.create({ question:'Which repair should come first? (demo)', area:'Demogaon', options:[{ id:'a', label:'School road' }, { id:'b', label:'Market lane' }] });
await M.RightsCard.create([{ topic:'RTI', keywords:['rti','right to information'], text:{ en:'You can file a Right to Information application with the public authority and pay the prescribed fee. If you get no reply in 30 days, you can make a first appeal.' }, source:'rti.gov.in (verify before pilot)', reviewedOn:new Date() },
  { topic:'Grievance escalation', keywords:['escalate','grievance'], text:{ en:'If your local complaint is not answered, you can file on the official CPGRAMS portal.' }, source:'pgportal.gov.in (verify before pilot)', reviewedOn:new Date() }]);
console.log('Seeded. Demo accounts: citizen, official, auditor, admin. All data is fictional.'); process.exit(0);
