import {getLanguage, tr} from './i18n.mjs';
import {containsSkill, sameSkill, splitSkills, uniqueSkills} from './skills.mjs';
import {sourceObservation, sourceFieldConfirmed} from './source-data.mjs';

export const dual = (en, zh) => getLanguage() === 'zh' ? zh : en;
export const fieldLabels = () => ({
  undergraduate:tr('本科资格'), graduation:tr('毕业年份'), standing:dual('Class standing','本科年级'),
  major:tr('专业'), requiredSkills:tr('必需技能'), authorization:tr('工作授权'), schedule:tr('时间安排'),
  paid:tr('带薪'), remote:tr('远程')
});
export const reviewLabels = () => ({
  unreviewed:dual('Not reviewed', '尚未核对'), unspecified:dual('Reviewed · posting does not say', '已读原文，未说明'),
  unrestricted:dual('Confirmed · no restriction', '已确认无此限制'), requirement:dual('Confirmed requirement', '已确认有此要求'),
  meets:dual('I checked · condition met', '我已核对，符合条件'), conflict:dual('I checked · conflict', '我已核对，存在冲突')
});
export const standingLabels = () => ({
  '':dual('Not specified','未说明'), first:dual('First year','大一'), second:dual('Second year','大二'),
  third:dual('Third year','大三'), fourth:dual('Fourth year','大四'), other:dual('Other undergraduate year','其他本科年级')
});
const monthPattern = /^20\d{2}-(?:0[1-9]|1[0-2])$/;
const dayPattern = /^20\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/;
function fieldError(message, field) {return Object.assign(Error(message), {field});}
function validatePeriod(min, max, label, field) {
  if (min && max && min > max) throw fieldError(label,field);
}
function checkedDay(date) {
  if (!dayPattern.test(date)) return false;
  const dt = new Date(date + 'T00:00:00Z');
  return Number.isFinite(dt.getTime()) && dt.toISOString().slice(0,10) === date;
}
export function normalizeSchedule(raw, start, end, hours) {
  const result = {};
  for (const key of [start, end]) {
    const value = String(raw[key] ?? '').trim();
    if (value && !checkedDay(value)) throw fieldError(dual('Enter a valid date.','请输入有效的日期。'),key);
    result[key] = value;
  }
  validatePeriod(result[start], result[end], dual('The end date precedes the start date.','结束日期早于开始日期。'),end);
  const value = String(raw[hours] ?? '').trim();
  if (value && (!Number.isFinite(Number(value)) || Number(value) <= 0 || Number(value) > 168)) throw fieldError(dual('Weekly hours must be greater than 0 and at most 168.','每周时数须大于 0 且不超过 168。'),hours);
  result[hours] = value;
  return result;
}
export function normalizeStanding(value) {
  if (value && !Object.hasOwn(standingLabels(),value)) throw fieldError(dual('Choose a valid class standing.','请选择有效的本科年级。'),'classStanding');
  return value || '';
}
export function normalizeGraduation(job) {
  for (const [yearKey, monthKey] of [['gradMin','gradMinMonth'],['gradMax','gradMaxMonth']]) {
    const month = String(job[monthKey] || '');
    if (month && (!monthPattern.test(month) || (job[yearKey] && !month.startsWith(job[yearKey] + '-')))) throw fieldError(dual('The graduation month must match its boundary year.','毕业年月必须与同侧年份一致。'),monthKey);
    job[monthKey] = month;
  }
  const [min,max] = gradBounds(job);
  validatePeriod(min, max, dual('The latest graduation month precedes the earliest.','毕业年月上限早于下限。'),'gradMaxMonth');
}
export function validateProfileTerms(p) {
  if (p.graduationMonth && (!monthPattern.test(p.graduationMonth) || (p.graduation && !p.graduationMonth.startsWith(p.graduation + '-')))) throw fieldError(dual('Expected graduation month must match your graduation year.','预计毕业年月须与毕业年份一致。'),'graduationMonth');
  if (!p.graduation && p.graduationMonth) p.graduation = p.graduationMonth.slice(0,4);
  p.classStanding = normalizeStanding(p.classStanding);
  Object.assign(p, normalizeSchedule(p,'availableFrom','availableTo','weeklyHours'));
}
export function normalizeReviews(raw) {
  const reviews = {};
  if (raw == null) return reviews;
  if (typeof raw !== 'object' || Array.isArray(raw)) throw Error(dual('Invalid field reviews.','条件核对格式有误。'));
  for (const key of Object.keys(fieldLabels())) {
    if (!Object.hasOwn(raw,key)) continue;
    const r = raw[key];
    if (!r || !Object.hasOwn(reviewLabels(),r.state) || (['paid','remote'].includes(key) && !['requirement','unspecified','unreviewed'].includes(r.state))) throw Error(dual('Choose a valid review state.','请选择有效的核对状态。'));
    const item = {state:r.state};
    for (const prop of ['quote','url','date','question']) {
      if (r[prop] != null && typeof r[prop] !== 'string') throw Error(dual('Review entries must be text.','核对记录须为文字。'));
      item[prop] = (r[prop] || '').trim();
    }
    if (item.url && !/^https?:\/\//i.test(item.url)) throw Error(dual('Use an HTTP or HTTPS evidence link.','依据链接须使用 HTTP 或 HTTPS。'));
    if (item.url) {try {new URL(item.url);}catch {throw Error(dual('Invalid evidence link.','依据链接有误。'));}}
    if (item.date && !checkedDay(item.date)) throw fieldError(dual('Invalid review date.','核对日期有误。'),'date-'+key);
    if (['meets','conflict','unrestricted','requirement'].includes(item.state) && (!item.quote || !item.date)) throw fieldError(fieldLabels()[key] + ' · ' + dual('Add the supporting quote or recruiter response and a review date.','请补充支持该结论的原句或招聘方回复，以及核对日期。'),(!item.quote?'quote-':'date-')+key);
    reviews[key] = item;
  }
  return reviews;
}
function gradBounds(j) {
  return [j.gradMinMonth || (j.gradMin && j.gradMin + '-01'), j.gradMaxMonth || (j.gradMax && j.gradMax + '-12')];
}
function graduation(j, p) {
  const [min,max] = gradBounds(j);
  if (!min && !max) return ['unknown',tr('未确认毕业年份限制')];
  const year = String(p.graduationMonth || p.graduation || '').slice(0,4);
  if (!/^20\d{2}$/.test(year)) return ['unknown',tr('请补充预计毕业年份')];
  const lo = p.graduationMonth || year + '-01', hi = p.graduationMonth || year + '-12';
  const status = (min && hi < min) || (max && lo > max) ? 'fail' : (min && lo < min) || (max && hi > max) ? 'unknown' : 'pass';
  const detail = [p.graduationMonth || year, [min || '…', max || '…'].join(' – ')].join(' / ');
  return [status, status === 'unknown' ? detail + ' · ' + dual('Your graduation month is needed.','需补充你的毕业月份。') : detail];
}
function schedule(j,p) {
  const comparisons = [[j.startDate,p.availableFrom,(job,person)=>person<=job],[j.endDate,p.availableTo,(job,person)=>person>=job],[j.hoursPerWeek,p.weeklyHours,(job,person)=>Number(person)>=Number(job)]].filter(([job])=>job);
  const details = [j.startDate && dual('Starts ','开始 ')+j.startDate, j.endDate && dual('Ends ','结束 ')+j.endDate, j.hoursPerWeek && j.hoursPerWeek+dual(' hours/week',' 小时/周')].filter(Boolean);
  if (p.availability) details.push(tr('你的可工作时间：') + p.availability);
  const conflict = comparisons.some(([job, person, compare]) => person && !compare(job,person));
  const complete = comparisons.length && comparisons.every(([,person]) => person);
  return [conflict?'fail':complete?'pass':'unknown', details.join(' · ') || tr('请补充可工作时间并核对岗位安排')];
}
function valueFor(key,j,p,missing) {
  switch (key) {
    case 'undergraduate':return j.undergraduate==='yes'?['pass',tr('你确认岗位接受本科生')]:j.undergraduate==='no'?['fail',tr('你确认岗位不接受本科生')]:['unknown',tr('未确认是否接受本科生')];
    case 'graduation':return graduation(j,p);
    case 'standing':return [j.classStanding && p.classStanding ? (j.classStanding===p.classStanding?'pass':'fail'):'unknown',j.classStanding?standingLabels()[j.classStanding] + ' / ' + (standingLabels()[p.classStanding||'']):dual('No class standing confirmed.','未核对年级要求。')];
    case 'major':{
      const majors = splitSkills(j.majorTerms);
      const texts = [p.major,p.secondMajor].filter(Boolean).join(' / ').toLowerCase();
      return [majors.some(m=>texts.includes(m.toLowerCase()))?'pass':'unknown', majors.length?tr('关键词匹配只供参考；未匹配到不代表不具资格。'):tr('未确认专业限制')];
    }
    case 'requiredSkills':return !j.requiredSkills?.length?['unknown',tr('未确认哪些技能为必需条件')]:missing.length?['gap',tr('个人档案尚未列出：')+missing.join(', ')]:['pass',tr('档案包含所有已确认的必需技能')];
    case 'authorization':return ['unknown',j.workAuthNote||tr('岗位未说明或尚未核对，需向招聘方确认')];
    case 'schedule':return schedule(j,p);
    default:return ['unknown',''];
  }
}
function evaluate(key,j,p,missing) {
  const review = j.conditionReviews?.[key];
  const base = {field:fieldLabels()[key],key,status:'unknown',detail:'',evidence:review?.quote||'',url:review?.url||'',date:review?.date||'',question:review?.question||''};
  if (j.sourceData?.reviewNeeded) return {...base,detail:dual('Source changed; review this condition again.','来源已变更，请重新核对此项。')};
  if (review?.state==='unreviewed' || review?.state==='unspecified') return {...base,detail:reviewLabels()[review.state]};
  if (['unrestricted','meets','conflict'].includes(review?.state)) return {...base,status:review.state==='conflict'?'fail':'pass',detail:reviewLabels()[review.state]};
  const [status, detail] = valueFor(key,j,p,missing);
  if (j.verified === true || review?.state==='requirement') return {...base,status,detail};
  return {...base,detail:reviewLabels().unreviewed+(key==='authorization'&&j.workAuthNote?' · '+j.workAuthNote:'')};
}
function preferenceValue(job, key) {
  const review = job.conditionReviews?.[key];
  const trusted = !job.sourceData?.reviewNeeded && (review ? ['requirement','meets','conflict'].includes(review.state) : job.verified===true);
  if (trusted || (!review && sourceFieldConfirmed(job,key))) return job[key] || 'unknown';
  return 'unknown';
}
export function assess(job,p,c) {
  const personSkills = uniqueSkills(splitSkills(p.skills));
  const has = s => personSkills.some(x => sameSkill(x,s));
  const skills = uniqueSkills(job.skills || []);
  const missingSkills = uniqueSkills(job.requiredSkills || []).filter(s=>!has(s));
  const checks = Object.keys(fieldLabels()).filter(k=>!['paid','remote'].includes(k)).map(k=>evaluate(k,job,p,missingSkills));
  const posting = sourceObservation(job);
  const at = posting.at?.slice(0,10) || '—';
  let status = 'unknown', detail = tr('手动导入，不保证仍在招聘');
  if (job.status==='closed') {status='fail';detail=tr('此岗位已标记为关闭');}
  else if (job.demo) detail = tr('虚构教学案例，不是在招岗位');
  else if (posting.kind==='missing') detail = dual('Absent from the last source check on ','最近一次来源核对未列出，日期 ')+at;
  else if (posting.kind==='seen') {status='pass';detail=dual('Seen on the public board on ','在公开招聘板上看到的日期 ')+at;}
  else if (posting.kind==='stale') detail=(posting.previouslyMissing?dual('Last checked and absent on ','上次核对时未列出，日期 '):dual('Last observed on ','上次出现于 '))+at+' · '+dual('Stale observation; refresh the board.','来源记录已过期，请重新同步。');
  else if (posting.kind==='unknown') detail=dual('No dated source observation. Refresh the board.','没有带日期的来源记录。请重新同步。');
  checks.push({key:'posting',field:tr('招聘状态'),status,detail,evidence:''});
  const requiredCheck = checks.find(x=>x.key==='requiredSkills');
  const missing = requiredCheck.status==='gap'?missingSkills:[];
  const matched = skills.filter(has);
  const interests = uniqueSkills(splitSkills(c.interests));
  const interestHits = interests.filter(s=>containsSkill([job.title,job.description].join(' '),s));
  const locationKnown = Boolean(job.location && c.preferredLocation);
  const factors = {skills:skills.length && personSkills.length?matched.length/skills.length:null,interests:interests.length?interestHits.length/interests.length:null,location:locationKnown?(job.location.toLowerCase().includes(c.preferredLocation.toLowerCase())?1:0):null};
  const active = Object.keys(factors).filter(k=>factors[k]!==null && c.weights[k]>0);
  const sum = active.reduce((n,k)=>n+c.weights[k],0);
  const weightsUsed = Object.fromEntries(active.map(k=>[k,c.weights[k]/sum]));
  const score = sum ? Math.round(active.reduce((n,k)=>n+factors[k]*weightsUsed[k],0)*100) : null;
  const reasons = [];
  const paid = preferenceValue(job,'paid'), remote = preferenceValue(job,'remote');
  if (c.paidOnly && paid==='no') reasons.push(tr('不符合带薪偏好'));
  if (c.remoteOnly && remote==='no') reasons.push(tr('不符合远程偏好'));
  if (c.strictUnknown && c.paidOnly && paid==='unknown') reasons.push(dual('Compensation is unconfirmed.','报酬尚未核对。'));
  if (c.strictUnknown && c.remoteOnly && remote==='unknown') reasons.push(dual('Remote status is unconfirmed.','远程状态尚未核对。'));
  for (const [key,value] of [['paid',paid],['remote',remote]]) {
    const review = job.conditionReviews?.[key];
    if (!review && !job.sourceData?.snapshot?.fieldEvidence?.[key]) continue;
    const pair = key==='paid' ? [tr('带薪'),tr('无薪')] : [tr('远程'),dual('On-site / hybrid','现场或混合')];
    const answer = value==='yes' ? pair[0] : value==='no' ? pair[1] : (review && !job.sourceData?.reviewNeeded ? reviewLabels()[review.state] : tr('待确认'));
    checks.push({key,field:fieldLabels()[key],status:value==='unknown'?'unknown':'pass',detail:answer,
      evidence:review?.quote || job.sourceData?.snapshot?.fieldEvidence?.[key] || '',url:review?.url||'',date:review?.date||'',question:review?.question||''});
  }
  const blocked = checks.some(row=>row.status==='fail');
  if (c.hideBlocked && blocked) reasons.push(...checks.filter(row=>row.status==='fail').map(row=>row.field+' · '+row.detail));
  return {checks,blocked,matched,missing,interestHits,factors,weightsUsed,score,paid,remote,excluded:reasons.length>0,reasons,unknown:checks.filter(x=>x.status==='unknown').length};
}
