import {tr} from './i18n.mjs';

export const educationFields = ['school','major','secondMajor','degree','graduation','graduationMonth','gpa','honors'];

export function normalizeEducation(rows = []) {
  if (!Array.isArray(rows)) throw Error(tr('教育经历应为列表。'));
  return rows.map(row => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw Error(tr('教育经历条目格式无效。'));
    const entry = {};
    for (const key of educationFields) {
      const value = row[key] ?? '';
      if (typeof value !== 'string') throw Error(tr('教育经历字段应为文字。'));
      entry[key] = value;
    }
    return entry;
  });
}

export function educationEntries(profile) {
  return normalizeEducation([profile, ...(profile.education || [])])
    .filter(entry => Object.values(entry).some(value => value.trim()));
}
