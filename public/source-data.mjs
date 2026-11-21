import {tr} from './i18n.mjs';

export const SOURCE_MAX_AGE_DAYS = 7;
export const snapshotFields = ['title','company','description','skills','location','url','paid','remote'];
const reviewFields = ['verified','undergraduate','majorTerms','gradMin','gradMax','gradMinMonth','gradMaxMonth','classStanding','requiredSkills','workAuthNote','evidence','conditionReviews','startDate','endDate','hoursPerWeek','paid','remote','status'];
const sourceType = /^(greenhouse|lever):[a-zA-Z0-9_-]{1,80}$/;
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const pick = (obj,keys) => Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,structuredClone(obj[k])]));
const hasReview = j => j.verified || j.evidence || j.workAuthNote || Object.keys(j.conditionReviews || {}).length > 0;

export function sourceObservation(job,now=Date.now()){
  if(!sourceType.test(job.source || '') || job.demo)return {kind:'manual',at:'',previouslyMissing:false};
  const previouslyMissing = job.sourceData?.listing === 'missing';
  const at = previouslyMissing ? job.sourceData.missingAt : job.checkedAt;
  const age = Number(now) - Date.parse(at);
  const kind = !Number.isFinite(age) || age < 0 ? 'unknown'
    : age >= SOURCE_MAX_AGE_DAYS * 86400000 ? 'stale'
    : previouslyMissing ? 'missing' : 'seen';
  return {kind,at:at || '',previouslyMissing};
}

export function sourceFieldConfirmed(job,field,now=Date.now()){
  const data = job.sourceData;
  return sourceObservation(job,now).kind === 'seen' && ['remote','paid'].includes(field)
    && !Object.hasOwn(data?.overrides || {},field) && Boolean(data?.snapshot?.fieldEvidence?.[field])
    && ['yes','no'].includes(job[field]) && job[field] === data.snapshot[field];
}

export function snapshot(job,fieldEvidence={}){
  return {...pick(job,snapshotFields),fieldEvidence:pick(fieldEvidence,['remote','paid'])};
}

// Only known keys from imported files can become overrides of a live job.
export function normalizeSourceData(raw){
  if(!raw || typeof raw !== 'object' || !raw.snapshot || !Array.isArray(raw.history))
    throw Error(tr('来源历史格式无效。'));
  const readFields = obj => {
    if(!obj || typeof obj !== 'object' || Array.isArray(obj))throw Error(tr('来源历史格式无效。'));
    const safe=pick(obj,snapshotFields);
    for(const [key,value] of Object.entries(safe)){
      if(key === 'skills' ? !Array.isArray(value) || value.some(skill=>typeof skill!=='string') : typeof value !== 'string')
        throw Error(tr('来源历史格式无效。'));
      if(['paid','remote'].includes(key) && !['yes','no','unknown'].includes(value))throw Error(tr('来源历史格式无效。'));
    }
    return safe;
  };
  const snap = s => {
    const safe=readFields(s), evidence=pick(s.fieldEvidence || {},['remote','paid']);
    if(Object.values(evidence).some(text=>typeof text !== 'string'))throw Error(tr('来源历史格式无效。'));
    return {...safe,fieldEvidence:evidence};
  };
  const entry = h => {
    if(!h || typeof h !== 'object' || !['update','missing','returned','review','legacy'].includes(h.kind))
      throw Error(tr('来源历史格式无效。'));
    return {kind:h.kind,at:String(h.at || ''),checkedAt:String(h.checkedAt || ''),
      snapshot:h.snapshot ? snap(h.snapshot) : null, overrides:readFields(h.overrides || {}),
      review:pick(h.review || {},reviewFields)};
  };
  return {snapshot:snap(raw.snapshot), overrides:readFields(raw.overrides || {}),
    history:raw.history.map(entry),listing:raw.listing === 'missing' ? 'missing' : 'seen',
    missingAt:String(raw.missingAt || ''),legacyBaseline:raw.legacyBaseline === true,reviewNeeded:raw.reviewNeeded === true};
}

export function initialSourceData(job,evidence={}){
  return {snapshot:snapshot(job,evidence),overrides:{},history:[],listing:'seen',missingAt:'',legacyBaseline:false,reviewNeeded:false};
}

function revision(job,kind,at){
  return {kind,at,checkedAt:job.checkedAt || '',snapshot:job.sourceData?.snapshot || snapshot(job),
    overrides:{...job.sourceData?.overrides},review:pick(job,reviewFields)};
}

export function saveSourceReview(previous,next,rechecked){
  if(!previous || !sourceType.test(previous.source || ''))return;
  const data = previous.sourceData || {...initialSourceData(previous),legacyBaseline:true};
  const overrides = {...data.overrides};
  for(const key of snapshotFields){
    if(equal(next[key],previous[key]))continue;
    if(equal(next[key],data.snapshot[key]))delete overrides[key];
    else overrides[key] = structuredClone(next[key]);
  }
  const changed = !equal(pick(previous,reviewFields),pick(next,reviewFields)) || !equal(overrides,data.overrides)
    || (rechecked && data.reviewNeeded);
  next.sourceData = {...data,overrides,reviewNeeded:rechecked ? false : data.reviewNeeded,
    history:changed ? [...data.history,revision(previous,'review',new Date().toISOString())] : data.history};
}

export function opportunityCategory(title){
  if(/\bintern(?:s|ships?)?\b|\bco[- ]?op\b|实习|實習/i.test(title))return 'internship';
  if(/\b(?:research|student|undergraduate|graduate) assistants?\b|科研助理|研究助理|学生助理/i.test(title))return 'research';
  if(/\bsummer (?:analysts?|associates?)\b|暑期分析师/i.test(title))return 'summer';
  return 'other';
}

export function matchesCategory(title,category){
  const result = opportunityCategory(title);
  return category === 'all' || category === result || (category === 'student' && result !== 'other');
}

export function planSourceSync(current,incoming,source,category='student',now=new Date().toISOString()){
  const existing = new Map(current.map(job => [job.id,job]));
  const seen = new Set(), additions = [], updates = new Map(), differences = [];
  let missing = 0,updated = 0,matched = 0;
  for(const item of incoming){
    if(item.source !== source || seen.has(item.id))throw Error(tr('来源返回重复或不一致的岗位标识。'));
    seen.add(item.id);
    const old = existing.get(item.id);
    const included = matchesCategory(item.title,category);
    if(included)matched++;
    const nextSnapshot = item.sourceData?.snapshot || snapshot(item);
    if(!old){
      if(included)additions.push({...item,sourceData:initialSourceData(item,nextSnapshot.fieldEvidence)});
      continue;
    }
    if(old.source !== source)throw Error(tr('来源标识与已有岗位冲突，未修改工作区。'));
    const data = old.sourceData || initialSourceData(old);
    const changes = [...snapshotFields,'fieldEvidence'].filter(k=>!equal(data.snapshot[k],nextSnapshot[k]));
    const returning = data.listing === 'missing';
    const legacy = !old.sourceData || data.legacyBaseline;
    const kind = legacy ? 'legacy' : returning ? 'returned' : 'update';
    // v1 did not distinguish manual edits from the old downloaded text. Preserve those differences.
    const overrides = {...data.overrides};
    if(legacy){
      for(const key of changes.filter(k=>snapshotFields.includes(k))){
        if(!['paid','remote'].includes(key) || old[key] !== 'unknown')overrides[key]=old[key];
      }
    }
    const reviewNeeded = data.reviewNeeded || Boolean(hasReview(old) && changes.some(k=>k!=='company'));
    const changed = changes.length || returning || legacy;
    const nextData = {...data,snapshot:nextSnapshot,overrides,listing:'seen',missingAt:'',legacyBaseline:false,reviewNeeded,
      history:changed ? [...data.history,revision(old,kind,now)] : data.history};
    const effective = {...old,...pick(nextSnapshot,snapshotFields),...overrides,
      checkedAt:item.checkedAt || now,sourceData:nextData,verified:reviewNeeded ? false : old.verified};
    updates.set(old.id,effective);
    if(changed){
      updated++;
      differences.push({id:old.id,title:item.title,kind,previous:data.snapshot,current:nextSnapshot,changes,overrides});
    }
  }
  // Membership is evaluated on the entire successfully retrieved board, before role category filtering.
  for(const old of current){
    if(old.source !== source || seen.has(old.id))continue;
    const data = old.sourceData || initialSourceData(old);
    const changed = data.listing !== 'missing';
    const nextData = {...data,listing:'missing',missingAt:now,legacyBaseline:data.legacyBaseline || !old.sourceData,
      history:changed ? [...data.history,revision(old,'missing',now)] : data.history};
    updates.set(old.id,{...old,sourceData:nextData});
    if(changed){
      missing++;
      differences.push({id:old.id,title:old.title,kind:'missing',previous:data.snapshot,current:null,changes:[],overrides:data.overrides});
    }
  }
  return {jobs:[...current.map(job=>updates.get(job.id) || job),...additions],differences,
    additions,matched,total:incoming.length,updated,missing};
}
