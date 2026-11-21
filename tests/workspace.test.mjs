import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_CONFIG, EMPTY_PROFILE} from '../public/engine.mjs';
import {previewJobImport, commitJobImport, validateWorkspace, readWorkspaceFile, encodeBackup, WorkspaceStorage, StorageConflict} from '../public/workspace.mjs';

const base = () => ({version: 1, config: structuredClone(DEFAULT_CONFIG), profile: structuredClone(EMPTY_PROFILE), jobs: [], records: {}});
const job = id => ({id, title: 'Intern ' + id, description: 'Synthetic.'});

test('legacy backups preserve 101 experiences, 3001 jobs, 101 complete resume versions, long notes, and drafts', async () => {
  const raw = base();
  raw.jobs = Array.from({length:3001}, (_, i) => job('j' + i));
  raw.profile.experiences = Array.from({length:101}, (_, i) => ({id:'e' + i, title:'Project', description:'a'.repeat(11001)}));
  const versions = Array.from({length:101}, (_, i) => ({at:String(i), template:'compact', experienceIds:['e100'], snapshot:'x'.repeat(100001) + i}));
  raw.records.j3000 = {status:'closed', note:'n'.repeat(4000), resumeVersions:versions};
  raw.formDrafts = {'profile-form':{name:'An unfinished student name'}, 'settings-form':{'weight-skills':'72', paidOnly:true}};
  const backup = await encodeBackup(raw);
  if(typeof CompressionStream === 'function') assert.equal(backup.extension, 'json.gz');
  const restored = validateWorkspace(await readWorkspaceFile(backup.file));
  assert.equal(restored.jobs.length, 3001);
  assert.equal(restored.profile.experiences.length, 101);
  assert.equal(restored.profile.experiences[100].description.length, 11001);
  const record = restored.records.j3000;
  assert.equal(record.status, 'closed');
  assert.equal(record.outcome, 'unknown');
  assert.equal(record.note, raw.records.j3000.note);
  assert.deepEqual(record.resumeVersions.map(version => version.snapshot), versions.map(version => version.snapshot));
  assert.equal(restored.formDrafts['settings-form'].paidOnly, true);
  assert.equal(restored.formDrafts['profile-form'].name, 'An unfinished student name');
  const decoded = await readWorkspaceFile(new Blob([JSON.stringify(raw)]));
  assert.equal(decoded.records.j3000.resumeVersions.length, 101);
});

test('import previews reject ambiguous repeated IDs before any changes, collisions need an explicit replace', () => {
  const jobs = [job('tracked')];
  const repeated = previewJobImport(jobs,[job('tracked'), job('new'), job('new')]);
  assert.deepEqual(repeated.duplicates,['new']);
  assert.throws(()=>commitJobImport(jobs, repeated, true));
  assert.deepEqual(jobs,[job('tracked')]);
  const preview = previewJobImport(jobs,[{...job('tracked'),title:'Changed'}, job('toString')]);
  assert.deepEqual(preview.conflicts.map(job=>job.id), ['tracked']);
  assert.deepEqual(preview.additions.map(job=>job.id), ['toString']);
  assert.equal(commitJobImport(jobs,preview,false)[0].title,'Intern tracked');
  assert.equal(commitJobImport(jobs,preview,true)[0].title,'Changed');
  assert.throws(()=>commitJobImport([...jobs,job('toString')], preview, false));
  assert.throws(()=>commitJobImport([{...jobs[0],title:'Edited after preview'}], preview, true));
  const restored = validateWorkspace({...base(),jobs:commitJobImport(jobs,preview,false), records: {toString:{note:'kept',resumeVersions:[]}}});
  assert.equal(Object.getPrototypeOf(restored.records),null);
  assert.equal(restored.records.toString.note,'kept');
});

test('a corrupt record or invalid file aborts recovery before replacing any active state', async () => {
  const existing = base();
  assert.throws(()=>validateWorkspace({...existing,records:{missing:{note:'orphan'}}}));
  assert.throws(()=>validateWorkspace({...existing,jobs:[job('x')],records:{x:{resumeVersions:[{}]}}}));
  await assert.rejects(()=>readWorkspaceFile(new Blob(['broken'])));
  await assert.rejects(()=>encodeBackup({...existing,records:{missing:{note:'orphan'}}}));
  assert.equal(existing.jobs.length,0);
});

test('simultaneous tab saves are serialized, conflicts retain both copies until explicitly resolved', async () => {
  const values = new Map();
  const storage = {getItem:k => values.get(k) ?? null, setItem:(k,v)=>values.set(k,v), removeItem:k=>values.delete(k)};
  let sequence=Promise.resolve();
  const lock=fn=>{const current=sequence.then(fn);sequence=current.catch(()=>{});return current;};
  const a=new WorkspaceStorage(storage,'workspace',null,lock), b=new WorkspaceStorage(storage,'workspace',null,lock);
  const results=await Promise.allSettled([a.write('a1'),b.write('b1')]);
  assert.equal(results[0].status,'fulfilled');
  assert.ok(results[1].reason instanceof StorageConflict);
  assert.equal(storage.getItem('workspace'),'a1');
  const seen=storage.getItem('workspace');
  await a.write('a2');
  await assert.rejects(b.write('b2',{expected:seen}),StorageConflict);
  await assert.rejects(b.write(null),StorageConflict);
  await b.write('b2',{expected:storage.getItem('workspace')});
  assert.equal(storage.getItem('workspace'),'b2');
  await assert.rejects(a.write('a3'),StorageConflict);
  storage.setItem=()=>{throw Error('Quota exceeded');};
  await assert.rejects(b.write('oversize'),/Quota/);
  assert.equal(storage.getItem('workspace'),'b2');
  assert.equal(b.baseline,'b2');
});
