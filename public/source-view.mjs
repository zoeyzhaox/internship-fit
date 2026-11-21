import {escapeHTML as E} from './engine.mjs';
import {getLanguage} from './i18n.mjs';
import {planSourceSync} from './source-data.mjs';

export const sourceCopy = (zh,en) => getLanguage() === 'zh' ? zh : en;
const label = key => {
  const names = {
    title:['岗位名称','Title'],company:['公司','Company'],description:['来源说明','Posting text'],
    skills:['技能','Skills'],location:['地点','Location'],url:['原始链接','Posting URL'],
    paid:['报酬','Compensation'],remote:['远程','Remote'],fieldEvidence:['来源字段依据','Source field evidence']
  };
  return names[key] ? sourceCopy(...names[key]) : key;
};
const display = value => Array.isArray(value) ? value.join(', ')
  : value && typeof value === 'object' ? JSON.stringify(value,null,2) : String(value ?? '');
const caption = kind => ({
  missing:sourceCopy('本次来源中未出现','Absent from board'),
  returned:sourceCopy('重新出现','Relisted'),
  update:sourceCopy('来源变更','Posting changed'),
  review:sourceCopy('人工编辑或核对','Manual edit or review'),
  legacy:sourceCopy('旧版本首次迁移，以前的编辑已保留','First refresh of legacy data; local edits retained'),
  add:sourceCopy('新增','New')
})[kind];
const showFields = fields => Object.entries(fields || {}).map(([key,value])=>
  `<p><b>${E(label(key))}</b></p><pre class="evidence">${E(display(value))}</pre>`).join('');

export function sourceDetails(job){
  const data = job.sourceData;
  if(!data)return '';
  const previous = data.history.map(h=>`<details><summary>${E(h.at)} · ${E(caption(h.kind))}</summary>
    ${showFields(h.snapshot)}<p>${sourceCopy('当时的人工更改与核对记录','Manual changes and reviews at the time')}</p>
    <pre class="evidence">${E(display({overrides:h.overrides,review:h.review}))}</pre></details>`).join('');
  return `<details class="detail-section"><summary>${sourceCopy('来源原文、字段依据与历史','Source text, field evidence and history')} (${data.history.length})</summary>
    ${data.reviewNeeded ? `<p>${sourceCopy('来源已变化，请重新核对旧依据。','The source changed. Review the earlier evidence again.')}</p>` : ''}
    ${showFields(data.snapshot)}${Object.keys(data.overrides).length ? `<h4>${sourceCopy('保留的人工修改','Retained manual edits')}</h4>${showFields(data.overrides)}` : ''}
    ${previous}</details>`;
}

export function syncPreviewForm(){
  const choices = [
    ['student','实习、研究助理及暑期分析师','Internships, research assistants and summer analysts'],
    ['internship','实习与合作教育','Internships and co-ops'],
    ['research','研究与学生助理','Research and student assistants'],
    ['summer','暑期分析师与助理','Summer analysts and associates'],
    ['other','其他标题','Other titles'],['all','所有岗位','All postings']
  ];
  return `<form id="source-preview"><label class="field-label">${sourceCopy('本次新增岗位类别','New postings to include')}
    <select name="category">${choices.map(([k,zh,en])=>`<option value="${k}">${sourceCopy(zh,en)}</option>`).join('')}</select></label>
    <p class="help">${sourceCopy('类别按标题初分。所有类别都可选。已保存岗位按完整招聘板更新，本科资格需另行核对。','Categories use title wording. All categories are available. Existing jobs are checked against the whole board. Confirm undergraduate eligibility separately.')}</p>
    <p id="source-counts" role="status"></p><div id="source-diffs"></div>
    <div class="form-footer"><button class="btn" data-action="close" type="button">${sourceCopy('取消','Cancel')}</button>
    <button class="btn primary" type="submit">${sourceCopy('应用以上同步','Apply this sync')}</button></div></form>`;
}

// Keep the selected category control mounted and render only one long posting comparison at a time.
export function showSyncDifferences(form,current,incoming,source,at){
  const plan = planSourceSync(current,incoming,source,form.elements.category.value,at);
  form.querySelector('#source-counts').textContent = sourceCopy(
    `来源共 ${plan.total} 条，类别命中 ${plan.matched} 条。新增 ${plan.additions.length} 条，变更 ${plan.updated} 条，本次新发现下线 ${plan.missing} 条。`,
    `${plan.total} postings on the board, ${plan.matched} in this category. ${plan.additions.length} new, ${plan.updated} changed and ${plan.missing} newly absent.`);
  const changes = [...plan.differences,...plan.additions.map(job=>({
    kind:'add',title:job.title,current:job.sourceData.snapshot,changes:[]
  }))];
  const area = form.querySelector('#source-diffs');
  if(!changes.length){area.textContent=sourceCopy('将刷新已有岗位的检查时间。','Observation dates for previously imported postings will be refreshed.');return plan;}
  area.innerHTML = `<label class="field-label">${sourceCopy('查看本次变更明细','Inspect posting changes')}<select name="comparison">
    ${changes.map((change,i)=>`<option value="${i}">${E(caption(change.kind))} · ${E(change.title)}</option>`).join('')}</select></label><div id="source-comparison"></div>`;
  function compare(){
    const change = changes[Number(form.elements.comparison.value)];
    let body;
    if(change.kind === 'add')body=showFields(change.current);
    else if(change.kind === 'missing')body=sourceCopy('此标识未出现在完整招聘板；保留岗位、证据与申请记录。','This ID was absent from the complete board. The posting, evidence, and application record are retained.');
    else body=change.changes.map(key=>`<h4>${E(label(key))}</h4>
      <p>${sourceCopy('原来源值','Earlier source')}</p><pre class="evidence">${E(display(change.previous[key]))}</pre>
      <p>${sourceCopy('本次来源值','Current source')}</p><pre class="evidence">${E(display(change.current[key]))}</pre>
      ${Object.hasOwn(change.overrides,key) ? `<p>${sourceCopy('当前仍使用你的人工修改','Your manual value will be kept')}</p><pre class="evidence">${E(display(change.overrides[key]))}</pre>` : ''}`).join('');
    area.querySelector('#source-comparison').innerHTML=body;
  }
  form.elements.comparison.onchange=compare;
  compare();
  return plan;
}
