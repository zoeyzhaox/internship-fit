import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceJobs,parseBoard} from '../public/sources.mjs';
import {initialSourceData,planSourceSync,saveSourceReview,sourceObservation,sourceFieldConfirmed,opportunityCategory} from '../public/source-data.mjs';
import {normalizeJob,DEFAULT_CONFIG,EMPTY_PROFILE,assess} from '../public/engine.mjs';

const source='lever:example';
const at='2026-02-01T00:00:00.000Z',later='2026-02-03T00:00:00.000Z';
const json=data=>({ok:true,json:async()=>data});
function job(title='Data Interns',description='Python and writing.',date=at){
  const j=normalizeJob({id:source+':1',source,title,description,company:'Example',remote:'yes',paid:'yes',checkedAt:date});
  j.sourceData=initialSourceData(j,{remote:'Lever workplaceType: remote',paid:'Lever salaryRange: USD 20–25 per-hour'});
  return j;
}

test('board URL recognition detects the provider and constructs requests only to the fixed supported hosts',()=>{
  assert.deepEqual(parseBoard('https://job-boards.greenhouse.io/acme/jobs/100?gh_src=x','lever'),{type:'greenhouse',board:'acme'});
  assert.deepEqual(parseBoard('https://boards.greenhouse.io/embed/job_board?for=example','lever'),{type:'greenhouse',board:'example'});
  assert.deepEqual(parseBoard('https://jobs.lever.co/acme/uuid/apply','greenhouse'),{type:'lever',board:'acme'});
  assert.deepEqual(parseBoard('acme','lever'),{type:'lever',board:'acme'});
  for(const value of ['https://jobs.lever.co.example.com/acme','https://x@jobs.lever.co/acme','https://jobs.eu.lever.co/acme','https://jobs.lever.co/'])
    assert.throws(()=>parseBoard(value,'lever'));
});

test('complete provider response maps documented remote and compensation fields and keeps other conditions unreviewed',async()=>{
  const rows=[
    {id:1,text:'Summer Analyst',workplaceType:'remote',salaryRange:{min:20,max:25,currency:'USD',interval:'per-hour'}},
    {id:2,text:'Research Assistant',workplaceType:'on-site',salaryRange:{min:0,max:0,currency:'USD'}},
    {id:3,text:'Other role',workplaceType:'hybrid',salaryRange:{min:0,max:22,currency:'USD'}},
    {id:4,text:'Other role',workplaceType:'unspecified',salaryRange:{currency:'USD'}}];
  const jobs=await sourceJobs('lever','example',async()=>json(rows));
  assert.deepEqual(jobs.map(j=>[j.remote,j.paid]),[['yes','yes'],['no','no'],['unknown','unknown'],['unknown','unknown']]);
  assert.match(jobs[0].sourceData.snapshot.fieldEvidence.paid,/USD 20–25 per-hour/);
  assert.match(jobs[2].sourceData.snapshot.fieldEvidence.remote,/hybrid/);
  for(const j of jobs){assert.equal(j.verified,false);assert.equal(j.undergraduate,'unknown');}
  assert.equal(sourceFieldConfirmed(jobs[0],'remote'),true);
  assert.equal(sourceFieldConfirmed(jobs[3],'paid'),false);
});

test('a failed page, incomplete board or duplicate provider IDs reject the entire source result',async()=>{
  await assert.rejects(()=>sourceJobs('greenhouse','example',async()=>json({jobs:[],meta:{total:2}})));
  await assert.rejects(()=>sourceJobs('lever','example',async()=>json([{id:1,text:'Intern'},{id:1,text:'Intern'}])));
  let calls=0;
  const first=Array.from({length:100},(_,i)=>({id:i+1,text:'Intern'}));
  await assert.rejects(()=>sourceJobs('lever','example',async()=>++calls===1?json(first):{ok:false,status:503}));
  assert.equal(calls,2);
});

test('role categories are optional for new roles and never determine continued board membership',()=>{
  for(const [title,category] of [['Data Interns','internship'],['Research Assistant','research'],['Summer Analyst','summer'],['Research Engineer','other']])
    assert.equal(opportunityCategory(title),category);
  const old=job(),renamed=job('Software Engineer','Python and writing.',later);
  const all=[renamed,{...job('Summer Analyst'),id:source+':2'},{...job('Research Assistant'),id:source+':3'},{...job('Product Manager'),id:source+':4'}];
  const plan=planSourceSync([old],all,source,'student',later);
  assert.deepEqual(plan.additions.map(j=>j.title),['Summer Analyst','Research Assistant']);
  assert.equal(plan.missing,0);assert.equal(plan.jobs[0].title,'Software Engineer');
  assert.equal(plan.jobs[0].sourceData.listing,'seen');
  assert.equal(planSourceSync([old],all,source,'all',later).additions.length,3);
  const absent=planSourceSync([old],[],source,'student',later).jobs[0];
  assert.deepEqual(sourceObservation(absent,Date.parse(later)),{kind:'missing',at:later,previouslyMissing:true});
  assert.equal(absent.status,'unknown');
  const returned=planSourceSync([absent],[renamed],source,'student',later).jobs[0];
  assert.equal(returned.sourceData.listing,'seen');
  assert.equal(returned.sourceData.history.at(-1).kind,'returned');
});

test('source comparisons keep user text and skills, preserve prior evidence and invalidate obsolete review',()=>{
  const before=job();
  const edited={...before,description:'My annotated posting',skills:['Excel'],verified:true,undergraduate:'yes',evidence:'Quote from initial posting.'};
  saveSourceReview(before,edited,true);
  const fresh=job('Research Assistant','SQL and research required.',later);
  const plan=planSourceSync([edited],[fresh],source,'student',later);
  assert.equal(edited.verified,true,'preview must not mutate workspace');
  assert.ok(plan.differences[0].changes.includes('description'));
  const [next]=plan.jobs;
  assert.equal(next.description,'My annotated posting');
  assert.deepEqual(next.skills,['Excel']);
  assert.equal(next.evidence,edited.evidence);
  assert.equal(next.verified,false);
  assert.equal(next.sourceData.reviewNeeded,true);
  assert.equal(next.sourceData.snapshot.description,fresh.description);
  const last=next.sourceData.history.at(-1);
  assert.equal(last.review.evidence,edited.evidence);
  assert.equal(last.snapshot.description,before.description);
  assert.deepEqual(normalizeJob(JSON.parse(JSON.stringify(next))).sourceData,next.sourceData);
  const rechecked={...next,evidence:'New quote from the updated posting.',verified:true};
  saveSourceReview(next,rechecked,true);
  assert.equal(rechecked.sourceData.reviewNeeded,false);
  assert.equal(rechecked.sourceData.history.at(-1).review.evidence,edited.evidence);
  const repeat=planSourceSync([rechecked],[fresh],source,'all',later);
  assert.equal(repeat.updated,0);
  assert.equal(repeat.jobs[0].sourceData.history.length,rechecked.sourceData.history.length);
});

test('legacy source data keeps ambiguous edits; expired, future and missing dates cannot prove fresh observations',()=>{
  const old=job('Legacy role','Local v1 annotation.');
  delete old.sourceData;
  old.verified=true;old.evidence='Previous evidence';
  const latest=job('Data Intern','Revised text',later);
  const [migrated]=planSourceSync([old],[latest],source,'all',later).jobs;
  assert.equal(migrated.description,old.description);
  assert.equal(migrated.sourceData.history[0].kind,'legacy');
  assert.equal(migrated.sourceData.snapshot.description,'Revised text');
  assert.equal(sourceObservation(old,Date.parse(at)+7*86400000).kind,'stale');
  assert.equal(sourceObservation(old,Date.parse(at)-1).kind,'unknown');
  assert.equal(sourceObservation({...old,checkedAt:''}).kind,'unknown');
  const stale=job('Data Intern','Python','2015-01-01T00:00:00Z');
  assert.equal(sourceFieldConfirmed(stale,'remote'),false);
  assert.equal(assess(stale,EMPTY_PROFILE,DEFAULT_CONFIG).checks.at(-1).status,'unknown');
});

test('inconsistent IDs and invalid source snapshots are rejected without changing old data',()=>{
  const old=job(),before=structuredClone(old);
  assert.throws(()=>planSourceSync([old],[old,old],source));
  assert.throws(()=>planSourceSync([{...old,source:'manual'}],[old],source));
  assert.deepEqual(old,before);
  const invalid=structuredClone(old);
  invalid.sourceData.overrides.skills=42;
  assert.throws(()=>normalizeJob(invalid));
});

test('a source description beyond the AI request limit is preserved across fetch, sync and restore',async()=>{
  const original='Posting text. '.repeat(2500)+'Last condition.';
  const [j]=await sourceJobs('lever','example',async()=>json([{id:1,text:'Intern',descriptionPlain:original}]));
  const [saved]=planSourceSync([],[j],source,'all').jobs;
  const restored=normalizeJob(JSON.parse(JSON.stringify(saved)));
  assert.equal(restored.description,original);
  assert.equal(restored.sourceData.snapshot.description,original);
});

test('editing or observing an absent legacy posting preserves its unclassified earlier annotations at first refresh',()=>{
  const legacy=job('Summer Analyst','Older local annotation');delete legacy.sourceData;
  const edited={...legacy,title:'My local title'};
  saveSourceReview(legacy,edited,false);
  const fresh=job('Summer Analyst I','New employer description',later);
  for(const old of [normalizeJob(edited),planSourceSync([legacy],[],source,'all',later).jobs[0]]){
    const merged=planSourceSync([old],[fresh],source,'all',later).jobs[0];
    assert.equal(merged.description,'Older local annotation');
    assert.equal(merged.sourceData.legacyBaseline,false);
    assert.equal(merged.sourceData.history.at(-1).kind,'legacy');
  }
});
