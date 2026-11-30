import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const prov = { type:String, enum:['official','public_document','citizen_report','ai_analysis','demo'], default:'demo' };
const point = { type:{ type:String, enum:['Point'] }, coordinates:{ type:[Number], default:undefined } };
const withGeo = (schema, path='location') => { schema.index({ [path]:'2dsphere' }); return schema; };
export const User = model('User', new Schema({ name:String, phone:String, email:{ type:String, unique:true, sparse:true, lowercase:true, trim:true }, passwordHash:String,
  role:{ type:String, enum:['citizen','official','auditor','admin','volunteer'], default:'citizen' },
  language:{ type:String, default:'mr' }, village:String, demo:Boolean, consents:{ type:[String], default:[] } }, { timestamps:true }));
export const Place = model('Place', withGeo(new Schema({ type:String, names:{ type:Map, of:String }, aliases:[String], parent:Schema.Types.ObjectId, officialCode:String, location:point })));
export const Project = model('Project', withGeo(new Schema({ title:String, placeId:Schema.Types.ObjectId, village:String, department:String, contractor:String, status:String,
  recordedDelayReason:{ type:String, default:null }, location:point, provenance:prov,
  milestones:[{ name:String, plannedDate:Date, plannedPercent:Number }],
  timeline:[{ kind:{ type:String, enum:['milestone','inspection','repair','note'] }, note:String, percent:Number, actor:String, at:{ type:Date, default:Date.now }, provenance:prov }] })));
export const Financial = model('Financial', new Schema({ projectId:Schema.Types.ObjectId, type:{ type:String, enum:['estimated','sanctioned','released','spent'] },
  amountPaise:Number, date:Date, documentId:Schema.Types.ObjectId, documentTitle:String, page:Number, sourceLine:String,
  verification:{ type:String, enum:['verified','unverified'], default:'unverified' }, provenance:prov }));
export const Doc = model('Doc', new Schema({ title:String, source:String, projectId:Schema.Types.ObjectId, uploader:String, visibility:{ type:String, default:'public' },
  status:{ type:String, enum:['processing','ready','failed'], default:'processing' }, sha256:String, pages:Number, provenance:{ ...prov, default:'public_document' } }, { timestamps:true }));
export const DocPage = model('DocPage', new Schema({ documentId:Schema.Types.ObjectId, page:Number, text:String }));
export const Draft = model('Draft', new Schema({ sessionId:String, userId:String, fields:Object, version:{ type:Number, default:1 }, confirmedKey:String, complaintId:String,
  expiresAt:{ type:Date, default:() => new Date(Date.now() + 15*60e3), index:{ expires:0 } } }));
export const Complaint = model('Complaint', withGeo(new Schema({ publicId:{ type:String, unique:true }, citizenId:String, category:String, originalText:String, language:String, script:String,
  translatedText:String, translationProvider:String, placeId:Schema.Types.ObjectId, village:String, location:point, projectId:Schema.Types.ObjectId,
  status:{ type:String, enum:['submitted','acknowledged','in_progress','resolved','rejected'], default:'submitted' }, assignee:String, duplicateOf:Schema.Types.ObjectId,
  supporters:[String], events:[{ status:String, note:String, actor:String, at:{ type:Date, default:Date.now } }], provenance:prov }, { timestamps:true })));
export const Evidence = model('Evidence', new Schema({ complaintId:Schema.Types.ObjectId, fileKey:String, sha256:String, mime:String, uploadedAt:{ type:Date, default:Date.now }, reviewState:{ type:String, default:'unreviewed' } }));
export const VoiceSession = model('VoiceSession', new Schema({ userId:String, language:String, context:{ type:Object, default:{} },
  expiresAt:{ type:Date, default:() => new Date(Date.now() + 15*60e3), index:{ expires:0 } } }));
export const Poll = model('Poll', new Schema({ question:String, area:String, options:[{ id:String, label:String }], open:{ type:Boolean, default:true }, provenance:prov }));
export const Vote = model('Vote', (() => { const s = new Schema({ pollId:Schema.Types.ObjectId, userId:String, optionId:String }); s.index({ pollId:1, userId:1 }, { unique:true }); return s; })());
export const Suggestion = model('Suggestion', new Schema({ area:String, text:String, authorId:String, status:{ type:String, default:'open' } }, { timestamps:true }));
export const RightsCard = model('RightsCard', new Schema({ topic:String, keywords:[String], text:{ type:Map, of:String }, source:String, reviewedOn:Date }));
export const Notification = model('Notification', new Schema({ userId:String, ref:String, message:String, read:{ type:Boolean, default:false } }, { timestamps:true }));
const auditSchema = new Schema({ actor:String, action:String, ref:String, detail:Object, at:{ type:Date, default:Date.now } });
for (const op of ['updateOne','updateMany','findOneAndUpdate','deleteOne','deleteMany','findOneAndDelete','replaceOne']) auditSchema.pre(op, () => { throw new Error('audit log is append-only'); });
export const Audit = model('Audit', auditSchema);
export const LanguageCapability = model('LanguageCapability', new Schema({ code:{ type:String, unique:true }, name:String, native:String, script:String, rtl:Boolean,
  sarvamTTS:Boolean, bhashiniDetect:Boolean, status:{ type:String, enum:['planned','text','partial','full'], default:'planned' }, testedAccents:[String], limitations:[String],
  lastTested:Date, providers:{ primary:String, backup:String } }));
export const LanguageTestRun = model('LanguageTestRun', new Schema({ code:String, level:Number, test:String, provider:String, passed:Boolean, score:Number, at:{ type:Date, default:Date.now } }));
