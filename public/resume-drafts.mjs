import {tr} from './i18n.mjs';
import {relevantExperiences, normalizeProfile, splitSkills, DEFAULT_CONFIG} from './engine.mjs';
import {getLanguage} from './i18n.mjs';
import {educationFields} from './resume-education.mjs';
import {normalizeAIHistory, applyAIWording} from './ai-review.mjs';

function textList(value, label) {
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) throw Error('Invalid resume ' + label);
  return [...new Set(value)];
}

function sectionOrder(value) {
  const keys = textList(value ?? DEFAULT_CONFIG.sections, 'sections');
  if (keys.length !== 3 || !keys.every(key => DEFAULT_CONFIG.sections.includes(key))) throw Error(tr('简历栏目顺序无效。'));
  return keys;
}

export function sourceLines(experience) {
  return String(experience.description || '').split('\n').map(line => line.trim()).filter(Boolean);
}

export function normalizeResumeDraft(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(tr('简历草稿格式无效。'));
  const bullets = Object.create(null);
  for (const [id, lines] of Object.entries(value.bullets ?? {})) bullets[id] = textList(lines, 'bullet selection');
  const draft = {
    template: value.template === 'compact' ? 'compact' : 'classic',
    sections:sectionOrder(value.sections),
    experienceIds:textList(value.experienceIds, 'experience selection'),
    skills:textList(value.skills, 'skill selection'),
    bullets, aiEdits:normalizeAIHistory(value.aiEdits || [])
  };
  if (value.archivedProfile) draft.archivedProfile = normalizeProfile(value.archivedProfile);
  return draft;
}

export function normalizeResumeDrafts(values = {}, jobs) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw Error(tr('简历草稿列表无效。'));
  const jobsSet = new Set(jobs.map(job => job.id));
  const result = Object.create(null);
  for (const [id, value] of Object.entries(values)) {
    if (!jobsSet.has(id)) throw Error(getLanguage()==='zh' ? '简历草稿对应的岗位缺失。' : 'A resume draft references a missing job.');
    result[id] = normalizeResumeDraft(value);
  }
  return result;
}

export function normalizeResumeVersion(version) {
  if (!version || typeof version.snapshot !== 'string') throw Error(tr('保存的简历版本无效。'));
  const value = {at:String(version.at || ''),template:version.template === 'compact' ? 'compact' : 'classic',
    experienceIds:textList(version.experienceIds ?? [], 'version experiences'),snapshot:version.snapshot,
    styleVersion:version.styleVersion || 1};
  if (![1,2].includes(value.styleVersion)) throw Error(tr('此简历样式版本暂不受支持。'));
  if (version.model) {
    const raw = version.model;
    const profile = normalizeProfile({...raw.profile, experiences:raw.experiences});
    value.model = {profile:{...profile, experiences:[]}, experiences:profile.experiences, template:value.template, sections:sectionOrder(raw.sections)};
  }
  return value;
}

export function defaultResumeDraft(job, profile, config) {
  const ranked = job ? relevantExperiences(job, profile) : profile.experiences;
  return {experienceIds:ranked.slice(0,3).map(row => row.id), bullets:Object.create(null),
    skills:[...new Set(splitSkills(profile.skills))], sections:[...config.sections],template:config.template,aiEdits:[]};
}

export function resolveResume(job, profile, config, stored) {
  const draft = stored || defaultResumeDraft(job, profile, config);
  const source = draft.archivedProfile || profile;
  const byId = new Map(source.experiences.map(row => [row.id, row]));
  const stale = {experiences:draft.experienceIds.filter(id => !byId.has(id)), bullets:[], skills:[]};
  const experiences = draft.experienceIds.filter(id => byId.has(id)).map(id => {
    const row = byId.get(id);
    const available = sourceLines(row);
    const selected = draft.bullets[id] || available;
    for (const line of selected) if (!available.includes(line)) stale.bullets.push({id,line});
    return {...row, description:selected.filter(line => available.includes(line)).join('\n')};
  });
  const confirmed = new Set(splitSkills(source.skills));
  stale.skills = draft.skills.filter(skill => !confirmed.has(skill));
  const selectedSkills = draft.skills.filter(skill => confirmed.has(skill));
  const printedProfile = Object.fromEntries(['name','email','phone','links',...educationFields].map(key => [key,source[key] || '']));
  printedProfile.education = structuredClone(source.education || []);
  printedProfile.skills = selectedSkills.join(', ');
  const material = {profile:printedProfile, experiences, template:draft.template, sections:draft.sections};
  return {draft, source, stale, material:applyAIWording(draft, material)};
}

export function draftFromVersion(model) {
  const source = normalizeProfile({...model.profile, experiences:model.experiences});
  return {...defaultResumeDraft(null,source,model), experienceIds:model.experiences.map(row => row.id),
    archivedProfile:source};
}

export function moveSelection(items, index, direction) {
  const next = index + direction;
  if (!Number.isInteger(index) || ![-1,1].includes(direction) || index < 0 || next < 0 || index >= items.length || next >= items.length) return items;
  const result = [...items];
  [result[index],result[next]] = [result[next],result[index]];
  return result;
}

export function hasStaleResumeChoices(stale) {
  return stale.experiences.length + stale.skills.length + stale.bullets.length > 0;
}

export function reconcileResumeChoices({draft, source}) {
  const experiences = new Map(source.experiences.map(row => [row.id,row]));
  const available = new Set(splitSkills(source.skills));
  const bullets = Object.create(null);
  for (const [id,lines] of Object.entries(draft.bullets)) {
    if (experiences.has(id)) {
      const current = new Set(sourceLines(experiences.get(id)));
      bullets[id] = lines.filter(line => current.has(line));
    }
  }
  return {...draft,experienceIds:draft.experienceIds.filter(id => experiences.has(id)),skills:draft.skills.filter(skill => available.has(skill)),bullets};
}
