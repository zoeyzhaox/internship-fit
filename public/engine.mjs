import {normalizeSourceData} from './source-data.mjs';
import {educationEntries, normalizeEducation} from './resume-education.mjs';
import {tr} from './i18n.mjs';
import {SKILLS, containsSkill, splitSkills, uniqueSkills, distinctSkillLabels, extractedSkills, skillEvidence} from './skills.mjs';
import {normalizeReviews, normalizeSchedule, normalizeStanding, normalizeGraduation, validateProfileTerms} from './qualifications.mjs';
export {SKILLS, containsSkill, splitSkills};
export {assess} from './qualifications.mjs';
export const DEFAULT_CONFIG = {
  version:1, name:'Internship Fit', accent:'#2b54ed', target:tr("第一次找实习的本科生"),
  weights:{skills:55,interests:30,location:15}, paidOnly:false,remoteOnly:false,hideBlocked:false,strictUnknown:false,
  preferredLocation:'', customSkills:'', interests:'', template:'classic', sections:['education','experience','skills'],
  sources:[], prompt:'Select the most relevant real experiences. Explain relevance with exact job evidence. Never invent skills, numbers, achievements or qualifications.'
};
export const EMPTY_PROFILE={name:'',email:'',phone:'',links:'',school:'',major:'',graduation:'',skills:'',location:'',availability:'',graduationMonth:'',classStanding:'',availableFrom:'',availableTo:'',weeklyHours:'',experiences:[]};
export const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeURL(s){try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}}
export function draftJob(text, customSkills = '', extract = true){
  return {title:'',company:'',description:text,url:'',location:'',remote:'unknown',paid:'unknown',status:'unknown',
    skills:extract ? extractedSkills(skillEvidence(text,customSkills)) : [],requiredSkills:[],majorTerms:'',gradMin:'',gradMax:'',
    undergraduate:'unknown',workAuthNote:'',evidence:'',verified:false,source:'manual',demo:false};
}
export function validateConfig(raw){
  if(!raw||typeof raw!=='object'||raw.version!==1)throw Error(tr("配置版本应为 1。"));
  const c=structuredClone(DEFAULT_CONFIG);
  for(const k of ['name','target','preferredLocation','customSkills','interests','prompt']) if(raw[k]!==undefined){if(typeof raw[k]!=='string'||raw[k].length>4000)throw Error(tr("配置文字无效：")+k);c[k]=raw[k];}
  if(raw.accent!==undefined){if(!/^#[0-9a-f]{6}$/i.test(raw.accent))throw Error(tr("主题色应为六位十六进制颜色。"));c.accent=raw.accent;}
  for(const k of ['paidOnly','remoteOnly','hideBlocked','strictUnknown'])if(raw[k]!==undefined){if(typeof raw[k]!=='boolean')throw Error(tr("筛选条件格式错误。"));c[k]=raw[k];}
  if(raw.weights){for(const k of ['skills','interests','location']){const n=Number(raw.weights[k]);if(!Number.isFinite(n)||n<0||n>100)throw Error(tr("权重必须在 0–100 之间。"));c.weights[k]=n;}if(Object.values(c.weights).every(n=>n===0))throw Error(tr("至少设置一个大于 0 的权重。"));}
  if(raw.template!==undefined){if(!['classic','compact'].includes(raw.template))throw Error(tr("未知简历模板。"));c.template=raw.template;}
  if(raw.sections!==undefined){if(!Array.isArray(raw.sections)||raw.sections.length!==3||new Set(raw.sections).size!==3||raw.sections.some(s=>!['education','experience','skills'].includes(s)))throw Error(tr("简历栏目必须包含教育、经历、技能，且不重复。"));c.sections=[...raw.sections];}
  if(raw.sources!==undefined){if(!Array.isArray(raw.sources)||raw.sources.length>20)throw Error(tr("最多配置 20 个岗位来源。"));c.sources=raw.sources.map(s=>{if(!['greenhouse','lever'].includes(s.type)||!/^[a-zA-Z0-9_-]{1,80}$/.test(s.board))throw Error(tr("岗位来源类型或公司标识无效。"));return {type:s.type,board:s.board,label:String(s.label||s.board).slice(0,100)};});}
  return c;
}
export function relevantExperiences(job,p){return [...p.experiences].map(e=>({...e,relevance:uniqueSkills(job.skills||[]).filter(s=>containsSkill([e.title,e.description,e.skills].join(' '),s)).length})).sort((a,b)=>b.relevance-a.relevance);}
export function resumeHTML(profile, experiences, config) {
  const esc = escapeHTML;
  const email = String(profile.email || '').trim();
  const emailLink = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)
    ? `<a href="mailto:${esc(encodeURIComponent(email).replace('%40','@'))}">${esc(email)}</a>` : esc(email);
  const urls = String(profile.links || '').trim().split(/[\s,，]+/).filter(Boolean);
  const contacts = [emailLink, esc(profile.phone), ...urls.map(value => {
    const url = safeURL(value);
    return url ? `<a href="${esc(url)}">${esc(value)}</a>` : esc(value);
  })].filter(Boolean).join(' · ');
  const education = educationEntries(profile).map(entry => {
    const date = entry.graduationMonth || entry.graduation;
    const program = [entry.degree, entry.major, entry.secondMajor].filter(Boolean).join(' · ');
    const extra = [entry.gpa && 'GPA: ' + entry.gpa, entry.honors].filter(Boolean).join(' · ');
    return `<article><div class="line"><b>${esc(entry.school)}</b><span>${esc(date)}</span></div>${program ? `<p>${esc(program)}</p>` : ''}${extra ? `<p>${esc(extra)}</p>` : ''}</article>`;
  }).join('');
  const experience = experiences.map(entry => {
    const bullets = String(entry.description || '').split('\n').map(line => line.trim()).filter(Boolean);
    return `<article><div class="line"><b>${esc(entry.title)}</b><span>${esc(entry.dates)}</span></div>${entry.organization ? `<p>${esc(entry.organization)}</p>` : ''}${bullets.length ? `<ul>${bullets.map(line => `<li>${esc(line.replace(/^[-•]\s*/,''))}</li>`).join('')}</ul>` : ''}</article>`;
  }).join('');
  const skills = String(profile.skills || '').trim();
  const blocks = {education, experience, skills:skills ? `<p>${esc(skills)}</p>` : ''};
  const titles = {education:'Education', experience:'Experience &amp; Projects', skills:'Skills'};
  const sections = config.sections.filter(key => blocks[key]).map(key => `<section><h2>${titles[key]}</h2>${blocks[key]}</section>`).join('');
  const template = config.template === 'compact' ? 'compact' : 'classic';
  return `<div class="resume-sheet ${template}"><h1>${esc(profile.name || 'Your name')}</h1>${contacts ? `<p class="contact">${contacts}</p>` : ''}${sections}</div>`;
}
export function normalizeJob(raw, options = {}){
  if(!raw||typeof raw!=='object'||typeof raw.title!=='string'||!raw.title.trim()||typeof raw.description!=='string')throw Error(tr("岗位需要 title 和 description 文字字段。"));
  const j=draftJob(raw.description, '', raw.skills === undefined);
  for(const k of ['title','company','location','majorTerms','workAuthNote','evidence'])if(raw[k]!==undefined)j[k]=String(raw[k]);
  j.id=typeof raw.id==='string'?raw.id:crypto.randomUUID();
  if(!j.id||[tr("__proto__"),tr("constructor"),'prototype'].includes(j.id))throw Error(tr("岗位 ID 无效。"));
  j.url=safeURL(raw.url);j.verified=raw.verified===true;j.demo=raw.demo===true;
  for(const k of ['paid','remote','undergraduate'])if(['yes','no','unknown'].includes(raw[k]))j[k]=raw[k];
  for(const k of ['gradMin','gradMax'])if(raw[k]!==undefined&&raw[k]!==''){if(!/^20\d{2}$/.test(String(raw[k])))throw Error(tr("毕业年份应为 2000–2099。"));j[k]=String(raw[k]);}
  if(j.gradMin&&j.gradMax&&Number(j.gradMin)>Number(j.gradMax))throw Error(tr("毕业年份下限不能大于上限。"));
  for(const k of ['skills','requiredSkills'])if(raw[k]!==undefined){if(!Array.isArray(raw[k])||raw[k].some(x=>typeof x!=='string'))throw Error(tr("技能必须是文字数组。"));j[k]=distinctSkillLabels(raw[k]);}
  j.gradMinMonth=raw.gradMinMonth || '';
  j.gradMaxMonth=raw.gradMaxMonth || '';
  normalizeGraduation(j);
  j.classStanding=normalizeStanding(raw.classStanding);
  Object.assign(j, normalizeSchedule(raw,'startDate','endDate','hoursPerWeek'));
  j.conditionReviews=normalizeReviews(raw.conditionReviews);
  j.source=typeof raw.source==='string'?raw.source:'manual';j.status=raw.status==='closed'?'closed':'unknown';j.checkedAt=typeof raw.checkedAt==='string'?raw.checkedAt:'';
  if(raw.sourceData)j.sourceData=normalizeSourceData(raw.sourceData);
  return j;
}
export function normalizeProfile(raw){
  if(!raw||typeof raw!=='object')throw Error(tr("个人档案格式错误。"));
  const p=structuredClone(EMPTY_PROFILE);
  for(const k of Object.keys(p).filter(k=>k!=='experiences')){if(raw[k]!==undefined&&typeof raw[k]!=='string')throw Error(tr("个人档案字段必须是文字。"));p[k]=raw[k]||'';}
  if(raw.sample === true)p.sample=true;
  if(!Array.isArray(raw.experiences))throw Error(tr("个人档案格式错误。"));
  p.experiences=raw.experiences.map(e=>{if(!e||typeof e!=='object')throw Error(tr("经历格式错误。"));const o={};for(const k of ['id','title','organization','dates','description','skills'])o[k]=String(e[k]||'');if(!o.id)o.id=crypto.randomUUID();return o;});
  if(new Set(p.experiences.map(e=>e.id)).size!==p.experiences.length)throw Error(tr("经历 ID 重复。"));
  for (const key of ['degree','secondMajor','gpa','honors']) {
    if (raw[key] !== undefined && typeof raw[key] !== 'string') throw Error(tr("个人档案字段必须是文字。"));
    p[key] = raw[key] || '';
  }
  p.education = normalizeEducation(raw.education);
  validateProfileTerms(p);
  return p;
}
