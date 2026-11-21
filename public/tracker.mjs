import {tr} from './i18n.mjs';

// Existing status values remain valid. A terminal stage can have an unknown outcome.
export const STAGES = Object.freeze({
  saved: '已收藏', prepared: '材料已准备', applied: '已投递',
  interview: '面试中', offer: '收到录用意向', closed: '已结束',
});
export const OUTCOMES = Object.freeze({
  unknown: '未记录结果', accepted: '已接受录用', declined: '已谢绝录用',
  rejected: '申请未获通过', withdrawn: '主动撤回', jobClosed: '岗位已关闭',
});
export const DEFAULT_TRACKER_FILTERS = Object.freeze({
  query: '', stage: '', outcome: '', due: '', sort: 'updatedAt',
});
const dateFields = ['appliedDate', 'deadline', 'followUpDate'];

function dateValue(value, field) {
  if (value == null || value === '') return '';
  const iso = typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value);
  const ms = iso ? Date.parse(value + 'T12:00:00Z') : NaN;
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) {
    const error = Error(tr('申请日期无效，请输入有效的年月日。'));
    error.field = field;
    throw error;
  }
  return value;
}

export function normalizeRecordFields(raw) {
  const status = raw.status ?? 'saved';
  const outcome = raw.outcome ?? 'unknown';
  if (typeof status !== 'string' || typeof outcome !== 'string' ||
      !Object.hasOwn(STAGES, status) || !Object.hasOwn(OUTCOMES, outcome)) {
    throw Error(tr('申请阶段或结果无效。'));
  }
  if (outcome !== 'unknown' && status !== 'closed') {
    const error = Error(tr('记录最终结果时，请将申请阶段设为已结束。'));
    error.field = 'status';
    throw error;
  }
  const fields = {
    status, outcome, note: String(raw.note ?? ''), nextAction: String(raw.nextAction ?? ''),
    updatedAt: String(raw.updatedAt ?? ''),
  };
  for (const key of dateFields) fields[key] = dateValue(raw[key], key);
  return fields;
}

export function newRecord(now = new Date()) {
  return {...normalizeRecordFields({updatedAt: now.toISOString()}), resumeVersions: []};
}

// Validate the entire change before applying fields; saving an unedited record is a no-op.
export function updateRecord(record, values, now = new Date()) {
  const before = normalizeRecordFields(record);
  const after = normalizeRecordFields({...before, ...values, updatedAt: before.updatedAt});
  if (Object.keys(before).every(key => before[key] === after[key])) return false;
  Object.assign(record, after, {updatedAt: now.toISOString()});
  return true;
}

function localDay(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
function dueFilter(record, filter, today, lastDay) {
  if (!filter) return true;
  if (record.status === 'closed') return false;
  if (filter === 'followUp') return Boolean(record.followUpDate && record.followUpDate <= today);
  if (filter === 'overdue') return Boolean(record.deadline && record.deadline < today);
  return Boolean(record.deadline && record.deadline >= today && record.deadline <= lastDay);
}
function sortValue(record, key) {
  if (key !== 'updatedAt') return record[key] || null;
  const value = Date.parse(record.updatedAt);
  return Number.isFinite(value) ? value : null;
}

export function trackerRows(jobs, records, filters = DEFAULT_TRACKER_FILTERS, today = new Date()) {
  const day = localDay(today);
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + 6); // Seven calendar days including today, even across DST.
  const end = localDay(lastDay);
  const query = String(filters.query || '').trim().toLocaleLowerCase();
  const key = dateFields.includes(filters.sort) ? filters.sort : 'updatedAt';
  const descending = key === 'updatedAt' || key === 'appliedDate';
  const rows = [];
  for (const job of jobs) {
    if (!Object.hasOwn(records, job.id)) continue;
    const record = records[job.id];
    if (filters.stage && record.status !== filters.stage) continue;
    if (filters.outcome && (record.outcome || 'unknown') !== filters.outcome) continue;
    if (!dueFilter(record, filters.due, day, end)) continue;
    if (query && ![job.title, job.company].some(value => String(value || '').toLocaleLowerCase().includes(query))) continue;
    rows.push({job, record});
  }
  return rows.sort((a, b) => {
    const first = sortValue(a.record, key), second = sortValue(b.record, key);
    if (first == null || second == null) return Number(first == null) - Number(second == null);
    return (first < second ? -1 : first > second ? 1 : 0) * (descending ? -1 : 1);
  });
}
