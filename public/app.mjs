import {defaultResumeDraft, resolveResume, moveSelection, draftFromVersion, sourceLines, hasStaleResumeChoices, reconcileResumeChoices} from './resume-drafts.mjs';
import {resText, resumeChoices, resumeNotes, versionActions, compareVersionHTML, legacyVersionModel} from './resume-view.mjs';
import {PAPER_EDITION, installPaperStyles, paginateSnapshot, scalePaper, standaloneResume} from './resume-paper.mjs';
import {dual,standingLabels} from './qualifications.mjs';
import {distinctSkillLabels, appendConfirmedSkill, canonicalSkill, searchMatches, skillEvidence, extractedSkills} from './skills.mjs';
import {qualificationFields, readReviews, checkEvidence, candidateControls, dictionaryInfo, evidenceList, scoreExplanation, searchHitNames, reviewBadge, legacyReviewControl} from './qualification-view.mjs';
import {parseBoard,sourceJobs} from './sources.mjs';
import {saveSourceReview,initialSourceData} from './source-data.mjs';
import {sourceCopy,sourceDetails,syncPreviewForm,showSyncDifferences} from './source-view.mjs';
import {validateWorkspace, previewJobImport, commitJobImport, encodeBackup, readWorkspaceFile, WorkspaceStorage, StorageConflict, summarizeDifference, workspaceText as wText} from './workspace.mjs';
import {createAIPreview,buildAIRequest,validateSuggestions,redactPersonalText,activeAIEdits,withAcceptedAI,withUndoneAI} from './ai-review.mjs';
import {aiPanel,previewFields,readPreviewFields,updateRequestPreview,reviewFields} from './ai-panel.mjs';
import {DEFAULT_TRACKER_FILTERS, newRecord, updateRecord} from './tracker.mjs';
import {trackerControls, trackerResults, recordDetails, recordForm} from './tracker-view.mjs';
import {tr,setLanguage,getLanguage,translateMessage} from './i18n.mjs';
import {DEFAULT_CONFIG,EMPTY_PROFILE,escapeHTML as E,safeURL,splitSkills,draftJob,normalizeJob,normalizeProfile,validateConfig,assess,resumeHTML} from './engine.mjs';
import {DEMO_JOBS,DEMO_PROFILE,PRESETS} from './fixtures.mjs';

import {readRoute, routeHash, themeColors, focusToken, restoreFocus, showFormError, clearFormError} from './navigation.mjs';

let routeJobId = null;
let modalOpener = null;
const uiCopy = (en, zh) => getLanguage() === 'zh' ? zh : en;

const LANGUAGE_KEY='internship-fit-language';
try{setLanguage(localStorage.getItem(LANGUAGE_KEY));}catch{}
const KEY='internship-fit-v1';
const emptyWorkspace=()=>({
  version:1, revision:0, config:structuredClone(DEFAULT_CONFIG), profile:structuredClone(EMPTY_PROFILE),
  jobs:structuredClone(DEMO_JOBS), records:Object.create(null), resumeDrafts:Object.create(null),
  formDrafts:Object.create(null), persist:false
});
let state=emptyWorkspace(), storageError='', browserStorage, savedRaw=null, conflict=false;
try {
  browserStorage=window.localStorage;
  savedRaw=browserStorage.getItem(KEY);
  if(savedRaw) state=validateWorkspace(JSON.parse(savedRaw));
} catch {
  storageError=tr("未能读取本机数据，已使用空白档案。原存储未被自动覆盖。");
  conflict=Boolean(savedRaw);
}
const workspaceStore=new WorkspaceStorage(browserStorage,KEY,savedRaw);
let savedRevision=state.revision, backedUpRevision=state.revision, writing=0, draftTimer, reviewedCopy;
let pendingJobImport=null;
let view='jobs', selected=state.jobs[0]?.id, search='', showDemo=true, resumeJob=selected, selectedExps=null, api={available:false,ai:false};
const app=document.getElementById('app');
const views=()=>({jobs:['01',tr("岗位工作台"),tr("从合适的岗位开始")],profile:['02',tr("我的经历"),tr("让真实经历成为你的优势")],resume:['03',tr("一页简历"),tr("为这次机会选择重点")],tracker:['04',tr("申请记录"),tr("每一步，都有记录")],settings:['05',tr("定制工具"),tr("把工具改成适合你的样子")]});
const btn=(label,action,extra='',cls='')=>`<button class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`;
const pill=(text,type='')=>`<span class="pill ${type}">${E(text)}</span>`;
function toast(s){const el=document.getElementById('toast');el.textContent=translateMessage(s);el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),4500);}
function refreshSaveStatus(){
  const button=document.getElementById('workspace-save-status');
  if(button) {
    button.textContent=conflict?wText('Compare changes','比较修改')
      :storageError?wText('Save failed','保存失败'):writing
      ?wText('Saving…','正在保存…'):state.persist&&savedRevision!==state.revision?wText('Local save pending','待写入本机')
      :state.persist?wText('Saved locally','已存本机'):wText('Session only','仅本次会话');
    button.setAttribute('aria-label',button.textContent+' · '+wText('Storage options','保存选项'));
  }
  const notice=document.getElementById('workspace-storage-notice');
  if(notice) {
    notice.textContent=storageError;
    notice.hidden=!storageError;
  }
}
function saveProblem(error){
  conflict=error instanceof StorageConflict || conflict;
  storageError=conflict?wText('A different copy was saved in another tab. Compare changes before saving. Your edits are still here.',
    '其他标签页已更改本机副本。请比较修改后再保存。本页修改仍在。')
    :wText('Local save failed. Your changes are in this tab. Retry or export a backup before closing.',
      '本机保存失败。修改仍在本页，关闭前请重试保存或导出备份。');
  refreshSaveStatus();
}
async function writeLocalCopy(options={}){
  if(conflict&&!Object.hasOwn(options,'expected')){refreshSaveStatus();return false;}
  const revision=state.revision;
  writing++;refreshSaveStatus();
  try {
    await workspaceStore.write(JSON.stringify(state),options);
    savedRevision=revision;storageError='';conflict=false;
    return true;
  } catch(error) {saveProblem(error);return false;}
  finally {writing--;refreshSaveStatus();}
}
function persist(){
  clearTimeout(draftTimer);
  state.revision=(state.revision??0)+1;
  if(state.persist)return writeLocalCopy();
  refreshSaveStatus();
}
async function exportWorkspaceBackup(){
  const revision=state.revision;
  let backup;
  try {backup=await encodeBackup(state);}
  catch(error){
    modal(wText('Backup could not be verified','无法验证备份'),'<p class="error">'+E(error.message)+'</p><p>'+
      wText('A recovery file preserves the current raw data. It may need repair before importing.',
        '原始恢复文件会保留当前数据，重新导入前可能需要修复。')+'</p><div class="actions">'+
      btn(wText('Download raw recovery file','下载原始恢复文件'),'raw-recovery')+btn(tr('关闭对话框'),'close')+'</div>');
    return;
  }
  download('internship-fit-private-backup.'+backup.extension,backup.file,backup.file.type);
  backedUpRevision=revision;
  toast(tr('备份包含个人资料，请私下保管，不要上传公开仓库。'));
}
function workspaceFormChanged(event){
  const field=event.target, form=field.form;
  if(!['profile-form','settings-form'].includes(form?.id)||!field.name)return;
  const value=field.type==='checkbox'?field.checked:field.value;
  const initial=field.type==='checkbox'?field.defaultChecked:field.tagName==='SELECT'
    ?([...field.options].find(option=>option.defaultSelected)||field.options[0])?.value:field.defaultValue;
  const fields=state.formDrafts[form.id]??=Object.create(null);
  if(value===initial){if(!Object.hasOwn(fields,field.name))return;delete fields[field.name];}
  else {if(fields[field.name]===value)return;fields[field.name]=value;}
  if(!Object.keys(fields).length)delete state.formDrafts[form.id];
  state.revision++;
  if(state.persist){
    clearTimeout(draftTimer);
    draftTimer=setTimeout(()=>{if(state.persist)void writeLocalCopy();},300);
  }
  showFormDraftStatus(form); refreshSaveStatus();
}
function showFormDraftStatus(form){
  let message=form.querySelector('[data-draft-status]');
  const dirty=Boolean(state.formDrafts[form.id]);
  if(!dirty){message?.remove();return;}
  if(message)return;
  message=document.createElement('div'); message.dataset.draftStatus='';message.className='actions section-gap';
  message.innerHTML='<span class="help">'+wText('Unsubmitted draft · kept when switching pages','未提交草稿 · 切换页面会保留')+'</span>'+
    btn(wText('Discard draft','放弃草稿'),'discard-form-draft','data-form="'+form.id+'"','small')+
    (state.persist?'':btn(wText('Keep on this device','保存在此设备'),'enable-local','','small'));
  form.querySelector('.form-footer')?.before(message);
}
function restoreWorkspaceForms(){
  for(const form of document.querySelectorAll('#profile-form,#settings-form')){
    const fields=state.formDrafts[form.id];
    if(!fields)continue;
    for(const field of form.elements){
      if(!field.name||!Object.hasOwn(fields,field.name))continue;
      if(field.type==='checkbox')field.checked=fields[field.name]===true;
      else field.value=fields[field.name];
      if(field.name.startsWith('weight-')){
        const output=document.getElementById('out-'+field.name.slice(7));
        if(output)output.textContent=field.value;
      }
    }
    showFormDraftStatus(form);
  }
}
function openStorageOptions(){
  const body=state.persist
    ?wText('Your workspace, including unfinished profile and settings drafts, is saved in this browser.','工作区和未提交的档案、设置草稿保存在这个浏览器中。')
    :wText('Your work currently stays in this tab. Enable local saving to keep it after closing, or export a private backup.','当前工作只在本标签页。要在关闭后保留，请开启本机保存或导出私人备份。');
  const actions=conflict?btn(wText('Compare copies','比较两个副本'),'compare-copies','','primary')
    :state.persist?btn(wText('Retry local save','重试本机保存'),'retry-local')
    :btn(wText('Enable local saving','开启本机保存'),'enable-local','','primary');
  modal(wText('Workspace storage','工作区保存'),'<p>'+E(storageError||body)+'</p><div class="actions section-gap">'+actions+
    btn(tr('导出备份'),'backup')+btn(tr('关闭对话框'),'close')+'</div>');
}
function compareCopies(){
  reviewedCopy=workspaceStore.storage.getItem(KEY);
  let difference;
  try {
    const other=reviewedCopy===null?null:validateWorkspace(JSON.parse(reviewedCopy));
    difference=summarizeDifference(validateWorkspace(state),other)||wText('The saved content matches this tab.','已保存的内容与本页一致。');
  } catch {difference=wText('The saved file cannot be opened. Download it before replacing it.','无法读取本机副本，替换前可先下载原文件。');}
  modal(wText('Compare local copies','比较本机副本'),'<p>'+wText('Choose the copy to keep. You can download both first.','请选择要保留的副本，也可以先分别下载。')+'</p><pre class="evidence">'+E(difference)+'</pre><div class="actions section-gap">'+
    btn(wText('Back up this tab','备份本页'),'backup')+(reviewedCopy?btn(wText('Download other copy','下载另一副本'),'backup-other'):'')+
    btn(wText('Use the other copy','使用另一副本'),'load-other')+btn(wText('Save this tab over other copy','用本页覆盖另一副本'),'replace-other','','danger')+'</div>');
}
async function setPersistence(enabled){
  clearTimeout(draftTimer);
  if(enabled){
    state.persist=true;
    await persist();
  }else{
    try{await workspaceStore.write(null);}catch(error){saveProblem(error);shell();return;}
    state.persist=false;state.revision++;storageError='';conflict=false;
  }
  shell();
}
document.addEventListener('input',workspaceFormChanged);
document.addEventListener('change',workspaceFormChanged);
window.addEventListener('storage',event=>{
  if(event.key!==KEY&&event.key!==null)return;
  try{if(workspaceStore.storage.getItem(KEY)!==workspaceStore.baseline)saveProblem(new StorageConflict());}
  catch(error){saveProblem(error);}
});
window.addEventListener('beforeunload',event=>{
  const recovered=state.revision===backedUpRevision || (state.persist&&state.revision===savedRevision&&!conflict&&!storageError);
  if(recovered)return;
  event.preventDefault();event.returnValue='';
});

function input(label,name,value='',type='text',help='',full=false){return `<label class="field-label ${full?'full':''}">${E(label)}<input type="${type}" name="${name}" value="${E(value)}">${help?`<span class="help">${E(help)}</span>`:''}</label>`;}
function textarea(label,name,value='',help='',full=true){return `<label class="field-label ${full?'full':''}">${E(label)}<textarea name="${name}">${E(value)}</textarea>${help?`<span class="help">${E(help)}</span>`:''}</label>`;}
function select(label,name,value,options,full=false){return `<label class="field-label ${full?'full':''}">${E(label)}<select name="${name}">${options.map(([v,l])=>`<option value="${E(v)}" ${v===String(value)?'selected':''}>${E(l)}</option>`).join('')}</select></label>`;}
const yesNo=()=>[['unknown',tr("未说明 / 待确认")],['yes',tr("是")],['no',tr("否")]];
function pageHead(label,sub,actions=''){return `<div class="page-head"><div><h1>${label}</h1><p class="subtitle">${sub}</p></div><div class="actions">${actions}</div></div>`;}
function renderShell(){document.documentElement.lang=getLanguage()==='zh'?'zh-CN':'en';document.documentElement.style.setProperty('--accent',state.config.accent);document.title=state.config.name+tr(" · 实习申请工作台");app.innerHTML=`<div class="app-shell"><aside class="sidebar"><div class="brand"><span class="mark">F</span><span>${E(state.config.name)}</span></div><small>${uiCopy("Student application workspace","本科生实习申请工作台")}</small><nav class="nav" aria-label="${tr("主要导航")}">${Object.entries(views()).map(([k,[num,label]])=>`<button data-view="${k}" class="${view===k?'active':''}" ${view===k?'aria-current="page"':''}><span class="nav-index">${num}</span>${label}</button>`).join('')}</nav><div class="side-bottom"><strong>${E([DEFAULT_CONFIG.target,'第一次找实习的本科生'].includes(state.config.target)?tr('第一次找实习的本科生'):state.config.target)}</strong>${tr("筛选、排序、模板，都由你决定。")}<p style="margin-top:14px">${tr("v0.1 · 可自行部署")}<br>${tr("本机工作区，无账户同步")}</p></div></aside><div class="workspace"><header class="topbar"><div class="breadcrumb">${tr("个人工作区 / ")}${views()[view][1]}</div><div class="top-right"><label class="language-control"><span class="sr-only">${getLanguage()==='zh'?'界面语言':'Interface language'}</span><select id="ui-language" aria-label="${getLanguage()==='zh'?'界面语言':'Interface language'}"><option value="en" ${getLanguage()==='en'?'selected':''}>English</option><option value="zh" ${getLanguage()==='zh'?'selected':''}>简体中文</option></select></label><button class="btn small" id="workspace-save-status" data-action="storage-options"></button>${btn(tr("导出备份"),'backup','','small')}</div></header><main class="main"><div class="error" id="workspace-storage-notice" role="status" hidden></div>${renderPage()}</main></div></div><dialog id="modal" class="modal"></dialog>`;}
function shell() {
  if (routeJobId && !state.jobs.some(job => job.id === routeJobId)) routeJobId = null;
  const route = readRoute(location.hash);
  if (route.view !== view || (view === 'jobs' && route.id !== routeJobId)) {
    history.replaceState(history.state, '', routeHash(view, view === 'jobs' ? routeJobId : null));
  }
  const previouslyOpen = document.querySelector('#modal[open]');
  const previousFocus = previouslyOpen ? modalOpener : focusToken(document.activeElement);
  renderShell();
  if (view === 'resume') mountResumePaper();
  else paperObserver?.disconnect();
  restoreWorkspaceForms();
  refreshSaveStatus();
  const colors = themeColors(state.config.accent);
  document.documentElement.style.setProperty('--on-accent', colors.onAccent);
  document.documentElement.style.setProperty('--accent-ink', colors.ink);
  if (view === 'jobs') {
    const main = app.querySelector('main');
    const detailPanel = main.querySelector('.detail-panel');
    main.classList.add('jobs-workspace');
    main.classList.toggle('job-open', !!routeJobId && !!detailPanel);

  }
  if (previouslyOpen) modalOpener = null;
  restoreFocus(previousFocus, app);
}
function renderPage(){return ({jobs:jobsPage,profile:profilePage,resume:resumePage,tracker:trackerPage,settings:settingsPage})[view]();}
const manuallyShownJobs = new Set();
function jobsPage(){
  const all = state.jobs.filter(j=>showDemo || !j.demo).map(j=>({j,hits:searchMatches(j,search)}))
    .filter(row=>!search.trim() || row.hits.length).map(row=>({...row,a:assess(row.j,state.profile,state.config)}));
  const hidden = all.filter(row=>row.a.excluded && !manuallyShownJobs.has(row.j.id));
  const visible = all.filter(row=>!row.a.excluded || manuallyShownJobs.has(row.j.id))
    .sort((a,b)=>Number(a.a.blocked)-Number(b.a.blocked)||(b.a.score??-1)-(a.a.score??-1));
  const linked = routeJobId===selected && state.jobs.find(j=>j.id===selected);
  if (!linked && !visible.some(row=>row.j.id===selected)) selected=visible[0]?.j.id;
  const active = visible.find(row=>row.j.id===selected) || (linked && {j:linked,a:assess(linked,state.profile,state.config)});
  return pageHead(tr("找到值得投入的机会"),tr("先核对资格，再看你的经历如何契合。排序分数只反映已知偏好。"),btn(tr("导入岗位"),'import-job','','primary'))+
  (!state.profile.name?`<div class="notice"><span><b>${tr("从你的经历开始。")}</b>${tr(" 填写档案后，技能与偏好会参与排序。")}</span><div class="actions">${btn(tr("填写我的档案"),'go-profile','','small')}${btn(tr("使用虚构档案体验"),'load-demo','','small')}</div></div>`:'')+
  `<div class="stats"><div class="stat"><span>${tr("当前可见岗位")}</span><div class="num">${visible.length}</div></div><div class="stat"><span>${tr("需要确认条件")}</span><div class="num">${visible.filter(x=>x.a.unknown).length}</div></div><div class="stat"><span>${tr("已收藏 / 跟进")}</span><div class="num">${Object.keys(state.records).length}</div></div></div>
  <div class="filter-row"><input id="job-search" type="search" aria-label="${tr("搜索岗位")}" placeholder="${tr("搜索岗位、公司或技能")}" value="${E(search)}"><label class="check"><input type="checkbox" id="show-demo" ${showDemo?'checked':''}>${tr("显示虚构示例")}</label>${btn(tr("调整筛选与排序"),'go-settings','','small')}</div>
  <div id="job-results"><p class="small-text dim" style="margin-bottom:14px">${all.length-visible.length?`${all.length-visible.length}${tr(" 条被你的筛选条件隐藏。 ")}`:''}${tr("虚构案例不代表真实招聘；导入岗位后请核对原始招聘说明。")}</p>
  ${hidden.length?`<details class="section-gap"><summary>${dual('Show excluded jobs and reasons','查看被筛除的岗位及原因')} (${hidden.length})</summary>${hidden.map(({j,a})=>`<div class="source-line"><div><b>${E(j.title)}</b> · ${E(j.company)}<p>${E(a.reasons.join(' · '))}</p></div>${btn(dual('Show this job','显示此岗位'),'restore-hidden',`data-id="${E(j.id)}"`,'small')}</div>`).join('')}</details>`:''}
  ${manuallyShownJobs.size?btn(dual('Reapply filters to all jobs','对全部岗位重新应用筛选'),'reapply-filters','','small'):''}
  <div class="two-col"><div class="job-list">${visible.length?visible.map(({j,a,hits})=>`<button class="job-card ${selected===j.id?'selected':''}" data-action="select-job" data-id="${E(j.id)}" aria-pressed="${selected===j.id}"><div class="card-top"><div><p class="company">${E(j.company||tr("公司未填写"))}</p><h3>${E(j.title)}</h3></div><div class="score">${a.score===null?'—':a.score}<small>${tr("偏好排序 / 100")}</small></div></div><p class="meta">${E(j.location||tr("地点未说明"))} · ${a.paid==='yes'?tr("带薪"):a.paid==='no'?tr("无薪"):tr("报酬待确认")}</p><div class="chips">${j.demo?pill(tr("虚构示例")):pill(reviewBadge(j),'warn')}${pill(a.blocked?tr("存在硬性冲突"):`${a.unknown}${tr(" 项待确认")}`,a.blocked?'bad':'warn')}</div>${a.missing.length?`<p class="status gap">${E(dual('Required skill evidence missing: ','必需技能缺少证明：')+a.missing.join(', '))}</p>`:''}${hits.length?`<p class="help">${E(dual('Search matched: ','搜索命中：')+searchHitNames(hits))}</p>`:''}<div class="chips">${j.skills.slice(0,5).map(s=>`<span class="chip ${a.matched.includes(canonicalSkill(s))?'hit':''}">${E(s)}</span>`).join('')}${j.skills.length>5?`<span class="chip">+${j.skills.length-5} ${uiCopy('more','项')}</span>`:''}</div></button>`).join(''):`<div class="panel empty"><h3>${tr("没有符合当前筛选的岗位")}</h3><p>${tr("可以调整筛选，或导入新的招聘说明。")}</p>${btn(tr("导入岗位"),'import-job')}</div>`}</div>
  <div class="panel detail-panel">${btn(uiCopy('Back to results','返回岗位列表'),'back-to-jobs','','small job-list-back')}${active?detail(active.j,active.a):tr("<div class=\"empty\">选择一个岗位查看条件与依据。</div>")}</div></div><p class="footer-note">${tr("学校用于教育经历与明确资格核对；不按学校声望或性别推断招聘偏好。这里的核对不保证面试、录取或工作授权。")}</p></div>`;
}
function detail(j,a){return `<div class="panel-body"><div class="actions">${j.demo?pill(tr("教学案例")):pill(tr("岗位核对"))}${pill(a.blocked?tr("先处理硬性冲突"):tr("逐项确认后决定"),a.blocked?'bad':'blue')}</div><h2 class="detail-title" tabindex="-1">${E(j.title)}</h2><p class="dim small-text">${E(j.company)} · ${E(j.location||tr("地点未说明"))}</p><div class="actions section-gap">${safeURL(j.url)?`<a class="btn small" href="${E(safeURL(j.url))}" target="_blank" rel="noopener noreferrer">${tr("打开原始岗位 ↗")}</a>`:''}${btn(state.records[j.id]?tr("已在申请记录"):tr("收藏岗位"),'save-job',`data-id="${E(j.id)}"`)}${btn(tr("准备简历"),'resume-job',`data-id="${E(j.id)}"`,a.blocked||a.unknown||a.missing.length?'':'primary')}${btn(tr("核对 / 修改"),'edit-job',`data-id="${E(j.id)}"`,'small')}</div><div class="detail-section"><h3>${tr("资格与条件")}</h3>${j.evidence?`<details><summary>${dual('Overall review notes','整体核对记录')}</summary><p>${E(j.evidence)}</p></details>`:''}${a.checks.map(x=>`<div class="check-row"><span class="field">${E(x.field)}</span><div><span class="status ${x.status}">${{pass:tr("已确认"),fail:tr("冲突"),unknown:tr("待确认"),gap:tr("待补充")}[x.status]}</span>${E(x.detail)}${checkEvidence(x)}</div></div>`).join('')}</div><div class="detail-section"><h3>${tr("为什么排在这里？")}</h3><p>${E(scoreExplanation(a))}</p><p class="small-text">${tr("技能命中：")}${a.matched.length?E(a.matched.join(', ')):tr("暂无")}<br>${tr("兴趣命中：")}${a.interestHits.length?E(a.interestHits.join(', ')):tr("暂无")}</p><p class="reason">${tr("权重：技能 ")}${state.config.weights.skills}${tr(" · 兴趣 ")}${state.config.weights.interests}${tr(" · 地点 ")}${state.config.weights.location}${tr("。没有输入或数据的维度不计分；分数不是录取概率。")}</p></div><div class="detail-section"><details><summary>${tr("查看招聘说明全文")}</summary><p class="posting-text">${E(j.description)}</p></details><div class="actions section-gap"><details class="job-management"><summary>${uiCopy("Manage job","管理岗位")}</summary>${btn(tr("删除此岗位"),'delete-job',`data-id="${E(j.id)}"`,'small danger')}</details></div>${sourceDetails(j)}${j.checkedAt?`<p class="footer-note">${tr("接口获取 / 检查时间：")}${E(j.checkedAt)}${tr("。请在投递前打开原始页面确认。")}</p>`:''}</div></div>`;}
function profilePage(){const p=state.profile;return pageHead(tr("把你做过的事，整理清楚"),tr("课程项目、研究和社团经历都可以记录。只填写能够确认的事实。"),btn(tr("使用虚构档案体验"),'load-demo'))+`<div class="notice neutral"><span>${tr("个人资料默认只在当前会话中使用。你可以在设置中启用本机保存，或导出备份。不会自动上传个人档案。")}</span></div><div class="config-grid"><section class="panel"><div class="panel-head"><h2>${tr("基本信息")}</h2></div><form id="profile-form" class="panel-body"><div class="form-grid">${input(tr("姓名"),'name',p.name)}${input(tr("电子邮箱"),'email',p.email,'email')}${input(tr("电话（可选）"),'phone',p.phone)}${input(tr("作品集 / 个人链接（可选）"),'links',p.links)}${input(tr("学校"),'school',p.school)}${input(tr("专业"),'major',p.major)}${educationControls(p)}${input(tr("预计毕业年份"),'graduation',p.graduation,'text',tr("例如 2028"))}${input(dual('Expected graduation month','预计毕业年月'),'graduationMonth',p.graduationMonth,'month')}${select(dual('Class standing','本科年级'),'classStanding',p.classStanding,Object.entries(standingLabels()))}${input(tr("所在地点"),'location',p.location,'text',dual('Current residence. Set job location in Settings.','当前居住地。求职地点可在设置中单独指定。'))}${input(tr("可工作时间"),'availability',p.availability,'text',tr("例如 2027 年 6–8 月，每周 30 小时"),true)}${input(dual('Available from','最早可开始日期'),'availableFrom',p.availableFrom,'date')}${input(dual('Available through','最晚可工作日期'),'availableTo',p.availableTo,'date')}${input(dual('Maximum hours per week','每周最多可工作时数'),'weeklyHours',p.weeklyHours,'number')}${textarea(tr("已具备的技能"),'skills',p.skills,tr("用逗号分隔，例如 Python, Excel, Research。匹配使用这里已确认的技能。"))}${candidateControls(p,state.config)}</div><div class="form-footer"><span class="help">${tr("改完后点击保存。")}</span><button class="btn primary" type="submit">${tr("保存档案")}</button></div></form></section><section class="panel"><div class="panel-head"><h2>${tr("经历库 ")}<span class="dim">${p.experiences.length}</span></h2>${btn(tr("添加经历"),'new-experience','','small')}</div><div class="panel-body">${p.experiences.length?p.experiences.map(e=>`<article class="experience"><h3>${E(e.title)}</h3><div class="meta">${E(e.organization)} · ${E(e.dates)}</div><p>${E(e.description)}</p><div class="actions">${btn(tr("编辑"),'edit-experience',`data-id="${E(e.id)}"`,'small')}${btn(tr("删除"),'delete-experience',`data-id="${E(e.id)}"`,'small danger')}</div></article>`).join(''):tr("<div class=\"empty\"><h3>从一个真实项目开始</h3><p>你负责了什么？用了什么方法？留下了什么成果？</p></div>")}</div></section></div>`;}
let resumeFullSize = false;
let paperObserver;
function currentResumeContext(jobId = resumeJob) {
  const job = state.jobs.find(row => row.id === jobId);
  const draft = Object.hasOwn(state.resumeDrafts || {},jobId) ? state.resumeDrafts[jobId] : null;
  return resolveResume(job,state.profile,state.config,draft);
}
function storeResumeDraft(draft) {
  if (!resumeJob || !state.jobs.some(row=>row.id === resumeJob)) throw Error(resText('Choose a job first.','请先选择岗位。'));
  state.resumeDrafts ||= Object.create(null);
  Object.defineProperty(state.resumeDrafts,resumeJob,{value:draft,writable:true,configurable:true,enumerable:true});
  persist();
}
function resumePage() {
  const job = state.jobs.find(row=>row.id===resumeJob) || state.jobs[0];
  if (!job) {
    selectedExps = []; resumeJob=null;
    return pageHead(tr('一页简历'),resText('Choose a job to create its first draft.','选择岗位后即可建立该岗位的简历草稿。'),btn(tr('岗位工作台'),'go-jobs'));
  }
  resumeJob=job.id;
  const context = currentResumeContext();
  const {draft, material} = context;
  selectedExps = material.experiences.map(row => row.id);
  const jobSelect = select(tr('目标岗位'),'resumeJob',resumeJob,state.jobs.map(x=>[x.id,x.title+(x.demo?tr('（示例）'):'')]));
  const template = select(tr('简历模板'),'resumeTemplate',draft.template,[['classic',tr('Classic · 经典衬线')],['compact',tr('Compact · 紧凑无衬线')]]);
  const note = resText('Selections, order and wording are scoped to this job.','勾选、顺序和已核对的改写都保存在当前岗位草稿中。');
  return pageHead(tr('一页简历'),note,btn(tr('保存版本'),'save-resume')+btn(tr('打印 / 保存 PDF'),'print-resume','','primary'))
    + `<div class="resume-layout"><div class="resume-controls"><section class="panel"><div class="panel-head"><h2>${tr('这次申请')}</h2></div><div class="panel-body spaced">${jobSelect}${template}${resumeNotes(context)}${btn(tr('修改姓名与经历'),'go-profile','','small')}</div></section>${resumeChoices(context)}${renderResumeAI()}</div><div style="min-width:0"><div id="resume-overflow" class="notice neutral small-text" role="status"></div><label class="check resume-scale-control"><input type="checkbox" data-paper-scale ${resumeFullSize?'checked':''}>${resText('View at 100%','按原尺寸预览')}</label><div id="resume-output" class="resume-preview resume-canvas print-target"></div><p class="footer-note">${resText('Print on Letter at 100% with browser headers and footers off.','打印时选择 Letter、缩放 100%，并关闭浏览器页眉页脚。')}</p></div></div>`;
}
function mountResumePaper() {
  paperObserver?.disconnect();
  const canvas = document.getElementById('resume-output');
  if (!canvas) return;
  const {material} = currentResumeContext();
  const pages = paginateSnapshot(resumeHTML(material.profile,material.experiences,material),material.template);
  canvas.replaceChildren(pages);
  const estimated = pages.dataset.measured === 'true';
  document.getElementById('resume-overflow').textContent = estimated
    ? (getLanguage()==='zh' ? `Letter 预览 · ${pages.children.length} 页${pages.children.length>1?'。内容超出一页，可取消勾选部分描述或使用紧凑模板。':''}` :
       `Letter preview · ${pages.children.length} page${pages.children.length===1?'':'s. To fit one page, deselect bullets or use Compact.'}`)
    : resText('Pagination is unavailable in this viewer. Check print preview.','当前环境无法测量页数，请打开打印预览。');
  scalePaper(canvas,resumeFullSize);
  if (typeof ResizeObserver !== 'undefined') {
    paperObserver = new ResizeObserver(()=>scalePaper(canvas,resumeFullSize)); paperObserver.observe(canvas);
  }
}
function openResumeVersion(id,index,against) {
  const versions=state.records[id].resumeVersions;
  const v=versions[index];
  const current=currentResumeContext(id).material;
  const options=[['current',resText('Current draft','当前草稿')], ...versions.flatMap((row,i)=>i===index?[]:[[String(i),tr('版本 ')+(i+1)]])];
  against ??= index>0?String(index-1):'current';
  const compare=against==='current'?{snapshot:resumeHTML(current.profile,current.experiences,current),template:current.template}:versions[Number(against)];
  const attr=`data-id="${E(id)}" data-index="${index}"`;
  const legacy = (v.styleVersion || 1) === 1 ? `<p class="help">${resText('This older archive saved its text and template. Page breaks are reproduced using the current Letter renderer.','此旧版存档保留了原文与模板，分页按现行 Letter 规则重新计算。')}</p>` : '';
  modal(tr('版本 ')+(index+1)+' · '+v.template,`${legacy}<div class="actions">${btn(tr('下载 HTML'),'download-version',attr,'small')}${btn(resText('Copy as job draft','复制为岗位草稿'),'copy-version',attr,'small')}</div><div id="history-paper" class="resume-canvas"></div><div class="detail-section" id="version-compare" ${attr}>${select(resText('Compare with','与以下版本比较'),'versionComparison',against,options)}<p>${E(compare.template)} → ${E(v.template)}</p>${compareVersionHTML(compare.snapshot,v.snapshot)}</div>`);
  const canvas=document.getElementById('history-paper');
  canvas.append(paginateSnapshot(v.snapshot,v.template)); scalePaper(canvas);
}
function educationControls(profile) {
  const fields = input(resText('Degree (optional)','学位（可选）'),'degree',profile.degree)
    +input(resText('Second major (optional)','第二专业（可选）'),'secondMajor',profile.secondMajor)
    +input(resText('GPA (optional)','GPA（可选）'),'gpa',profile.gpa)
    +input(resText('Honors (optional)','荣誉（可选）'),'honors',profile.honors);
  const additional=(profile.education || []).map((e,i)=>`<div class="source-line"><span>${E([e.school,e.major,e.graduationMonth||e.graduation].filter(Boolean).join(' · '))}</span>${btn(tr('编辑'),'education-edit',`data-index="${i}"`,'small')}</div>`).join('');
  return fields+`<div class="full">${additional}${btn(resText('Add another school','添加其他学校经历'),'education-edit','','small')}</div>`;
}
function educationModal(index) {
  const row=(state.profile.education || [])[index] || {};
  modal(resText('Education entry','教育经历'),`<form id="education-form" data-index="${index}"><div class="form-grid">${input(tr('学校'),'school',row.school)}${input(tr('专业'),'major',row.major)}${input(resText('Second major','第二专业'),'secondMajor',row.secondMajor)}${input(resText('Degree','学位'),'degree',row.degree)}${input(tr('预计毕业年份'),'graduation',row.graduation)}${input(resText('Graduation month','毕业年月'),'graduationMonth',row.graduationMonth,'month')}${input('GPA','gpa',row.gpa)}${input(resText('Honors','荣誉'),'honors',row.honors)}</div><div class="form-footer">${index<0?'':btn(tr('删除'),'education-remove',`data-index="${index}"`,'small danger')}<button type="submit" class="btn primary">${resText('Save education','保存教育经历')}</button></div></form>`);
  document.querySelector('#education-form [name=school]').required=true;
}

const trackerFilters = {...DEFAULT_TRACKER_FILTERS};
function trackerPage() {
  return pageHead(tr('申请记录'),tr('这里记录你手动更新的进度，不会向招聘方自动投递。'))
    + '<section class="panel">' + (Object.keys(state.records).length ? trackerControls(trackerFilters) : '')
    + '<div id="tracker-results">' + trackerResults(state.jobs,state.records,trackerFilters) + '</div></section>';
}
function refreshTrackerResults() {
  const results = document.getElementById('tracker-results');
  if (results) results.innerHTML = trackerResults(state.jobs,state.records,trackerFilters);
}
function presetControls(config) {
  const names = {balanced:tr("通用实习"),research:tr("研究与政策"),community:tr("社团与运营")};
  const active = Object.keys(PRESETS).find(key => Object.entries(PRESETS[key]).every(([field, value]) =>
    ['sources', 'prompt'].includes(field) || JSON.stringify(config[field]) === JSON.stringify(value)));
  const status = active ? uiCopy('Applied preset','已应用的预设') + ' · ' + names[active]
    : uiCopy('Custom settings','当前为自定义设置');
  return '<span class="help">' + E(status) + '</span>' + Object.entries(names).map(([key,label]) =>
    btn(label, 'preset', `data-id="${key}" aria-pressed="${active === key}"`, 'small')).join('');
}
function settingsPage(){const c=state.config;return pageHead(tr("你的工具，你来定义"),tr("配置可以分享给社团或同学。导出的配置不包含个人档案、简历或申请记录。"),btn(tr("导入配置"),'import-config')+btn(tr("导出配置"),'export-config','','primary'))+`<div class="notice"><span><b>${tr("从一个配置开始：")}</b>${tr(" 只改变名称、偏好和模板，保留你的经历与岗位。")}</span><div class="preset-line">${presetControls(c)}</div></div><form id="settings-form"><div class="config-grid"><section class="panel"><div class="panel-head"><h2>${tr("身份与偏好")}</h2></div><div class="panel-body"><div class="form-grid">${input(tr("工具名称"),'name',c.name)}${input(tr("服务对象"),'target',c.target)}<label class="field-label">${tr("主题强调色")}<input type="color" name="accent" value="${E(c.accent)}"></label>${input(tr("优先地点关键词"),'preferredLocation',c.preferredLocation)}${state.profile.location?btn(dual('Use my current location','采用档案中的所在地'),'use-current-location','','small'):''}${textarea(dual('Additional extraction keywords','自定义提取词库'),'customSkills',c.customSkills,dual('Separate skills with commas.','用逗号分隔。'))}${dictionaryInfo(c.customSkills)}${textarea(tr("感兴趣的岗位关键词"),'interests',c.interests,tr("逗号分隔；例如 research, policy, data。"))}</div><div class="setting-block section-gap"><h3>${tr("筛选方式")}</h3><div class="spaced">${[['paidOnly',tr("只保留带薪机会")],['remoteOnly',tr("只保留远程机会")],['strictUnknown',tr("筛选时同时隐藏报酬 / 远程状态未知的岗位")],['hideBlocked',tr("隐藏已确认存在硬性冲突的岗位")]].map(([k,l])=>`<label class="check"><input type="checkbox" name="${k}" ${c[k]?'checked':''}>${l}</label>`).join('')}</div><p class="help section-gap">${tr("默认保留未知条件，提醒你核对，而不是替你认定不符合。")}</p></div></div></section><section class="panel"><div class="panel-head"><h2>${tr("推荐优先级")}</h2>${pill(tr("透明计算"))}</div><div class="panel-body">${[['skills',tr("技能关联")],['interests',tr("方向兴趣")],['location',tr("地点偏好")]].map(([k,l])=>`<div class="weight-row"><div class="weight-label"><label for="weight-${k}">${l}</label><output id="out-${k}">${c.weights[k]}</output></div><input id="weight-${k}" name="weight-${k}" type="range" min="0" max="100" value="${c.weights[k]}" aria-label="${l}${tr("权重")}"></div>`).join('')}<p class="help">${tr("权重按有效维度自动归一化。提高偏好权重，不会取消已确认的资格冲突。")}</p><div class="detail-section"><h3>${tr("简历样式")}</h3>${select(tr("模板"),'template',c.template,[['classic',tr("Classic · 经典衬线")],['compact',tr("Compact · 紧凑无衬线")]])}<div class="section-gap">${select(tr("栏目顺序"),'sectionOrder',c.sections.join(','),[['education,experience,skills',tr("教育 → 经历 → 技能")],['experience,education,skills',tr("经历 → 教育 → 技能")],['skills,experience,education',tr("技能 → 经历 → 教育")],...(!['education,experience,skills','experience,education,skills','skills,experience,education'].includes(c.sections.join(','))?[[c.sections.join(','),tr("自定义顺序")]]:[])])}</div></div></div></section><section class="panel"><div class="panel-head"><h2>${tr("岗位来源")}</h2></div><div class="panel-body"><p class="small-text dim">${tr("添加使用 Greenhouse 或 Lever 的公司招聘板标识。获取公开岗位后，本科资格仍需核对。只同步你添加的公司，不代表全网搜索。")}</p><div class="section-gap">${c.sources.length?c.sources.map((s,i)=>`<div class="source-line"><div><b>${E(s.label)}</b><div class="help">${E(s.type)} / ${E(s.board)}</div></div><div class="actions">${btn(tr("同步"),'sync-source',`data-index="${i}"`,'small')}${btn(tr("移除"),'remove-source',`data-index="${i}"`,'small danger')}</div></div>`).join(''):tr("<p class=\"help\">还未添加真实岗位来源。</p>")}</div><div class="section-gap">${btn(tr("添加公司来源"),'add-source','','small')}</div><p class="help section-gap">${tr("网络或浏览器跨域限制可能导致同步失败；可以改用粘贴招聘说明或本地服务器。")}</p></div></section><section class="panel"><div class="panel-head"><h2>${tr("模型与改写规则")}</h2>${pill(api.ai?tr("已连接模型"):tr("未连接模型"))}</div><div class="panel-body">${textarea(tr("AI 改写偏好"),'prompt',c.prompt,tr("自定义风格不会取消“不编造事实”的固定要求。"))}<p class="small-text dim section-gap">${tr("密钥由自行部署的服务器读取，不放在网页、配置导出或 GitHub 中。支持兼容 Chat Completions 的 HTTPS 服务。")}</p><details class="section-gap"><summary>${tr("自行部署时如何连接")}</summary><pre class="code">AI_BASE_URL=https://your-provider.example/v1
AI_MODEL=your-model
AI_API_KEY=your-private-key</pre><p class="help">${tr("在本地 .env 中填写自己的服务设置，然后启动项目服务器。体验版不含付费模型调用。")}</p></details></div></section></div><div class="form-footer"><span class="help">${tr("修改上方设置后保存生效。")}</span><button type="submit" class="btn primary">${tr("保存定制设置")}</button></div></form><section class="panel section-gap"><div class="panel-head"><h2>${tr("个人数据")}</h2></div><div class="panel-body"><label class="check"><input type="checkbox" id="persist-data" ${state.persist?'checked':''}>${tr("将工作区保存在此浏览器，下次打开继续使用")}</label><p class="help section-gap">${tr("本机保存包含个人资料和简历记录。同设备其他使用者可能访问；不会跨设备同步。关闭后会删除本机保存副本，当前会话继续保留。")}</p><div class="actions section-gap">${btn(tr("导出完整备份"),'backup')}${btn(tr("导入完整备份"),'restore')}${btn(tr("清空个人工作区"),'reset','','danger')}</div></div></section>`;}
function modal(title,body){const d=document.getElementById('modal');if(!d.open)modalOpener=focusToken(document.activeElement);d.setAttribute('aria-labelledby','modal-heading');d.innerHTML=`<div class="modal-head"><h2 id="modal-heading">${E(title)}</h2><button class="close" aria-label="${tr("关闭对话框")}" data-action="close">×</button></div><div class="modal-body">${body}</div>`;if(!d.open)d.showModal();else d.querySelector('button, input, select, textarea')?.focus();}
function close(){document.getElementById('modal')?.close();}
document.addEventListener('close', event => {
  if (event.target.id !== 'modal' || event.target.open || !event.target.isConnected) return;
  restoreFocus(modalOpener, app);
  modalOpener = null;
}, true);
document.addEventListener('invalid', event => {
  const field = event.target;
  if (field.form && field.name && field === field.form.querySelector(':invalid')) {
    showFormError(field.form, field.validationMessage, field.name);
  }
}, true);
function handleFormError(form, error) {
  const message = translateMessage(error.message || tr("请检查输入"));
  // Legacy validators predate field metadata.
  const errors = [
    ['毕业年份请填 2000–2099 的四位年份。', 'graduation'],
    ['毕业年份下限不能大于上限。', 'gradMax'],
    ['毕业年份应为 2000–2099。', /20\d{2}/.test(form.elements.gradMin?.value || '') ? 'gradMax' : 'gradMin'],
    ['请记录资格条件的原文依据，再勾选已核对。', 'evidence'],
    ['至少设置一个大于 0 的权重。', 'weight-skills'],
    ['岗位来源类型或公司标识无效。', 'board'],
    ['主题色应为六位十六进制颜色。', 'accent']
  ];
  const field = error.field || errors.find(([key]) => tr(key) === message)?.[1];
  showFormError(form, message, field);
}
function jobModal(j=null){const x=j||draftJob('');modal(j?tr("核对与修改岗位"):tr("导入一条岗位"),`<form id="job-form" data-id="${E(j?.id||'')}"><div class="form-grid">${input(tr("岗位名称"),'title',x.title)}${input(tr("公司 / 机构"),'company',x.company)}${input(tr("原始岗位链接（可选）"),'url',x.url,'url')}${input(tr("地点"),'location',x.location)}${textarea(tr("招聘说明原文"),'description',x.description,tr("请保留完整条件，系统不会自动将关键词推断成硬性资格。"))}<div class="full">${btn(tr("从原文提取技能关键词"),'extract-skills','','small')}<p class="help">${tr("仅提取常见技能词；必需 / 加分性质请依据原文确认。")}</p></div><div id="skill-evidence" class="full"></div>${dictionaryInfo(state.config.customSkills)}${input(tr("提及的技能"),'skills',x.skills?.join(', '),'text',tr("逗号分隔，参与偏好排序"))}${input(tr("明确必需的技能"),'requiredSkills',x.requiredSkills?.join(', '),'text',tr("原文没有明确要求时留空"))}${select(tr("明确接受本科生"),'undergraduate',x.undergraduate,yesNo())}${input(tr("专业关键词（可选）"),'majorTerms',x.majorTerms)}${input(tr("毕业年份下限（可选）"),'gradMin',x.gradMin,'number')}${input(tr("毕业年份上限（可选）"),'gradMax',x.gradMax,'number')}${input(dual('Earliest graduation month','毕业年月下限'),'gradMinMonth',x.gradMinMonth,'month')}${input(dual('Latest graduation month','毕业年月上限'),'gradMaxMonth',x.gradMaxMonth,'month')}${select(dual('Required class standing','所需本科年级'),'classStanding',x.classStanding,Object.entries(standingLabels()))}${input(dual('Start date','岗位开始日期'),'startDate',x.startDate,'date')}${input(dual('End date','岗位结束日期'),'endDate',x.endDate,'date')}${input(dual('Required weekly hours','岗位每周所需时数'),'hoursPerWeek',x.hoursPerWeek,'number')}${select(tr("带薪"),'paid',x.paid,yesNo())}${select(tr("远程"),'remote',x.remote,yesNo())}${textarea(tr("资格判断的原文依据"),'evidence',x.evidence,tr("复制支持上述条件的招聘原句。"))}${textarea(tr("工作授权 / 赞助原文（可选）"),'workAuthNote',x.workAuthNote,tr("只记录原文，不根据雇主历史推定当前岗位资格。"))}${qualificationFields(x,{input,textarea,select})}${legacyReviewControl(x)}${select(tr("招聘状态"),'status',x.status,[['unknown',tr("未确认 / 尚未发现关闭")],['closed',tr("已关闭")]])}</div><div class="form-footer"><span class="help">${tr("未核对条件保持“待确认”。")}</span><button class="btn primary" type="submit">${tr("保存岗位")}</button></div></form><div class="detail-section"><p class="small-text dim">${tr("也支持导入项目格式的 JSON 岗位数组。")}</p>${btn(tr("导入岗位 JSON"),'import-jobs-json','','small')}</div>`);document.querySelector('[name=title]').required=true;document.querySelector('[name=description]').required=true;}
function experienceModal(e=null){modal(e?tr("编辑经历"):tr("添加真实经历"),`<form id="experience-form" data-id="${E(e?.id||'')}"><div class="form-grid">${input(tr("经历 / 项目标题"),'title',e?.title)}${input(tr("机构 / 课程"),'organization',e?.organization)}${input(tr("日期"),'dates',e?.dates)}${input(tr("用到的技能"),'skills',e?.skills)}${textarea(tr("你实际做过什么"),'description',e?.description,tr("每行一条。英文简历请填写英文描述；不确定的数据不要填。"))}</div><div class="form-footer"><span class="help">${tr("这里的原文会用于默认简历。")}</span><button class="btn primary">${tr("保存经历")}</button></div></form>`);document.querySelector('[name=title]').required=true;document.querySelector('[name=description]').required=true;}
function addRecord(id) {
  if (!Object.hasOwn(state.records,id)) state.records[id]=newRecord();
  return state.records[id];
}
function download(name,content,type='application/json'){const u=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
function readJSON(fn,workspace=false){
  const input=document.createElement('input');input.type='file';input.accept=workspace?'.json,.gz,application/json,application/gzip':'.json,application/json';
  input.onchange=async()=>{
    const file=input.files?.[0];if(!file)return;
    try{await fn(workspace?await readWorkspaceFile(file):JSON.parse(await file.text()));}
    catch(error){modal(wText('File could not be imported','无法导入文件'),'<p class="error">'+E(error.message||tr("无法读取文件"))+'</p>'+btn(tr('关闭对话框'),'close'));}
  };
  input.click();
}
function confirmAction(title,text,action,id=''){modal(title,`<p>${E(text)}</p><div class="actions section-gap">${btn(tr("取消"),'close')}${btn(tr("确认"),'confirm-'+action,`data-id="${E(id)}"`,'danger')}</div>`);}
function extract(){
  const form = document.getElementById('job-form');
  const evidence = skillEvidence(form.elements.description.value, state.config.customSkills);
  const positive = extractedSkills(evidence);
  const declined = new Set(evidence.filter(item=>item.kind==='notRequired').map(item=>canonicalSkill(item.skill)));
  const retained = splitSkills(form.elements.skills.value).filter(skill=>!declined.has(canonicalSkill(skill)));
  form.elements.skills.value = distinctSkillLabels([...retained,...positive]).join(', ');
  document.getElementById('skill-evidence').innerHTML = evidenceList(evidence);
  toast(tr('已提取常见技能。请人工核对要求性质和遗漏。'));
}
function refreshJobSearch(input) {
  if (search === input.value) return;
  search = input.value;
  if (routeJobId) {
    routeJobId=null;
    history.replaceState(history.state,'',routeHash('jobs'));
    document.querySelector('main').classList.remove('job-open');
  }
  const template = document.createElement('template');
  template.innerHTML = jobsPage();
  for (const selector of ['.stats','#job-results']) document.querySelector(selector).replaceWith(template.content.querySelector(selector));
}
document.addEventListener('input', event => {
  if (event.target.id === 'job-search' && !event.isComposing) refreshJobSearch(event.target);
});
document.addEventListener('compositionend', event => {
  if (event.target.id === 'job-search') refreshJobSearch(event.target);
});

function applyRoute(entry, context = {}) {
  view = entry.view;
  routeJobId = null;
  if (entry.id && !state.jobs.some(job => job.id === entry.id)) {
    history.replaceState(context, '', routeHash(view));
    toast(uiCopy('This job is missing from this workspace.', '当前工作区找不到这个岗位。'));
  } else if (view === 'jobs' && entry.id) {
    routeJobId = selected = entry.id;
  } else if (view === 'resume' && entry.id) {
    resumeJob = entry.id;
  }
  if (typeof context.search === 'string') search = context.search;
  if (typeof context.showDemo === 'boolean') showDemo = context.showDemo;
  if (view === 'resume') selectedExps = null;
  shell();
}
function saveHistoryPosition() {
  history.replaceState({...history.state, search, showDemo, y: window.scrollY,
    focus: focusToken(document.activeElement)}, '', location.href);
}
function navigate(page, id = null) {
  const target = routeHash(page, id);
  if (location.hash !== target) {
    saveHistoryPosition();
    const fromList = location.hash === '#jobs';
    history.pushState({fromList, y: 0}, '', target);
  }
  applyRoute(readRoute(target));
  const heading = document.querySelector(page === 'jobs' && id ? '.detail-title' : 'main h1');
  if (heading) { heading.tabIndex = -1; heading.focus({preventScroll: true}); }
  window.scrollTo(0, 0);
}
function toView(page) { navigate(page, page === 'resume' ? resumeJob : null); }
function openJob(id) { navigate('jobs', id); }
function syncResumeRoute(id) {
  if (view === 'resume' && location.hash !== routeHash('resume', id)) {
    saveHistoryPosition();
    history.pushState({y: window.scrollY}, '', routeHash('resume', id));
  }
}
function backToJobs() {
  if (history.state?.fromList) history.back();
  else navigate('jobs');
}
window.addEventListener('popstate', () => {
  const context = history.state || {};
  applyRoute(readRoute(location.hash), context);
  restoreFocus(context.focus, app);
  window.scrollTo(0, context.y || 0);
});
async function syncSource(index,button){
  const board=state.config.sources[index];
  if(!board)return;
  button.disabled=true;
  button.textContent=tr("同步中…");
  try{
    let rows;
    if(api.available){
      const query=new URLSearchParams({type:board.type,board:board.board});
      const res=await fetch('/api/jobs?'+query,{signal:AbortSignal.timeout(90000)});
      const data=await res.json();
      if(!res.ok)throw Error(data.error || tr("岗位接口格式异常。"));
      rows=data.jobs;
    }else rows=await sourceJobs(board.type,board.board);
    if(!Array.isArray(rows))throw Error(tr("岗位接口格式异常。"));
    const source=board.type+':'+board.board;
    const incoming=rows.map(row=>{
      const job=normalizeJob({...row,company:board.label});
      job.sourceData=initialSourceData(job,row.sourceData?.snapshot?.fieldEvidence);
      return job;
    });
    if(view!=='settings' || document.getElementById('modal')?.open)return;
    const at=new Date().toISOString();
    const show=()=>{
      const before=state.jobs.slice();
      modal(sourceCopy('核对招聘板更新','Review board updates'),syncPreviewForm());
      const form=document.getElementById('source-preview');
      const preview=()=>showSyncDifferences(form,before,incoming,source,at);
      let plan=preview();
      form.elements.category.onchange=()=>{plan=preview();};
      form.onsubmit=event=>{
        event.preventDefault();
        event.stopPropagation();
        if(!state.config.sources.some(x=>x.type===board.type && x.board===board.board)){
          close();toast(sourceCopy('来源已移除。','This source has been removed.'));return;
        }
        if(before.length!==state.jobs.length || before.some((job,i)=>job!==state.jobs[i])){
          close();show();toast(sourceCopy('工作区已更新，请重新核对差异。','Workspace updated. Review the refreshed comparison.'));return;
        }
        state.jobs=plan.jobs;persist();close();shell();
        toast(sourceCopy('招聘板同步完成。','Board sync complete.'));
      };
    };
    show();
  }catch(e){
    toast(e.name==='TimeoutError'?tr("同步超时，请稍后重试。"):e.message==='Failed to fetch'?tr("无法连接来源，可能受网络或跨域限制。可粘贴岗位，或使用本地服务器。"):e.message);
  }finally{button.disabled=false;button.textContent=tr("同步");}
}

let aiSession;

function renderResumeAI() {
  const {draft} = currentResumeContext();
  return aiPanel(api.ai, draft, activeAIEdits(draft).length > 0);
}

function aiSuggestions() {
  if (!api.ai) throw Error(tr('部署者尚未配置 AI 服务。'));
  const job = state.jobs.find(item => item.id === resumeJob);
  if (!job) throw Error(tr('请先选择岗位。'));
  const {draft, source} = currentResumeContext();
  const experiences = draft.experienceIds.map(id => {
    const exp = source.experiences.find(item => item.id === id);
    const facts = state.profile.experiences.find(item => item.id === id);
    if (!exp || !facts) return null;
    const original = new Set(facts.description.split(/\r?\n/u).map(s => s.trim()));
    const selected = draft.bullets?.[id] ?? exp.description.split(/\r?\n/u).map(s => s.trim());
    const description = selected.filter(s => s && original.has(s)).join('\n');
    return description ? {...facts, description} : null;
  }).filter(Boolean);
  if (!experiences.length) throw Error(draft.archivedProfile ? tr('历史草稿中所选描述与当前经历库不同，请先在经历库核实原文。') : tr('请先选择经历。'));
  const preview = createAIPreview(job, experiences, state.config.prompt);
  const session = {jobId: job.id, preview, reviews: []};
  aiSession = session;
  modal(tr('发送哪些内容？'), previewFields(preview));
  const dialog = document.getElementById('modal');
  updateRequestPreview(dialog, preview);
  dialog.addEventListener('input', () => {
    if (aiSession === session) updateRequestPreview(dialog, preview);
  }, {signal: (session.events = new AbortController()).signal});
  dialog.addEventListener('close', () => {
    session.events.abort();
    session.request?.abort();
    if (aiSession === session) aiSession = null;
  }, {once: true});
}

function redactAIFields() {
  const dialog = document.getElementById('modal');
  if (!aiSession?.preview || !dialog.open) return;
  for (const input of dialog.querySelectorAll('[data-ai-field]')) input.value = redactPersonalText(input.value, state.profile);
  updateRequestPreview(dialog, aiSession.preview);
}

async function runAI(button) {
  const session = aiSession;
  const dialog = document.getElementById('modal');
  if (!session || session.jobId !== resumeJob || !dialog.open || button.disabled) return;
  const fields = [...dialog.querySelectorAll('[data-ai-field],[data-action="redact-ai"]'), button];
  try {
    const preview = readPreviewFields(dialog, session.preview);
    const payload = buildAIRequest(preview);
    dialog.querySelector('#ai-error').textContent = '';
    fields.forEach(field => {field.disabled = true;});
    button.textContent = tr('正在生成…');
    session.request = new AbortController();
    const timeout = setTimeout(() => session.request.abort(new DOMException('Request timed out','TimeoutError')), 60000);
    let data;
    try {
      const response = await fetch('/api/ai', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload), signal:session.request.signal});
      data = await response.json();
      if (!response.ok) throw Error(translateMessage(data.error || tr('模型调用失败')));
    } finally { clearTimeout(timeout); }
    if (session !== aiSession || !button.isConnected || !dialog.open || resumeJob !== session.jobId) return;
    const suggestions = validateSuggestions(data, payload.experiences);
    session.reviews = suggestions.flatMap(s => {
      const entry = preview.experiences.find(e => e.id === s.experienceId);
      const sent = entry.bullets.filter(b => b.outgoing.trim());
      return s.evidence.map(e => ({experienceId: entry.localId, title: entry.title, source: sent[e.sourceLine - 1].source,
        quote: e.quote, wording: e.proposed, reason: s.reason}));
    });
    modal(tr('审阅建议 · 不会自动写入档案'), reviewFields(session.reviews));
  } catch (error) {
    if (session !== aiSession || !button.isConnected || !dialog.open) return;
    const message = error.name === 'TimeoutError' ? tr('请求超时，请稍后再试。') : error.message;
    dialog.querySelector('#ai-error').textContent = message || tr('模型调用失败');
    fields.forEach(field => {field.disabled = false;});
    button.textContent = tr('重试');
  }
}

function acceptAIReview() {
  const session = aiSession;
  if (!session || session.jobId !== resumeJob) throw Error(tr('请重新选择岗位并审阅。'));
  const dialog = document.getElementById('modal');
  const {draft, source} = currentResumeContext();
  const edits = [...dialog.querySelectorAll('[data-ai-index]:checked')].map(input => {
    const row = session.reviews[Number(input.dataset.aiIndex)];
    const exp = source.experiences.find(e => e.id === row?.experienceId);
    if (!exp || !draft.experienceIds.includes(exp.id)
        || !exp.description.split(/\r?\n/u).some(line => line.trim() === row.source)
        || !state.profile.experiences.find(item => item.id === exp.id)?.description.split(/\r?\n/u).some(line => line.trim() === row.source)
        || (draft.bullets?.[exp.id] && !draft.bullets[exp.id].includes(row.source))) throw Error(tr('经历或所选描述已变更，请重新审阅。'));
    return {experienceId: row.experienceId, source: row.source, wording: row.wording};
  });
  if (!edits.length) {
    dialog.querySelector('#ai-review-error').textContent = tr('请先勾选已核对的建议。');
    return;
  }
  storeResumeDraft(withAcceptedAI(draft, edits));
  close();
  shell();
  toast(tr('已应用到本岗位简历，可在改写历史旁撤销。'));
}

async function handleAction(action,el){const id=el.dataset.id;
  if(action==='close'){close();return;}
  if(action.startsWith('go-')){toView(action.slice(3));return;}
  switch(action){
    case 'select-job':openJob(id);break;
    case 'back-to-jobs':backToJobs();break;
    case 'import-job':jobModal();break;
    case 'edit-job':jobModal(state.jobs.find(j=>j.id===id));break;
    case 'extract-skills':extract();break;
    case 'restore-hidden':manuallyShownJobs.add(id);openJob(id);break;
    case 'reapply-filters':manuallyShownJobs.clear();navigate('jobs');break;
    case 'confirm-skill':{
      const field=document.getElementById('profile-form').elements.skills;
      field.value=appendConfirmedSkill(field.value,el.dataset.skill);
      field.dispatchEvent(new Event('input',{bubbles:true}));
      el.disabled=true;
      break;
    }
    case 'use-current-location':{
      const field=document.getElementById('settings-form').elements.preferredLocation;
      field.value=state.profile.location;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      field.focus();
      break;
    }
    case 'save-job':addRecord(id);persist();shell();toast(tr("已加入申请记录"));break;
    case 'resume-job':resumeJob=id;selectedExps=null;toView('resume');break;
    case 'new-experience':experienceModal();break;
    case 'edit-experience':experienceModal(state.profile.experiences.find(e=>e.id===id));break;
    case 'load-demo':confirmAction(tr("加载虚构档案"),tr("这会替换当前个人档案与经历库。示例不代表你的真实经历；请勿直接用于投递。"),'demo');break;
    case 'confirm-demo':delete state.formDrafts['profile-form'];state.profile=structuredClone(DEMO_PROFILE);selectedExps=null;persist();shell();toast(tr("已载入虚构档案，请勿直接投递。"));break;
    case 'delete-job':confirmAction(tr("删除岗位"),tr("同时移除此岗位的申请记录与简历版本。"),'delete-job',id);break;
    case 'confirm-delete-job':state.jobs=state.jobs.filter(j=>j.id!==id);delete state.records[id];if(state.resumeDrafts)delete state.resumeDrafts[id];persist();shell();break;
    case 'delete-experience':confirmAction(tr("删除经历"),tr("此操作删除经历库条目，已保存的简历版本仍保留原文。"),'delete-experience',id);break;
    case 'confirm-delete-experience':state.profile.experiences=state.profile.experiences.filter(e=>e.id!==id);selectedExps=null;persist();shell();break;
    case 'open-tracked-job':close();openJob(id);break;
    case 'record-details':
    case 'edit-record':{
      const job=state.jobs.find(j=>j.id===id), record=state.records[id];
      if (!job || !record) break;
      if (action==='edit-record') modal(tr('编辑申请记录'),recordForm(job,record));
      else modal(job.title,recordDetails(job,record));
      break;
    }
    case 'clear-tracker':Object.assign(trackerFilters,DEFAULT_TRACKER_FILTERS);shell();document.getElementById('tracker-search')?.focus();break;
    case 'remove-record':confirmAction(tr("移除申请记录"),tr("此岗位的进度、备注和简历版本会被移除，岗位本身保留。"),'remove-record',id);break;
    case 'confirm-remove-record':delete state.records[id];persist();shell();break;
    case 'print-resume':{
      const {material,stale}=currentResumeContext();
      if (hasStaleResumeChoices(stale)) throw Error(resText('Review the changed facts first.','请先核对草稿中已变化的事实。'));
      if (!material.profile.name || !material.experiences.length) throw Error(tr('请先填写姓名并选择至少一条经历。'));
      window.print();break;
    }
    case 'save-resume':{
      const {material,stale}=currentResumeContext();
      if (hasStaleResumeChoices(stale)) throw Error(resText('Review the changed facts first.','请先核对草稿中已变化的事实。'));
      if (!material.profile.name || !material.experiences.length || !resumeJob) throw Error(tr('请先填写姓名、选择岗位与经历。'));
      const r=addRecord(resumeJob), at=new Date().toISOString();
      const snapshot=resumeHTML(material.profile,material.experiences,material);
      r.resumeVersions.push({at,template:material.template,experienceIds:material.experiences.map(e=>e.id),model:structuredClone(material),snapshot,styleVersion:PAPER_EDITION});
      r.updatedAt=at;if(r.status==='saved')r.status='prepared';
      persist();toast(tr('简历版本已保存到申请记录'));break;
    }
    case 'versions':modal(tr('已保存的简历版本'),versionActions(state.records[id].resumeVersions,id));break;
    case 'preview-version':openResumeVersion(id,Number(el.dataset.index));break;
    case 'download-version':{
      const index=Number(el.dataset.index), v=state.records[id].resumeVersions[index];
      const pages=paginateSnapshot(v.snapshot,v.template);
      download('resume-version-'+(index+1)+'.html',standaloneResume(v,pages),'text/html');break;
    }
    case 'copy-version':
      modal(resText('Replace this job draft?','替换这个岗位的草稿？'),`<p>${resText('The current draft will be replaced. Saved versions remain available.','将替换当前草稿，已保存的各版本仍可查看。')}</p><div class="actions">${btn(tr('取消'),'close')}${btn(resText('Copy as draft','复制为草稿'),'confirm-copy-version',`data-id="${E(id)}" data-index="${Number(el.dataset.index)}"`,'primary')}</div>`);break;
    case 'confirm-copy-version':{
      const version=state.records[id].resumeVersions[Number(el.dataset.index)];
      resumeJob=id;storeResumeDraft(draftFromVersion(version.model || legacyVersionModel(version)));close();toView('resume');syncResumeRoute(id);break;
    }
    case 'resume-reconcile':storeResumeDraft(reconcileResumeChoices(currentResumeContext()));shell();break;
    case 'resume-use-profile':
      confirmAction(resText('Use current profile?','使用当前档案？'),resText('Replace the archived selections in this draft with a new draft from your current profile.','将用当前档案新建本岗位的草稿，替换历史副本的选择。'),'use-current-resume');break;
    case 'confirm-use-current-resume':
      storeResumeDraft(defaultResumeDraft(state.jobs.find(j=>j.id===resumeJob),state.profile,state.config));close();shell();break;
    case 'resume-move':{
      const {draft,material}=currentResumeContext();
      const key=el.dataset.kind==='experience'?'experienceIds':'skills';
      const visible=key==='experienceIds'?material.experiences.map(e=>e.id):splitSkills(material.profile.skills);
      storeResumeDraft({...draft,[key]:moveSelection(visible,Number(el.dataset.index),Number(el.dataset.step))});shell();break;
    }
    case 'education-edit':educationModal(el.dataset.index===undefined?-1:Number(el.dataset.index));break;
    case 'education-remove':confirmAction(resText('Remove this school?','移除此教育经历？'),resText('Previously saved resume versions will keep this entry.','已保存的简历版本会保留这一条。'),'remove-education',el.dataset.index);break;
    case 'confirm-remove-education':state.profile.education.splice(Number(id),1);persist();close();shell();break;
    case 'export-config':download('internship-fit-config.json',JSON.stringify(state.config,null,2));toast(tr("已导出配置，不含个人资料"));break;
    case 'import-config':readJSON(x=>{const c=validateConfig(x);state.config=c;persist();shell();toast(tr("配置已导入"));});break;
    case 'preset':state.config={...structuredClone(PRESETS[id]),sources:state.config.sources,prompt:state.config.prompt};persist();shell();toast(tr("已应用配置；档案、岗位和来源保留"));break;
    case 'backup':await exportWorkspaceBackup();break;
    case 'raw-recovery':download('internship-fit-private-recovery.json',JSON.stringify(state));break;
    case 'storage-options':openStorageOptions();break;
    case 'retry-local':if(await writeLocalCopy())close();break;
    case 'enable-local':await setPersistence(true);break;
    case 'compare-copies':compareCopies();break;
    case 'backup-other':if(reviewedCopy!==null)download('internship-fit-other-copy.json',reviewedCopy);break;
    case 'load-other':{
      await workspaceStore.pending;
      if(workspaceStore.storage.getItem(KEY)!==reviewedCopy){compareCopies();break;}
      const next=reviewedCopy===null?emptyWorkspace():validateWorkspace(JSON.parse(reviewedCopy));
      clearTimeout(draftTimer);
      state=next;workspaceStore.baseline=reviewedCopy;savedRevision=backedUpRevision=state.revision;
      selectedExps=null;storageError='';conflict=false;shell();break;
    }
    case 'replace-other':{
      state.persist=true;state.revision++;
      if(await writeLocalCopy({expected:reviewedCopy}))shell();
      else if(conflict)compareCopies();
      break;
    }
    case 'discard-form-draft':delete state.formDrafts[el.dataset.form];persist();shell();break;
    case 'restore':readJSON(x=>{
      const next=validateWorkspace(x);
      const records=Object.values(next.records);
      const versions=records.reduce((n,r)=>n+r.resumeVersions.length,0);
      modal(tr('恢复备份'),'<p>'+E(wText('Replace this workspace with the imported copy?', '用导入的备份替换当前工作区？'))+'</p><p>'+
        E(next.jobs.length+' '+wText('jobs','个岗位')+' · '+next.profile.experiences.length+' '+wText('experiences','条经历')+' · '+
        records.length+' '+wText('applications','份申请')+' · '+versions+' '+wText('resume versions','个简历版本'))+
        '</p><div class="actions section-gap">'+btn(tr('取消'),'close')+btn(tr('确认恢复'),'confirm-restore','','primary')+'</div>');
      handleAction.pendingRestore=next;
    },true);break;
    case 'confirm-restore':{
      const pending=handleAction.pendingRestore;if(!pending)break;
      const previous=state, revision=state.revision;
      const next={...pending,persist:state.persist,revision:Math.max(revision,pending.revision)+1};
      if(next.persist){
        clearTimeout(draftTimer);el.disabled=true;
        try{
          if(conflict)throw new StorageConflict();
          await workspaceStore.write(JSON.stringify(next),{beforeWrite(){
            if(state!==previous||state.revision!==revision)throw new StorageConflict();
          }});
        }catch(error){saveProblem(error);shell();break;}
        savedRevision=next.revision;
      }
      clearTimeout(draftTimer);state=next;handleAction.pendingRestore=null;selectedExps=null;
      shell();toast(tr('已恢复备份'));break;
    }
    case 'reset':confirmAction(tr("清空个人工作区"),tr("将清除档案、岗位、申请记录及本机保存副本，恢复虚构示例。建议先导出备份。"),'reset');break;
    case 'confirm-reset':{
      clearTimeout(draftTimer);
      try{if(browserStorage)await workspaceStore.write(null);}catch(error){saveProblem(error);shell();break;}
      state=emptyWorkspace();savedRevision=backedUpRevision=0;storageError='';conflict=false;selectedExps=null;toView('jobs');break;
    }
    case 'import-jobs-json':readJSON(x=>{
      const preview=previewJobImport(state.jobs,x,state.config.customSkills);pendingJobImport=preview;
      const rows=(label,jobs)=>jobs.length?'<li>'+E(label)+' ('+jobs.length+')<ul>'+jobs.map(j=>'<li>'+E(j.title)+' · '+E(j.id)+'</li>').join('')+'</ul></li>':'';
      const duplicateText=preview.duplicates.length?'<p class="error">'+E(wText('Repeated IDs in this file. Fix them and import again: ','文件内 ID 重复，请修正后重新导入：')+preview.duplicates.join(', '))+'</p>':'';
      modal(wText('Preview job import','预览岗位导入'),duplicateText+'<ul>'+rows(wText('New jobs','新增岗位'),preview.additions)+rows(wText('IDs already in workspace','与工作区 ID 冲突'),preview.conflicts)+'</ul>'+
        (preview.conflicts.length?'<p>'+wText('Replacing updates job fields. The application and its versions stay linked to the same ID.','选择替换会更新岗位字段，原申请记录和简历版本仍关联同一 ID。')+'</p>':'')+
        '<div class="actions section-gap">'+btn(tr('取消'),'close')+(preview.duplicates.length?'':btn(wText('Import new jobs only','仅导入新岗位'),'commit-job-import','','primary')+
        (preview.conflicts.length?btn(wText('Import and replace existing jobs','导入并替换同 ID 岗位'),'commit-job-import','data-replace="yes"','danger'):''))+'</div>');
    });break;
    case 'commit-job-import':{
      if(!pendingJobImport)break;
      state.jobs=commitJobImport(state.jobs,pendingJobImport,el.dataset.replace==='yes');
      pendingJobImport=null;persist();close();toView('jobs');break;
    }
    case 'source-example':{const form=document.getElementById('source-form');form.elements.type.value=el.dataset.type;form.elements.board.value=el.dataset.type==='lever'?'https://jobs.lever.co/example':'https://job-boards.greenhouse.io/example';form.elements.board.focus();form.elements.board.select();break;}
    case 'add-source':modal(tr("添加公开招聘板"),`<form id="source-form"><div class="spaced">${select(tr("招聘系统"),'type','greenhouse',[['greenhouse','Greenhouse'],['lever',tr("Lever（全球实例）")]])}${input(sourceCopy('招聘板网址或公司标识','Job board URL or company ID'),'board','','text',sourceCopy('完整网址会自动识别招聘系统。点击示例查看格式，再替换成目标公司。','Paste a full URL to detect the platform. Select an example for its format, then replace the company.'))}<div class="actions">${btn('Greenhouse','source-example','data-type="greenhouse"','small')}${btn('Lever','source-example','data-type="lever"','small')}</div>${input(tr("显示名称"),'label')}</div><div class="form-footer"><p class="help">${tr("只读取公开岗位，不自动投递。")}</p><button class="btn primary">${tr("添加来源")}</button></div></form>`);break;
    case 'remove-source':state.config.sources.splice(Number(el.dataset.index),1);persist();shell();break;
    case 'sync-source':await syncSource(Number(el.dataset.index),el);break;
    case 'ai-resume':await aiSuggestions(el);break;
    case 'confirm-ai':await runAI(el);break;
    case 'redact-ai':redactAIFields();break;
    case 'apply-ai':acceptAIReview();break;
    case 'undo-ai':storeResumeDraft(withUndoneAI(currentResumeContext().draft));shell();toast(tr('已撤销最近一批岗位改写。'));break;
  }
}
document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v){toView(v.dataset.view);return;}const b=e.target.closest('[data-action]');if(b){e.preventDefault();Promise.resolve(handleAction(b.dataset.action,b)).catch(e=>toast(e.message||tr("操作失败")));}});
document.addEventListener('input',e=>{if(e.target.name?.startsWith('weight-'))document.getElementById('out-'+e.target.name.slice(7)).textContent=e.target.value;});
document.addEventListener('input',e=>{
  if(e.target.id==='tracker-search'){trackerFilters.query=e.target.value;refreshTrackerResults();}
});
document.addEventListener('change',e=>{const t=e.target;try{
 if(t.id==='ui-language'){switchLanguage(t.value);return;}

  if(t.id==='job-search')refreshJobSearch(t);
  if(t.id==='show-demo'){showDemo=t.checked;shell();}
  if(t.name==='resumeJob'){resumeJob=t.value;syncResumeRoute(resumeJob);shell();}
  if(t.name==='resumeTemplate'){const {draft}=currentResumeContext();storeResumeDraft({...draft,template:t.value});shell();}
  if(t.dataset.exp){
    const {draft}=currentResumeContext();
    const ids=t.checked?[...new Set([...draft.experienceIds,t.dataset.exp])]:draft.experienceIds.filter(id=>id!==t.dataset.exp);
    storeResumeDraft({...draft,experienceIds:ids});shell();
  }
  if(t.dataset.expBullet){
    const {draft,source}=currentResumeContext();
    const id=t.dataset.expBullet;
    const lines=sourceLines(source.experiences.find(row=>row.id===id));
    const selected=new Set(draft.bullets[id] || lines);
    const line=lines[Number(t.dataset.index)];
    if(t.checked)selected.add(line);else selected.delete(line);
    const bullets=Object.assign(Object.create(null),draft.bullets,{[id]:lines.filter(item=>selected.has(item))});
    storeResumeDraft({...draft,bullets});shell();
  }
  if(t.dataset.resumeSkill){
    const {draft}=currentResumeContext();const skill=t.dataset.resumeSkill;
    storeResumeDraft({...draft,skills:t.checked?[...new Set([...draft.skills,skill])]:draft.skills.filter(x=>x!==skill)});shell();
  }
  if(t.hasAttribute('data-paper-scale')){resumeFullSize=t.checked;scalePaper(document.getElementById('resume-output'),resumeFullSize);}
  if(t.name==='versionComparison'){const d=t.closest('#version-compare').dataset;openResumeVersion(d.id,Number(d.index),t.value);document.querySelector('[name=versionComparison]').focus();}

  if (t.dataset.trackerFilter) {trackerFilters[t.dataset.trackerFilter]=t.value;refreshTrackerResults();}
  if (t.form?.id==='record-form' && t.name==='outcome' && t.value!=='unknown') t.form.elements.status.value='closed';

  if(t.id==='persist-data')void setPersistence(t.checked);
}catch(e){toast(e.message);}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;clearFormError(f);const x=Object.fromEntries(new FormData(f));try{
  if(f.id==='record-form'){
    const record=state.records[f.dataset.id];
    if(!record) throw Error(tr('申请记录不存在。'));
    if(updateRecord(record,x)) persist();
    close();shell();toast(tr('申请记录已保存'));
  }
  if(f.id==='profile-form'){if(x.graduation&&!/^20\d{2}$/.test(x.graduation))throw Error(tr("毕业年份请填 2000–2099 的四位年份。"));state.profile=normalizeProfile({...x,education:state.profile.education,experiences:state.profile.experiences});delete state.formDrafts[f.id];persist();shell();toast(tr("个人档案已更新"));}
  if(f.id==='education-form'){
    const index=Number(f.dataset.index);
    state.profile.education ||= [];
    if(index<0)state.profile.education.push(x);else state.profile.education[index]=x;
    persist();close();shell();toast(resText('Education saved.','教育经历已保存。'));
  }
  if(f.id==='experience-form'){const ex={...x,id:f.dataset.id||crypto.randomUUID()};const idx=state.profile.experiences.findIndex(e=>e.id===ex.id);if(idx>=0)state.profile.experiences[idx]=ex;else state.profile.experiences.push(ex);selectedExps=null;persist();close();shell();toast(tr("经历已保存"));}
  if(f.id==='job-form'){const old=state.jobs.find(j=>j.id===f.dataset.id);const j=normalizeJob({...old,...x,id:old?.id||crypto.randomUUID(),skills:splitSkills(x.skills),requiredSkills:splitSkills(x.requiredSkills),conditionReviews:readReviews(x,old?.conditionReviews),verified:x.verified==='on',source:old?.source||'manual',demo:old?.demo||false});if(j.verified&&!j.evidence.trim())throw Object.assign(Error(tr("请记录资格条件的原文依据，再勾选已核对。")),{field:"evidence"});saveSourceReview(old,j,j.verified || x.rechecked==='on');const idx=state.jobs.findIndex(k=>k.id===j.id);if(idx>=0)state.jobs[idx]=j;else state.jobs.push(j);selected=j.id;persist();close();openJob(j.id);toast(tr("岗位已保存"));}
  if(f.id==='settings-form'){state.config=validateConfig({...state.config,...x,weights:{skills:Number(x['weight-skills']),interests:Number(x['weight-interests']),location:Number(x['weight-location'])},sections:x.sectionOrder.split(','),paidOnly:x.paidOnly==='on',remoteOnly:x.remoteOnly==='on',strictUnknown:x.strictUnknown==='on',hideBlocked:x.hideBlocked==='on'});delete state.formDrafts[f.id];persist();shell();toast(tr("定制设置已生效"));}
  if(f.id==='source-form'){
    const board=parseBoard(x.board,x.type);
    if(state.config.sources.some(s=>s.type===board.type && s.board===board.board))throw Error(sourceCopy('此招聘板已添加。','This board has already been added.'));
    state.config=validateConfig({...state.config,sources:[...state.config.sources,{...board,label:x.label||board.board}]});persist();close();shell();toast(tr("来源已添加，点击同步获取岗位"));}
}catch(err){handleFormError(f,err);}});

installPaperStyles();
if (!location.hash) history.replaceState({y: 0}, '', routeHash('jobs'));
applyRoute(readRoute(location.hash), history.state || {});
if (['http:', 'https:'].includes(location.protocol)) fetch('/api/health',{signal:AbortSignal.timeout(2500)}).then(r=>r.ok?r.json():null).then(data=>{if(data?.service==='internship-fit'){api={available:true,ai:data.ai===true};if((view==='settings'||view==='resume')&&!document.querySelector('#modal[open]'))shell();}}).catch(()=>{});
if(document.modelContext?.registerTool){try{Promise.resolve(document.modelContext.registerTool({name:'list_internship_matches',title:tr("查看岗位匹配"),description:'Read current profile-based job assessments without modifying data. Contains user-provided job information.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:true},execute(input){if(!input||Object.keys(input).length)throw Error('Expected empty object');return state.jobs.map(j=>({id:j.id,title:j.title,demo:j.demo,...assess(j,state.profile,state.config)}));}})).catch(()=>{});}catch{}}

function switchLanguage(language) {
  const y = window.scrollY;
  setLanguage(language);
  try { localStorage.setItem(LANGUAGE_KEY, getLanguage()); } catch {}
  shell();
  window.scrollTo(0, y);
}
