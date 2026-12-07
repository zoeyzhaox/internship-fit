import {escapeHTML as E, safeURL} from './engine.mjs';
import {getLanguage, tr} from './i18n.mjs';
import {STAGES, OUTCOMES, trackerRows} from './tracker.mjs';

const copy = (en,zh) => getLanguage()==='zh' ? zh : en;
function action(label, name, id = '', accessibleName = '') {
  return `<button type="button" class="btn small" data-action="${name}" data-id="${E(id)}"${accessibleName?` aria-label="${E(accessibleName)}"`:''}>${E(tr(label))}</button>`;
}
function options(entries, current) {
  return entries.map(([value, text]) => `<option value="${E(value)}" ${value === current ? 'selected' : ''}>${E(tr(text))}</option>`).join('');
}
function labelSelect(label, name, entries, current, filter = false) {
  return `<label class="field-label">${E(tr(label))}<select name="${name}" ${filter ? `data-tracker-filter="${name}"` : ''}>${options(entries, current)}</select></label>`;
}
function dateText(value, instant = false) {
  if (!value) return E(tr('未填写'));
  const d = new Date(instant ? value : value + 'T12:00:00Z');
  if (!Number.isFinite(d.valueOf())) return E(value);
  const settings = instant ? {dateStyle:'medium', timeStyle:'short'} : {dateStyle:'medium', timeZone:'UTC'};
  const locale = getLanguage() === 'zh' ? 'zh-CN' : 'en-US';
  return `<time datetime="${E(value)}">${E(new Intl.DateTimeFormat(locale, settings).format(d))}</time>`;
}
function originalLink(job) {
  const href = safeURL(job.url);
  return href ? `<a href="${E(href)}" target="_blank" rel="noopener noreferrer">${E(tr('原始招聘链接'))}</a>` : '';
}

export function trackerControls(filters) {
  return `<div class="tracker-filters panel-body">
    <label class="field-label">${tr('按公司或岗位搜索')}<input type="search" id="tracker-search" value="${E(filters.query)}"></label>
    ${labelSelect('申请阶段', 'stage', [['','全部阶段'], ...Object.entries(STAGES)], filters.stage, true)}
    ${labelSelect('申请结果', 'outcome', [['','全部结果'], ...Object.entries(OUTCOMES)], filters.outcome, true)}
    ${labelSelect('待办时间', 'due', [['','全部记录'], ['soon','七天内截止'], ['followUp','今天或之前需跟进'], ['overdue','已过截止日']], filters.due, true)}
    ${labelSelect('排列顺序', 'sort', [['updatedAt','最近活动优先'], ['deadline','最早截止优先'], ['followUpDate','最早跟进优先'], ['appliedDate','最近投递优先']], filters.sort, true)}
  </div>`;
}

export function trackerHighlights(jobs, records, filters, now=new Date()) {
  const choices = [
    ['',copy('All tracked','全部跟踪'),copy('Show all tracked jobs','查看所有跟踪岗位')],
    ['soon',copy('Due this week','七天内截止'),copy('Show jobs due in the next seven days','查看七天内截止的岗位')],
    ['followUp',copy('Follow-up due','待跟进'),copy('Show jobs with follow-up due','查看已到跟进日期的岗位')],
    ['overdue',copy('Past deadline','已过截止日'),copy('Show jobs past their deadline','查看已过截止日的岗位')],
  ];
  return `<div class="tracker-highlights" aria-label="${copy('Application reminders','申请时间提示')}" role="group">${choices.map(([due,label,accessibleName])=>{
    const count=trackerRows(jobs, records, {due}, now).length;
    return `<button type="button" class="tracker-highlight" data-action="tracker-timing" data-due="${due}" aria-label="${E(accessibleName+': '+count)}" aria-pressed="${!filters.query && !filters.stage && !filters.outcome && filters.due===due}"><strong>${count}</strong><span>${E(label)}</span></button>`;
  }).join('')}</div>`;
}

export function trackerResults(jobs, records, filters) {
  if (!Object.keys(records).length) return `<div class="empty"><h3>${tr('还没有申请记录')}</h3><p>${tr('收藏岗位后，可以在这里记录申请进度。')}</p>${action('浏览岗位','go-jobs')}</div>`;
  const rows = trackerRows(jobs, records, filters);
  if (!rows.length) return `<div class="empty"><h3>${tr('没有符合条件的申请')}</h3>${action('清除申请筛选','clear-tracker')}</div>`;
  return `<p class="tracker-count small-text dim" role="status">${tr('符合条件的申请数')} ${rows.length}</p>
    <div class="table-wrap"><table class="tracker-table"><thead><tr>
      <th scope="col">${tr('岗位')}</th><th scope="col">${tr('申请阶段与结果')}</th><th scope="col">${tr('申请截止日')}</th>
      <th scope="col">${tr('下一步')}</th><th scope="col">${tr('最近活动')}</th><th scope="col">${tr('申请详情')}</th>
    </tr></thead><tbody>${rows.map(({job, record}) => {
      const id = E(job.id);
      const showOutcome = (record.outcome && record.outcome !== 'unknown') || record.status === 'closed';
      const result = showOutcome ? `<div class="meta">${E(tr(OUTCOMES[record.outcome || 'unknown']))}</div>` : '';
      const mobileTiming = record.deadline || record.followUpDate || record.nextAction
        ? `<dl class="tracker-mobile-timing">${record.deadline?`<dt>${E(copy('Deadline','截止'))}</dt><dd>${dateText(record.deadline)}</dd>`:''}
        ${record.nextAction?`<dt>${E(tr('下一步'))}</dt><dd>${E(record.nextAction)}</dd>`:''}
        ${record.followUpDate?`<dt>${E(copy('Follow up','跟进'))}</dt><dd>${dateText(record.followUpDate)}</dd>`:''}</dl>` : '';
      return `<tr><th scope="row"><button type="button" class="tracker-title" data-action="open-tracked-job" data-id="${id}">${E(job.title)}</button><div class="meta">${E(job.company)}</div>${originalLink(job)}${job.demo ? `<span class="pill">${tr('虚构示例')}</span>` : ''}${mobileTiming}</th>
        <td><span class="pill tracker-stage stage-${E(record.status)}">${E(tr(STAGES[record.status]))}</span>${result}</td><td>${dateText(record.deadline)}</td>
        <td>${E(record.nextAction || tr('未填写'))}<div class="meta">${dateText(record.followUpDate)}</div></td>
        <td>${dateText(record.updatedAt, true)}</td><td><div class="tracker-row-actions">
          ${action(copy('Update','更新'),'edit-record',job.id,copy('Update application: ','更新申请：')+job.title)}
          ${action('查看记录','record-details',job.id)}</div></td></tr>`;
    }).join('')}</tbody></table></div>`;
}

export function recordDetails(job, r) {
  const pairs = [
    ['申请阶段', E(tr(STAGES[r.status]))], ['申请结果', E(tr(OUTCOMES[r.outcome || 'unknown']))],
    ['投递日期', dateText(r.appliedDate)], ['申请截止日', dateText(r.deadline)],
    ['下一步', E(r.nextAction || tr('未填写'))], ['下次跟进日期', dateText(r.followUpDate)],
    ['备注', E(r.note || tr('未填写'))], ['最近活动', dateText(r.updatedAt, true)],
    ['简历版本', `${r.resumeVersions.length} ${r.resumeVersions.length ? action('查看','versions',job.id) : ''}`],
  ];
  return `<p class="meta">${E(job.company)}</p><div class="actions section-gap">${action('查看岗位详情','open-tracked-job',job.id)} ${originalLink(job) || E(tr('未记录原始链接'))}</div>
    <dl class="tracker-detail">${pairs.map(([label, html])=>`<dt>${E(tr(label))}</dt><dd>${html}</dd>`).join('')}</dl>
    <div class="actions">${action('编辑申请记录','edit-record',job.id)}${action('准备材料','resume-job',job.id)}${action('移除记录','remove-record',job.id)}</div>`;
}

export function recordForm(job, r) {
  const dates = [['投递日期','appliedDate'], ['申请截止日','deadline'], ['下次跟进日期','followUpDate']];
  return `<form id="record-form" data-id="${E(job.id)}"><p class="meta">${E(job.company)} · ${E(job.title)}</p><div class="form-grid section-gap">
    ${labelSelect('申请阶段','status',Object.entries(STAGES),r.status)}
    ${labelSelect('申请结果','outcome',Object.entries(OUTCOMES),r.outcome || 'unknown')}
    <p class="help full">${tr('选择最终结果后，阶段会设为已结束。结束原因未知时可留为未记录。')}</p>
    ${dates.map(([label, key])=>`<label class="field-label">${E(tr(label))}<input type="date" name="${key}" value="${E(r[key] || '')}"></label>`).join('')}
    <label class="field-label">${tr('下一步')}<input type="text" name="nextAction" value="${E(r.nextAction || '')}"></label>
    <label class="field-label full">${tr('备注')}<textarea name="note">${E(r.note || '')}</textarea></label>
    </div><div class="form-footer">${action('取消','close')}<button class="btn primary" type="submit">${tr('保存申请记录')}</button></div></form>`;
}
