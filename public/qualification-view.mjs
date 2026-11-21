import {escapeHTML as E,safeURL} from './engine.mjs';
import {aliasSummary,experienceCandidates,SKILLS,splitSkills} from './skills.mjs';
import {dual,fieldLabels,reviewLabels} from './qualifications.mjs';

export function qualificationFields(job,{input,textarea,select}) {
  const labels = reviewLabels();
  return `<div class="full"><h3>${dual('Evidence by condition','逐项核对依据')}</h3><p class="help">${dual('Record a quote, link and date for each conclusion. A missing statement leaves the condition unknown.','逐项填写支持结论的原句、链接和日期。招聘说明没有提及的条件保留为未知。')}</p>${Object.entries(fieldLabels()).map(([key,label])=>{
    const r=job.conditionReviews?.[key] || {};
    const states=['unreviewed','unspecified','requirement'];
    if(!['paid','remote'].includes(key)) states.push('unrestricted');
    if(['authorization','schedule','major','standing'].includes(key)) states.push('meets','conflict');
    const legacy=!r.state && job.verified;
    const options=(legacy?[['',dual('Existing overall review','沿用已有整体核对')]]:[]).concat(states.map(k=>[k,labels[k]]));
    return `<details class="detail-section"><summary>${E(label)} · ${E(r.state?labels[r.state]:legacy?options[0][1]:labels.unreviewed)}</summary>
      <div class="form-grid">${select(dual('Review state','核对结果'),'review-'+key,r.state||(legacy?'':'unreviewed'),options,true)}
      ${textarea(dual('Exact quote or reply','招聘原句或招聘方回复'),'quote-'+key,r.quote)}
      ${input(dual('Evidence URL','依据链接'),'url-'+key,r.url,'url')}
      ${input(dual('Review date','核对日期'),'date-'+key,r.date||'','date',dual('Defaults to today when you record a conclusion.','保存新结论时默认使用当天日期。'))}
      ${input(dual('Question to follow up','需要向招聘方询问的问题'),'question-'+key,r.question,'text','',true)}</div></details>`;
  }).join('')}</div>`;
}
export function readReviews(formData,previous) {
  const reviews={};
  for(const key of Object.keys(fieldLabels())) {
    const state=formData['review-'+key], old=previous?.[key];
    if (!state) {if(old)reviews[key]=old; continue;}
    const row={state};
    for(const k of ['quote','url','date','question']) row[k]=String(formData[k+'-'+key]||'').trim();
    if (!old && state==='unreviewed' && !row.quote && !row.url && !row.date && !row.question) continue;
    if (!row.date && state!=='unreviewed') {
      const now=new Date();
      row.date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    }
    reviews[key]=row;
  }
  return reviews;
}
export function checkEvidence(row) {
  const url=safeURL(row.url);
  const items=[row.evidence && E(row.evidence),url && `<a href="${E(url)}" target="_blank" rel="noopener noreferrer">${dual('Source','来源')}</a>`,row.date && E(row.date),row.question && E(dual('Follow up: ','待询问：')+row.question)].filter(Boolean);
  return items.length ? `<div class="evidence">${items.join(' · ')}</div>` : '';
}
export function candidateControls(profile,config) {
  const candidates=experienceCandidates(profile,config.customSkills);
  if (!candidates.length) return '';
  return `<details class="full"><summary>${dual('Skills found in your experience','经历中的候选技能')} (${candidates.length})</summary>
    <p class="help">${dual('Add only skills you can support, then save your profile.','选择你能用经历证明的技能，然后保存档案。')}</p>
    ${candidates.map(row=>`<p><button class="btn small" type="button" data-action="confirm-skill" data-skill="${E(row.skill)}">${E(dual('Add ','添加 ')+row.skill)}</button> ${E(row.title)} · ${E(row.quote)}</p>`).join('')}</details>`;
}
export function dictionaryInfo(custom) {
  return `<details class="full"><summary>${dual('Extraction vocabulary and matching aliases','提取词库与匹配别名')}</summary><p>${E([...SKILLS,...splitSkills(custom)].join(', '))}</p><p class="help">${E(aliasSummary())}</p></details>`;
}
export function evidenceList(evidence) {
  const labels={required:dual('Required wording','原文提到必需'),preferred:dual('Preferred','加分'),mentioned:dual('Mentioned','提及'),notRequired:dual('Not required · excluded from suggestions','不要求，已从候选中排除')};
  return evidence.length ? evidence.map(item=>`<p><b>${E(item.skill)}</b> · ${labels[item.kind]}<br>${E(item.quote)}</p>`).join('') : dual('No dictionary match. You can enter skills manually.','未命中词库，可手动填写技能。');
}
export function scoreExplanation(a) {
  const labels={skills:dual('Skills','技能'),interests:dual('Interests','兴趣'),location:dual('Location','地点')};
  const used=Object.entries(a.weightsUsed).map(([k,n])=>labels[k]+' '+Math.round(n*100)+'%');
  return dual('Scored dimensions: ','本次有效计分维度：') + (used.join(' · ') || '—');
}
export function searchHitNames(hits) {
  const labels={title:dual('role title','岗位名称'),company:dual('company','公司'),location:dual('location','地点'),description:dual('description','说明原文'),skills:dual('listed skills','提及技能'),requiredSkills:dual('required skills','必需技能')};
  return hits.map(k=>labels[k]).join(', ');
}

export function reviewBadge(job) {
  if (job.sourceData?.reviewNeeded) return dual('Source changed · review again','来源已变化，待复核');
  const count=Object.values(job.conditionReviews || {}).filter(row=>row.state!=='unreviewed').length;
  if (count) return dual('Conditions reviewed: ','已逐项核对：') + count;
  return job.verified ? dual('Overall review on file','有整体核对记录') : dual('Conditions not reviewed','条件待核对');
}
export function legacyReviewControl(job) {
  const oldOverall = job.verified || job.sourceData?.reviewNeeded && job.sourceData.history?.some(entry=>entry.review?.verified);
  const legacy = oldOverall ? `<label class="check full"><input type="checkbox" name="verified" ${job.verified?'checked':''}>${dual('Use the existing overall review for conditions without an individual review.','对尚无逐项记录的条件，沿用已有整体核对。')}</label>` : '';
  const recheck = job.sourceData?.reviewNeeded ? `<label class="check full"><input type="checkbox" name="rechecked">${dual('I reviewed the latest source changes and confirm the field notes above.','我已对照最新来源变化并确认本页逐项记录。')}</label>` : '';
  return legacy + recheck;
}
