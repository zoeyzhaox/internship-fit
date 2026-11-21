const vocabulary = {
  Python: [], SQL: [], Excel: [], R: ['R语言', 'R 语言'], JavaScript: ['JS'], TypeScript: ['TS'], React: ['React.js'],
  Figma: [], Tableau: [], 'Power BI': ['PowerBI'], Statistics: ['统计学', '统计'], Research: ['研究', '科研'],
  Writing: ['写作'], Communication: ['沟通', '沟通能力'], 'Project management': ['项目管理'],
  Java: [], 'C++': [], 'C#': [], MATLAB: [], 'Machine learning': ['机器学习'], 'Data analysis': ['数据分析'],
  Git: [], 'User research': ['用户研究'], 'Linear algebra': ['线性代数'], 'Data visualization': ['数据可视化'],
  'Financial modeling': ['财务建模'], 'Technical writing': ['技术写作']
};
export const SKILLS = Object.keys(vocabulary);
export const splitSkills = value => String(value || '').split(/[,，;；\n]/).map(s => s.trim()).filter(Boolean);
const fold = s => String(s || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const names = new Map(SKILLS.flatMap(key => [key, ...vocabulary[key]].map(alias => [fold(alias), key])));
export const canonicalSkill = name => names.get(fold(name)) || String(name || '').normalize('NFKC').trim();
export function uniqueSkills(values) {
  const output = new Map();
  for (const value of values) {
    const canonical = canonicalSkill(value);
    if (canonical && !output.has(fold(canonical))) output.set(fold(canonical), canonical);
  }
  return [...output.values()];
}
export function distinctSkillLabels(values) {
  const seen = new Set(), result = [];
  for (const value of values) {
    const label = String(value || '').trim(), key = fold(canonicalSkill(label));
    if (!key || seen.has(key)) continue;
    result.push(label);
    seen.add(key);
  }
  return result;
}
export function appendConfirmedSkill(original, candidate) {
  const text = String(original || '');
  if (splitSkills(text).some(s=>sameSkill(s,candidate))) return text;
  return text.trim() ? text + ', ' + candidate : candidate;
}
export const sameSkill = (a, b) => fold(canonicalSkill(a)) === fold(canonicalSkill(b));
function termPattern(term) {
  const safe = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const left = /^[a-z0-9]/i.test(term) ? '(?<![a-z0-9])' : '';
  const right = /[a-z0-9+#]$/i.test(term) ? '(?![a-z0-9+#])' : '';
  return new RegExp(left + safe + right, 'ig');
}
function aliases(term) {
  const canonical = canonicalSkill(term);
  return canonical ? [canonical, ...(Object.hasOwn(vocabulary, canonical) ? vocabulary[canonical] : [])] : [];
}
export function containsSkill(text, term) {
  return aliases(term).some(alias => termPattern(fold(alias)).test(fold(text)));
}
const negative = /\b(?:not (?:required|needed|necessary|essential|expected)|(?:no|without) (?:prior )?(?:experience|knowledge|proficiency)|not familiar with|no need (?:for|to know)|not necessary to know|(?:do(?:es)? not|don['’]t|doesn['’]t) (?:require|need|expect)|not expected to know)\b|不(?:作要求|需要|要求|做要求|熟悉)|无需|不必|不作为.{0,6}要求/i;
const preferred = /\b(?:preferred|optional|bonus|a plus|nice[- ]to[- ]have|desirable)\b|优先|加分|可选/i;
const required = /\b(?:required|must|essential|mandatory|need(?:ed)?|requires?)\b|必需|必须|必备|要求/i;
function classify(fragment) {
  if (negative.test(fragment) || /\bno\b.{0,65}\b(?:required|needed|necessary|experience)\b/i.test(fragment)) return 'notRequired';
  if (preferred.test(fragment)) return 'preferred';
  if (required.test(fragment)) return 'required';
  return 'mentioned';
}
// Split at a conjunction only when the preceding clause has its own qualifier.
function clauses(sentence) {
  return sentence.split(/\s+(?:but|however|whereas)\s+|但(?:是)?|不过|[,，]\s*(?=(?:[^,，]{1,50})(?:\bis\b|\bare\b|是|需|必|优先))|(?<=(?:required|preferred|needed|optional|plus|mandatory))\s+and\s+|(?<=必需|必备|优先|加分)[，、和]/i);
}
export function skillEvidence(text, custom = '') {
  const candidates = uniqueSkills([...SKILLS, ...splitSkills(custom)]);
  const result = [];
  for (const sentence of String(text || '').match(/[^!?。！？\n;；]+(?:[!?。！？;；]|$|(?=\n))/g) || []) {
    for (const part of sentence.split(/(?<=\.)\s+/)) {
      for (const clause of clauses(part)) {
        const kind = classify(clause);
        for (const skill of candidates) {
          if (containsSkill(clause, skill)) result.push({skill, kind, quote:part.trim()});
        }
      }
    }
  }
  return result;
}
export function extractedSkills(evidence) {
  return uniqueSkills(evidence.filter(item => item.kind !== 'notRequired').map(item => item.skill));
}
export function experienceCandidates(profile, custom) {
  const existing = splitSkills(profile.skills);
  const result = [];
  for (const exp of profile.experiences || []) {
    const evidence = skillEvidence([exp.title, exp.description].join('\n'), custom);
    const explicit = splitSkills(exp.skills).map(skill => ({skill, kind:'mentioned', quote:exp.skills}));
    for (const item of [...explicit, ...evidence]) {
      if (item.kind === 'notRequired' || existing.some(skill => sameSkill(skill, item.skill)) || result.some(row => sameSkill(row.skill, item.skill))) continue;
      result.push({skill:canonicalSkill(item.skill), title:exp.title, quote:item.quote});
    }
  }
  return result;
}
export function searchMatches(job, query) {
  const term = fold(query);
  if (!term) return [];
  const hits = ['title', 'company', 'location', 'description'].filter(field => fold(job[field]).includes(term));
  for (const field of ['skills','requiredSkills']) {
    if ((job[field] || []).some(s => aliases(s).some(a => fold(a).includes(term)) || sameSkill(s, term))) hits.push(field);
  }
  return hits;
}
export const aliasSummary = () => Object.entries(vocabulary).filter(([, variants]) => variants.length).map(([name, variants]) => [name, ...variants].join(' / ')).join(', ');
