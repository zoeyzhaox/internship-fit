import {tr} from './i18n.mjs';
import {escapeHTML as E} from './engine.mjs';
import {aiRequestBytes,AI_REQUEST_BYTE_LIMIT,buildAIRequest} from './ai-review.mjs';

const button = (text, action, extra = '') => `<button type="button" class="btn small" data-action="${action}" ${extra}>${E(text)}</button>`;

export function aiPanel(available, draft, canUndo) {
  const history = draft?.aiEdits || [];
  const entries = [...history].reverse().map(event => {
    const label = event.action === 'undo' ? tr('已撤销一批改写') : tr('已接受的岗位改写');
    const changes = event.edits?.map(edit => `<p><del>${E(edit.source)}</del><br><ins>${E(edit.wording)}</ins></p>`).join('') || '';
    return `<li><time datetime="${E(event.at)}">${E(event.at.slice(0, 10))}</time> · ${E(label)}${changes}</li>`;
  }).join('');
  return `<section class="panel"><div class="panel-body"><strong>${tr('可选 AI 建议')}</strong>
    <p class="help">${available ? tr('发送前可逐行检查和脱敏。') : tr('此处未配置 AI，仍可制作和保存简历。')}</p>
    ${available ? button(tr('审阅 AI 改写建议'),'ai-resume') : ''}
    ${canUndo ? button(tr('撤销最近一批改写'),'undo-ai') : ''}
    ${entries ? `<details><summary>${tr('本岗位改写历史')} (${history.length})</summary><ol>${entries}</ol></details>` : ''}
    </div></section>`;
}

function field(label, key, value, long = false) {
  const name = `data-ai-field="${key}"`;
  return `<label class="field-label full">${E(label)}${long
    ? `<textarea ${name}>${E(value)}</textarea>`
    : `<input ${name} value="${E(value)}">`}</label>`;
}

export function previewFields(preview) {
  return `<p>${tr('发送内容包括下方岗位、选中经历与偏好。联系方式字段不会附加，但正文可能含个人信息。请检查每行，删除或替换敏感文字。')}</p>
    <div class="spaced" id="ai-send-fields">
      ${field(tr('岗位名称'), 'job-title', preview.job.title)}
      ${field(tr('招聘说明原文'), 'job-description', preview.job.description, true)}
      ${preview.experiences.map((e, i) => `<fieldset><legend>${E(e.title)}</legend>${field(tr('经历 / 项目标题'), `e-${i}-title`, e.title)}
        ${e.bullets.map((b, n) => field(tr('发送的描述') + ' ' + (n + 1), `e-${i}-b-${n}`, b.outgoing)).join('')}</fieldset>`).join('')}
      ${field(tr('AI 改写偏好'), 'prompt', preview.prompt, true)}
    </div>
    ${button(tr('遮盖常见联系方式与档案姓名'), 'redact-ai')}
    <p class="help">${tr('遮盖后请再次检查姓名、地址与其他可识别信息。清空一行可将其排除。')}</p>
    <details><summary>${tr('实际发送的 JSON')}</summary><p class="help" id="ai-request-size"></p><pre id="ai-raw-request"></pre></details>
    <p role="alert" id="ai-error"></p>
    <div class="actions section-gap">${button(tr('取消'), 'close')}${button(tr('发送并生成建议'), 'confirm-ai')}</div>`;
}

export function readPreviewFields(root, preview) {
  const get = key => root.querySelector(`[data-ai-field="${key}"]`).value;
  return {
    job: {title: get('job-title'), description: get('job-description')}, prompt: get('prompt'),
    experiences: preview.experiences.map((e, i) => ({
      ...e, title: get(`e-${i}-title`),
      bullets: e.bullets.map((b, n) => ({...b, outgoing: get(`e-${i}-b-${n}`)}))
    }))
  };
}

export function updateRequestPreview(root, preview) {
  const output = root.querySelector('#ai-raw-request');
  if (!output) return;
  try {
    const payload = buildAIRequest(readPreviewFields(root, preview));
    output.textContent = JSON.stringify(payload, null, 2);
    root.querySelector('#ai-request-size').textContent = aiRequestBytes(payload) + ' / ' + AI_REQUEST_BYTE_LIMIT + ' UTF-8 B';
    root.querySelector('[data-action="confirm-ai"]').disabled = false;
    root.querySelector('#ai-error').textContent = '';
  } catch (error) {
    output.textContent = '';
    root.querySelector('#ai-request-size').textContent = '';
    root.querySelector('[data-action="confirm-ai"]').disabled = true;
    root.querySelector('#ai-error').textContent = error.message;
  }
}

// Mark newly introduced terms without treating a wording change as proof of fabrication.
function markedWording(source, wording) {
  if (typeof Intl.Segmenter !== 'function') return E(wording);
  const segmenter = new Intl.Segmenter(undefined, {granularity:'word'});
  const known = new Set([...segmenter.segment(source)].filter(part => part.isWordLike).map(part => part.segment.toLowerCase()));
  return [...segmenter.segment(wording)].map(part => {
    const word = E(part.segment);
    return part.isWordLike && !known.has(part.segment.toLowerCase()) ? `<mark>${word}</mark>` : word;
  }).join('');
}

export function reviewFields(reviews) {
  return `<p>${tr('按行核对动作、对象、工具、职责和结果。系统可检查引用与部分改动，每条事实仍需你确认。只有勾选的句子会用于当前岗位。')}</p>
    ${reviews.map((row, i) => `<article class="experience"><h3>${E(row.title)}</h3>
      <p><strong>${tr('经历库原句')}</strong><br>${E(row.source)}</p>
      ${row.quote !== row.source ? `<p><strong>${tr('本次发送的依据')}</strong><br>${E(row.quote)}</p>` : ''}
      <p><strong>${tr('建议表述')}</strong><br>${markedWording(row.source, row.wording)}</p>
      <p class="help">${row.quote === row.wording ? tr('保留所发原句。') : tr('表述已改动，请逐项核对事实。')}</p>
      <p class="help">${tr('理由：')}${E(row.reason)}</p>
      <label class="check"><input type="checkbox" data-ai-index="${i}">${tr('我已核对这句话的事实与含义')}</label></article>`).join('')}
    <div class="actions section-gap">${button(tr('放弃建议'),'close')}${button(tr('应用到本岗位简历'),'apply-ai')}</div>
    <p id="ai-review-error" role="alert"></p>`;
}
