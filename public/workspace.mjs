import {getLanguage, tr} from './i18n.mjs';
import {normalizeJob, normalizeProfile, validateConfig} from './engine.mjs';
import {normalizeRecordFields} from './tracker.mjs';
import {normalizeResumeDrafts, normalizeResumeVersion} from './resume-drafts.mjs';

export const workspaceText = (en, zh) => getLanguage() === 'zh' ? zh : en;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const arrayError = () => Error(tr('工作区文件格式错误。'));

export function validateWorkspace(raw) {
  if (!object(raw) || raw.version !== 1 || !Array.isArray(raw.jobs)) throw arrayError();
  const jobs = raw.jobs.map(normalizeJob);
  const ids = new Set(jobs.map(job => job.id));
  if (ids.size !== jobs.length) throw Error(tr('岗位 ID 重复。'));
  if (raw.records !== undefined && !object(raw.records)) throw arrayError();
  const records = Object.create(null);
  for (const [id, record] of Object.entries(raw.records ?? {})) {
    if (!ids.has(id) || !object(record)) throw arrayError();
    if (record.resumeVersions !== undefined && !Array.isArray(record.resumeVersions)) throw arrayError();
    records[id] = {
      ...normalizeRecordFields(record),
      resumeVersions: (record.resumeVersions ?? []).map(normalizeResumeVersion)
    };
  }
  if (raw.formDrafts !== undefined && !object(raw.formDrafts)) throw arrayError();
  const formDrafts = Object.create(null);
  for (const name of ['profile-form', 'settings-form']) {
    const fields = raw.formDrafts?.[name];
    if (fields === undefined) continue;
    if (!object(fields)) throw arrayError();
    formDrafts[name] = Object.create(null);
    for (const [field, value] of Object.entries(fields)) {
      if (!/^[a-zA-Z][\w-]*$/.test(field) || !['string', 'boolean'].includes(typeof value)) throw arrayError();
      formDrafts[name][field] = value;
    }
  }
  return {
    version: 1,
    revision: Number.isSafeInteger(raw.revision) && raw.revision >= 0 ? raw.revision : 0,
    config: validateConfig(raw.config), profile: normalizeProfile(raw.profile),
    jobs, records, resumeDrafts: normalizeResumeDrafts(raw.resumeDrafts, jobs),
    formDrafts, persist: raw.persist === true
  };
}

export function previewJobImport(existing, raw, customSkills = '') {
  if (!Array.isArray(raw)) throw Error(workspaceText('Choose a JSON array of jobs.', '请选择岗位 JSON 数组。'));
  const existingIds = new Set(existing.map(job => job.id));
  const seen = new Set();
  const duplicates = new Set();
  const additions = [], conflicts = [];
  for (const job of raw.map(row => normalizeJob(row,{customSkills}))) {
    if (seen.has(job.id)) duplicates.add(job.id);
    else (existingIds.has(job.id) ? conflicts : additions).push(job);
    seen.add(job.id);
  }
  const conflictIds = new Set(conflicts.map(job => job.id));
  const originals = new Map(existing.filter(job => conflictIds.has(job.id)).map(job => [job.id, JSON.stringify(job)]));
  return {additions, conflicts, duplicates: [...duplicates], originals};
}

export function commitJobImport(existing, preview, replace) {
  if (preview.duplicates.length) throw Error(tr('岗位 ID 重复。'));
  const currentIds = new Set(existing.map(job => job.id));
  const changed = replace && existing.some(job => preview.originals.has(job.id) && preview.originals.get(job.id) !== JSON.stringify(job));
  if (changed || preview.additions.some(job => currentIds.has(job.id)) || preview.conflicts.some(job => !currentIds.has(job.id))) {
    throw Error(workspaceText('The job list changed. Preview the import again.', '岗位列表已变化，请重新预览导入。'));
  }
  const updates = new Map(replace ? preview.conflicts.map(job => [job.id, job]) : []);
  return [...existing.map(job => updates.get(job.id) ?? job), ...preview.additions];
}

export async function encodeBackup(state) {
  // Preserve the full JSON so older files and browsers without gzip can round-trip.
  validateWorkspace(state);
  const json = new Blob([JSON.stringify(state)], {type: 'application/json'});
  if (json.size < 5_000_000 || typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined' || typeof json.stream !== 'function') {
    return {file: json, extension: 'json'};
  }
  const stream = json.stream().pipeThrough(new CompressionStream('gzip'));
  return {file: await new Response(stream).blob(), extension: 'json.gz'};
}

export async function readWorkspaceFile(file) {
  const magic = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (magic[0] === 0x1f && magic[1] === 0x8b) {
    if (typeof DecompressionStream === 'undefined') throw Error(workspaceText(
      'Unzip this backup and select the JSON file.', '请先将备份解压，再选择其中的 JSON 文件。'));
    return JSON.parse(await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text());
  }
  return JSON.parse(await file.text());
}

export class StorageConflict extends Error {}

// Web Locks / IndexedDB serialize the compare-and-write across tabs on this origin.
export function browserStorageLock(task) {
  const lockName = 'internship-fit-workspace-write';
  if (globalThis.navigator?.locks) return navigator.locks.request(lockName, task);
  if (!globalThis.indexedDB) return Promise.reject(Error(workspaceText(
    'This browser cannot coordinate local saves. Export a backup.', '当前浏览器无法协调本机保存，请导出备份。')));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(lockName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('mutex');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      let result, failure;
      try {
        const tx = db.transaction('mutex', 'readwrite');
        tx.objectStore('mutex').get('lock').onsuccess = () => {
          try { result = task(); } catch (error) { failure = error; tx.abort(); }
        };
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onabort = tx.onerror = () => { db.close(); reject(failure ?? tx.error); };
      } catch (error) { db.close(); reject(error); }
    };
  });
}

export class WorkspaceStorage {
  constructor(storage, key, baseline, lock = browserStorageLock) {
    this.storage = storage;
    this.key = key;
    this.baseline = baseline;
    this.lock = lock;
    this.pending = Promise.resolve();
  }

  // JSON is captured at request time. Later edits cannot modify an in-flight write.
  write(json, options = {}) {
    const operation = this.pending.then(() => this.lock(() => {
      const actual = this.storage.getItem(this.key);
      const expected = Object.hasOwn(options, 'expected') ? options.expected : this.baseline;
      if (actual !== expected) throw new StorageConflict();
      options.beforeWrite?.();
      if (json === null) this.storage.removeItem(this.key);
      else this.storage.setItem(this.key, json);
      this.baseline = json;
    }));
    this.pending = operation.catch(() => {});
    return operation;
  }
}

export function summarizeDifference(local, other) {
  if (!other) return workspaceText('There is no longer a saved copy.', '本机副本已被移除。');
  const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
  const differentKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => changed(a[k], b[k]));
  const byId = items => Object.fromEntries(items.map(item => [item.id, item]));
  return [
    [workspaceText('Profile fields', '档案字段'), differentKeys(local.profile, other.profile)],
    [workspaceText('Settings', '设置'), differentKeys(local.config, other.config)],
    [workspaceText('Jobs', '岗位'), differentKeys(byId(local.jobs), byId(other.jobs))],
    [workspaceText('Applications', '申请'), differentKeys(local.records, other.records)],
    [workspaceText('Resume drafts', '简历草稿'), differentKeys(local.resumeDrafts ?? {}, other.resumeDrafts ?? {})],
    [workspaceText('Unsubmitted forms', '未提交表单'), differentKeys(local.formDrafts ?? {}, other.formDrafts ?? {})]
  ].filter(([, fields]) => fields.length).map(([label, fields]) => label + ' (' + fields.length + ') · ' + fields.join(', ')).join('\n');
}
