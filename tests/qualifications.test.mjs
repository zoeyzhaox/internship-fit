import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assess,DEFAULT_CONFIG,EMPTY_PROFILE,normalizeJob,normalizeProfile,draftJob,validateConfig} from '../public/engine.mjs';
import {skillEvidence,experienceCandidates,searchMatches,containsSkill,appendConfirmedSkill} from '../public/skills.mjs';
import {readReviews} from '../public/qualification-view.mjs';
import {initialSourceData} from '../public/source-data.mjs';
const makeJob = fields=>normalizeJob({id:'example-job',title:'Analyst',company:'Example',description:'Synthetic description.',...fields});
const profile = fields=>normalizeProfile({...EMPTY_PROFILE,...fields});
const review = (state, quote='Synthetic posting quote.')=>({state,quote,url:'https://example.org/posting',date:'2026-11-12',question:''});
const check = (j,key,p=profile({}))=>assess(j,p,DEFAULT_CONFIG).checks.find(c=>c.key===key);

test('unreviewed, silent posting and confirmed no restriction remain distinct through backup',()=>{
  const j=makeJob({conditionReviews:{major:review('unspecified'),graduation:review('unrestricted')}});
  assert.equal(check(j,'standing').status,'unknown');
  assert.equal(check(j,'major').status,'unknown');
  assert.notEqual(check(j,'standing').detail,check(j,'major').detail);
  assert.equal(check(j,'graduation').status,'pass');
  assert.deepEqual(normalizeJob(JSON.parse(JSON.stringify(j))).conditionReviews,j.conditionReviews);
  assert.equal(check(j,'major').url,'https://example.org/posting');
  assert.throws(()=>makeJob({conditionReviews:{major:{state:'meets',quote:'',date:'2026-01-01'}}}),err=>err.field==='quote-major');
});
test('work authorization requires the applicant’s explicit conclusion, and a source update invalidates old checks',()=>{
  const j=makeJob({workAuthNote:'Sponsor mentioned.',conditionReviews:{authorization:{...review('meets','Recruiter confirmed.'),question:'Ask before offer.'}}});
  assert.equal(check(j,'authorization').status,'pass');
  assert.equal(check(j,'authorization').question,'Ask before offer.');
  assert.equal(check({...j,sourceData:{reviewNeeded:true}},'authorization').status,'unknown');
  assert.equal(check({...j,conditionReviews:{}},'authorization').status,'unknown');
  assert.equal(check({...j,conditionReviews:{authorization:review('conflict')}},'authorization').status,'fail');
});
test('graduation and standing use known precision incl inclusive monthly bounds',()=>{
  const j=makeJob({gradMinMonth:'2028-05',gradMaxMonth:'2028-12',classStanding:'third',conditionReviews:{graduation:review('requirement'),standing:review('requirement')}});
  assert.equal(check(j,'graduation',profile({graduation:'2028'})).status,'unknown');
  assert.equal(check(j,'graduation',profile({graduationMonth:'2028-05'})).status,'pass');
  assert.equal(check(j,'graduation',profile({graduationMonth:'2028-04'})).status,'fail');
  assert.equal(check(j,'standing',profile({classStanding:'third'})).status,'pass');
  assert.equal(check(j,'standing',profile({classStanding:'second'})).status,'fail');
  assert.throws(()=>makeJob({gradMin:'2028',gradMinMonth:'2027-05'}));
});
test('schedules use hand-reviewed requirements and support manual decisions',()=>{
  const j=makeJob({startDate:'2027-06-01',endDate:'2027-08-31',hoursPerWeek:'20',conditionReviews:{schedule:review('requirement')}});
  const p=profile({availableFrom:'2027-06-01',availableTo:'2027-08-31',weeklyHours:'20'});
  assert.equal(check(j,'schedule',p).status,'pass');
  assert.equal(check(j,'schedule',{...p,availableTo:''}).status,'unknown');
  assert.equal(check(j,'schedule',{...p,weeklyHours:'15'}).status,'fail');
  assert.equal(check({...j,conditionReviews:{schedule:review('meets')}},'schedule',p).status,'pass');
  assert.throws(()=>makeJob({startDate:'2027-02-30'}));
});
test('a 100 preference score can coexist with missing required evidence; only nonempty dimensions count',()=>{
  const j=makeJob({skills:['统计学',' Statistics ','STATISTICS',''],requiredSkills:['SQL','sql'],conditionReviews:{requiredSkills:review('requirement')}});
  const a=assess(j,profile({skills:'Statistics'}),DEFAULT_CONFIG);
  assert.deepEqual(j.skills,['统计学']);assert.equal(a.score,100);assert.deepEqual(a.missing,['SQL']);
  assert.deepEqual(a.weightsUsed,{skills:1});assert.equal(a.blocked,false);
});
test('case aliases, custom keywords and negation-aware extraction leave exact evidence for human review',()=>{
  const c=validateConfig({...DEFAULT_CONFIG,customSkills:'Julia, Markdown'});
  const text='Python is not required, but C++ is preferred. MATLAB and Java are required. Julia is optional. 无需SQL，但统计学优先。';
  const evidence=skillEvidence(text,c.customSkills);
  for(const [skill,kind] of [['Python','notRequired'],['C++','preferred'],['MATLAB','required'],['Java','required'],['Julia','preferred'],['SQL','notRequired'],['Statistics','preferred']]) {
    const row=evidence.find(r=>r.skill===skill);assert.equal(row.kind,kind);assert.ok(text.includes(row.quote));
  }
  assert.deepEqual(draftJob(text,c.customSkills).skills.sort(),['C++','Java','Julia','MATLAB','Statistics'].sort());
  assert.equal(containsSkill('JavaScript','Java'),false);
  assert.equal(containsSkill('统计学','Statistics'),true);
});
test('experience yields auditable suggestions but adds skills to scoring only on confirmation',()=>{
  const p=profile({experiences:[{id:'proj',title:'Course project',description:'Built a model in Python.',skills:''}]});
  const j=makeJob({skills:['Python']});
  assert.deepEqual(assess(j,p,DEFAULT_CONFIG).matched,[]);
  const [suggestion]=experienceCandidates(p,'');
  assert.equal(suggestion.skill,'Python');assert.equal(suggestion.quote,'Built a model in Python.');
  p.skills=suggestion.skill;
  assert.deepEqual(assess(j,p,DEFAULT_CONFIG).matched,['Python']);
  assert.deepEqual(experienceCandidates(p,''),[]);
});
test('unknown negative filter fields survive until strict selection or per-field verification; reasons identify fields',()=>{
  const j=makeJob({paid:'no',remote:'no'});
  const c={...DEFAULT_CONFIG,paidOnly:true,remoteOnly:true};
  assert.equal(assess(j,profile({}),c).excluded,false);
  assert.equal(assess(j,profile({}),{...c,strictUnknown:true}).reasons.length,2);
  const known={...j,conditionReviews:{remote:review('requirement')}};
  const a=assess(known,profile({}),c); assert.equal(a.excluded,true);assert.equal(a.paid,'unknown');assert.equal(a.remote,'no');
  const structured={...j,source:'lever:example',checkedAt:new Date().toISOString()};
  structured.sourceData=initialSourceData(structured,{paid:'Explicit zero range'});
  assert.equal(assess(structured,profile({}),c).paid,'no');
  structured.checkedAt='2015-01-01';
  assert.equal(assess(structured,profile({}),c).paid,'unknown');
  assert.equal(check(structured,'posting').status,'unknown');
});
test('structured tokens and aliases are searchable and work without matching description',()=>{
  const j=makeJob({skills:['Statistics'],requiredSkills:['C++']});
  assert.deepEqual(searchMatches(j,'统计学'),['skills']);assert.deepEqual(searchMatches(j,'c++'),['requiredSkills']);
  assert.deepEqual(searchMatches(j,'no such phrase'),[]);
});
test('field editor dates newly recorded decisions without creating conclusions for other fields',()=>{
  const reviews=readReviews({'review-major':'unrestricted','quote-major':'All majors welcome.','review-schedule':'unreviewed'});
  assert.match(reviews.major.date,/^\d{4}-\d{2}-\d{2}$/);assert.equal(reviews.schedule,undefined);
  const legacy=readReviews({'review-major':''});assert.deepEqual(legacy,{});
});


test('confirming a new skill preserves the text and language of existing résumé selections',()=>{
  assert.equal(appendConfirmedSkill('统计学, 沟通能力','Python'),'统计学, 沟通能力, Python');
  assert.equal(appendConfirmedSkill('统计学, 沟通能力','Statistics'),'统计学, 沟通能力');
});
