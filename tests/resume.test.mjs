import test from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_PROFILE, DEMO_JOBS} from '../public/fixtures.mjs';
import {DEFAULT_CONFIG, normalizeProfile, resumeHTML} from '../public/engine.mjs';
import {resolveResume, defaultResumeDraft, moveSelection, normalizeResumeDrafts, normalizeResumeVersion, draftFromVersion, hasStaleResumeChoices, reconcileResumeChoices} from '../public/resume-drafts.mjs';

test('job selections, bullet text, skill order and template survive serialization without changing another job',()=>{
  const p=structuredClone(DEMO_PROFILE), [job,other]=DEMO_JOBS;
  const draft=defaultResumeDraft(job,p,DEFAULT_CONFIG);
  draft.template='compact'; draft.skills=['Research','Python'];
  draft.experienceIds=moveSelection(['exp1','exp3'],1,-1);
  draft.bullets.exp1=[p.experiences[0].description.split('\n')[1]];
  const store=normalizeResumeDrafts(JSON.parse(JSON.stringify({[job.id]:draft})),DEMO_JOBS);
  const m=resolveResume(job,p,DEFAULT_CONFIG,store[job.id]).material;
  assert.deepEqual(m.experiences.map(e=>e.id),['exp3','exp1']);
  assert.equal(m.experiences[1].description,draft.bullets.exp1[0]);assert.equal(m.profile.skills,'Research, Python');assert.equal(m.template,'compact');
  assert.equal(resolveResume(other,p,DEFAULT_CONFIG).material.template,'classic');assert.equal(DEFAULT_CONFIG.template,'classic');
  assert.ok(!Object.hasOwn(m.profile,'availability'));
  p.experiences[0].description='Updated source';assert.equal(resolveResume(job,p,DEFAULT_CONFIG,store[job.id]).material.experiences[1].description,'');
});

test('several schools, dual major and optional GPA render alongside safe contact links with no empty sections',()=>{
  const p=normalizeProfile({...DEMO_PROFILE,degree:'B.S.',secondMajor:'Philosophy',gpa:'3.85',honors:'Dean’s list',
    links:'https://portfolio.example/ javascript:bad',education:[{school:'Other University',major:'Mathematics',graduationMonth:'2024-06'}]});
  const html=resumeHTML(p,p.experiences,DEFAULT_CONFIG);
  for (const text of ['Example University','Other University','Philosophy','3.85','2024-06','Dean’s list','href="mailto:alex@example.com"','href="https://portfolio.example/"']) assert.ok(html.includes(text));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(!resumeHTML({name:'A',skills:''},[],DEFAULT_CONFIG).includes('<section>'));
  assert.throws(()=>normalizeProfile({...p,education:'not a list'}));
});

test('new saved materials are independent of later profile edits and editable as a copied draft',()=>{
  const p=structuredClone(DEMO_PROFILE), job=DEMO_JOBS[0], draft=defaultResumeDraft(job,p,DEFAULT_CONFIG);
  draft.experienceIds=['exp3','exp1'];draft.bullets.exp1=[p.experiences[0].description.split('\n')[1]];draft.template='compact';
  const model=resolveResume(job,p,DEFAULT_CONFIG,draft).material;
  const v=normalizeResumeVersion({at:'2026-01-01',template:model.template,experienceIds:draft.experienceIds,model,styleVersion:2,snapshot:resumeHTML(model.profile,model.experiences,model)});
  p.name='Changed';p.experiences.length=0;
  const copy=draftFromVersion(v.model);
  const restored=resolveResume(job,p,DEFAULT_CONFIG,copy).material;
  assert.equal(resumeHTML(restored.profile,restored.experiences,restored),v.snapshot);
  copy.experienceIds.pop(); assert.equal(v.model.experiences.length,2);
  const legacy=normalizeResumeVersion({at:'old',snapshot:'<div></div>',template:'compact',experienceIds:[]});
  assert.equal(legacy.styleVersion,1);assert.equal(legacy.template,'compact');
  const empty=normalizeResumeDrafts({},[{id:'toString'}]);assert.equal(empty.toString,undefined);assert.throws(()=>normalizeResumeDrafts({orphan:copy},[]));
});

test('changed or removed facts require reconciliation and never become substitutes in the job draft',()=>{
  const profile=structuredClone(DEMO_PROFILE),job=DEMO_JOBS[0],draft=defaultResumeDraft(job,profile,DEFAULT_CONFIG);
  draft.bullets.exp1=[profile.experiences[0].description.split('\n')[0]];
  profile.experiences[0].description='Different updated fact';
  profile.experiences.pop();profile.skills='Python';
  const context=resolveResume(job,profile,DEFAULT_CONFIG,draft);
  assert.equal(hasStaleResumeChoices(context.stale),true);
  assert.deepEqual(context.stale.experiences,['exp3']);assert.equal(context.stale.bullets.length,1);assert.ok(context.stale.skills.includes('Excel'));
  const reconciled=resolveResume(job,profile,DEFAULT_CONFIG,reconcileResumeChoices(context));
  assert.equal(hasStaleResumeChoices(reconciled.stale),false);
  assert.equal(reconciled.material.experiences.find(e=>e.id==='exp1').description,'');
});
