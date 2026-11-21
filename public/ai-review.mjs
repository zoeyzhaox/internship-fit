// A citation always identifies one complete line from the experience actually sent.
import {tr} from './i18n.mjs';

const lines = text => String(text || '').split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
const hasQuantity = text => /\p{N}|[零〇一二两三四五六七八九十百千万亿]+(?:人|次|个|场|期|周|年|倍|天|份|项)/u.test(text)
  || /\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|hundred|thousand|million|double[ds]?|triple[ds]?|half)\b/iu.test(text);
const leadership = /\b(?:led|leading|managed|supervised|headed|directed|founded)\b|领导|带领|带队|主管|创办/iu;
const specificTools = /\b(?:SQL|Python|Excel|Power BI|Tableau|JavaScript|TypeScript|React|Figma|RStudio|MATLAB|C\+\+|SPSS|Stata)\b/giu;

// All normal Chinese or English fields fit at their documented maxima. Escaping
// control characters can make the actual JSON larger, so check the wire bytes too.
export const AI_REQUEST_BYTE_LIMIT = 320 * 1024;
export const aiRequestBytes = payload => new TextEncoder().encode(JSON.stringify(payload)).byteLength;

export function checkAIRequestSize(bytes) {
  if (bytes > AI_REQUEST_BYTE_LIMIT) {
    const error = new RangeError(tr('AI 请求超过 320 KiB，请缩短岗位说明或清空不需要发送的经历描述。'));
    error.code = 'AI_REQUEST_TOO_LARGE';
    throw error;
  }
}

export function validateAIInput(input) {
  if (!input || typeof input.job?.title !== 'string' || typeof input.job?.description !== 'string'
      || !Array.isArray(input.experiences) || input.experiences.length < 1 || input.experiences.length > 10) {
    throw Error(tr('请选择 1–10 条经历及一个岗位。'));
  }
  if (input.job.title.length > 300) throw Error(tr('请将发送的岗位名称缩短至 300 字符以内。'));
  if (input.job.description.length > 30000) throw Error(tr('请将发送的岗位说明缩短至 30,000 字符以内。'));
  const experiences = input.experiences.map((experience, index) => {
    if (!experience || typeof experience.id !== 'string' || !experience.id || experience.id.length > 200
        || typeof experience.title !== 'string'
        || typeof experience.description !== 'string' || !lines(experience.description).length) {
      throw Error(tr('经历字段无效或过长。'));
    }
    const prefix = tr('经历') + ' ' + (index + 1) + ' · ';
    if (experience.title.length > 200) throw Error(prefix + tr('请将经历标题缩短至 200 字符以内。'));
    if (experience.description.length > 6000) throw Error(prefix + tr('请缩短或清空部分描述，合计最多 6,000 字符。'));
    return {id: experience.id, title: experience.title, description: experience.description};
  });
  if (new Set(experiences.map(e => e.id)).size !== experiences.length) throw Error(tr('经历 ID 重复。'));
  const prompt = input.prompt ?? '';
  if (typeof prompt !== 'string' || prompt.length > 4000) throw Error(tr('AI 提示词过长。'));
  const payload = {job: {title: input.job.title, description: input.job.description}, experiences, prompt};
  checkAIRequestSize(aiRequestBytes(payload));
  return payload;
}

function checkClaim(source, proposed) {
  if (source === proposed) return;
  // Keeping quantitative statements intact also protects what a number counts.
  if (hasQuantity(source) || hasQuantity(proposed)) throw Error(tr('带数量的描述必须逐字保留原句。'));
  const tools = (proposed.match(specificTools) || []).map(tool => tool.toLowerCase());
  const sourceTools = (source.match(specificTools) || []).map(tool => tool.toLowerCase());
  if (tools.some(tool => !sourceTools.includes(tool)) || (leadership.test(proposed) && !leadership.test(source))) {
    throw Error(tr('建议加入了原句未出现的工具或领导职责。'));
  }
}

export function validateSuggestions(parsed, experiences) {
  if (!Array.isArray(parsed?.suggestions) || !parsed.suggestions.length || parsed.suggestions.length > experiences.length) {
    throw Error(tr('AI 没有返回可审阅的建议。'));
  }
  const seen = new Set();
  return parsed.suggestions.map(suggestion => {
    const experience = experiences.find(e => e.id === suggestion?.experienceId);
    if (!experience || seen.has(experience.id) || typeof suggestion.description !== 'string'
        || suggestion.description.length > 6000 || !lines(suggestion.description).length || typeof suggestion.reason !== 'string') {
      throw Error(tr('AI 输出格式或经历引用不正确，未应用任何更改。'));
    }
    seen.add(experience.id);
    const original = lines(experience.description);
    const proposed = lines(suggestion.description);
    if (suggestion.citations !== undefined && (!Array.isArray(suggestion.citations) || suggestion.citations.length !== proposed.length)) {
      throw Error(tr('每条建议都需要对应一行经历原文。'));
    }
    const used = new Set();
    const evidence = proposed.map((line, index) => {
      // Legacy responses can still return original text verbatim without citation indices.
      const sourceLine = suggestion.citations === undefined ? original.indexOf(line) + 1 : suggestion.citations[index];
      if (!Number.isInteger(sourceLine) || sourceLine < 1 || sourceLine > original.length || used.has(sourceLine)) {
        throw Error(tr('每条建议都需要对应一行经历原文。'));
      }
      used.add(sourceLine);
      const quote = original[sourceLine - 1];
      checkClaim(quote, line);
      return {sourceLine, quote, proposed: line};
    });
    return {experienceId: experience.id, description: proposed.join('\n'), reason: suggestion.reason.slice(0, 1500), citations: evidence.map(e => e.sourceLine), evidence};
  });
}

// IDs sent to the provider are temporary aliases; editable values contain only selected text.
export function createAIPreview(job, experiences, prompt = '') {
  return {
    job: {title: job.title, description: job.description}, prompt,
    experiences: experiences.map((experience, index) => ({
      id: 'experience-' + (index + 1), localId: experience.id, title: experience.title,
      bullets: lines(experience.description).map(source => ({source, outgoing: source}))
    }))
  };
}

export function buildAIRequest(preview) {
  return validateAIInput({
    job: preview.job, prompt: preview.prompt,
    experiences: preview.experiences.filter(e => e.bullets.some(b => b.outgoing.trim())).map(e => {
      if (e.bullets.some(b => /[\r\n]/u.test(b.outgoing))) throw Error(tr('每个文本框保留一条描述。'));
      return {id: e.id, title: e.title, description: e.bullets.map(b => b.outgoing.trim()).filter(Boolean).join('\n')};
    })
  });
}

export function redactPersonalText(text, profile = {}) {
  let value = String(text);
  for (const field of ['email', 'phone', 'name', 'links']) {
    const literal = String(profile[field] || '').trim();
    if (literal.length >= 2) value = value.split(literal).join('[redacted]');
  }
  return value.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/giu, '[redacted]')
    .replace(/(?<!\d)(?:\+?1[. -]?)?\(?\d{3}\)?[. -]?\d{3}[. -]?\d{4}(?!\d)/gu, '[redacted]');
}

export function normalizeAIHistory(history) {
  if (history === undefined) return [];
  if (!Array.isArray(history)) throw Error(tr('岗位改写历史格式错误。'));
  const accepted = new Set();
  const seenIds = new Set();
  return history.map(event => {
    if (!event || typeof event.at !== 'string' || !Number.isFinite(Date.parse(event.at))) throw Error(tr('岗位改写历史格式错误。'));
    if (event.action === 'undo' && accepted.has(event.target)) {
      accepted.delete(event.target);
      return {action: 'undo', at: event.at, target: event.target};
    }
    if (event.action !== 'accept' || typeof event.id !== 'string' || !event.id
        || seenIds.has(event.id) || !Array.isArray(event.edits) || !event.edits.length) throw Error(tr('岗位改写历史格式错误。'));
    const edits = event.edits.map(edit => {
      if (!edit || !['experienceId','source','wording'].every(k => typeof edit[k] === 'string' && edit[k].trim())) {
        throw Error(tr('岗位改写历史格式错误。'));
      }
      return {experienceId: edit.experienceId, source: edit.source, wording: edit.wording};
    });
    accepted.add(event.id);
    seenIds.add(event.id);
    return {action: 'accept', at: event.at, id: event.id, edits};
  });
}

export function activeAIEdits(draft) {
  const active = new Map();
  for (const event of draft?.aiEdits || []) {
    if (event.action === 'accept') active.set(event.id, event);
    else if (event.action === 'undo') active.delete(event.target);
  }
  return [...active.values()];
}

export function applyAIWording(draft, material) {
  const active = activeAIEdits(draft);
  if (!active.length) return material;
  const wording = new Map();
  for (const event of active) {
    for (const edit of event.edits) {
      if (!wording.has(edit.experienceId)) wording.set(edit.experienceId, new Map());
      wording.get(edit.experienceId).set(edit.source, edit.wording);
    }
  }
  return {...material, experiences: material.experiences.map(e => {
    const edits = wording.get(e.id);
    return edits ? {...e, description: lines(e.description).map(line => edits.get(line) || line).join('\n')} : e;
  })};
}

export function withAcceptedAI(draft, edits) {
  if (!edits.length) throw Error(tr('请先勾选已核对的建议。'));
  return {...draft, aiEdits: [...(draft.aiEdits || []), {id: crypto.randomUUID(), action: 'accept', at: new Date().toISOString(), edits}]};
}

export function withUndoneAI(draft) {
  const last = activeAIEdits(draft).at(-1);
  if (!last) return draft;
  return {...draft, aiEdits: [...draft.aiEdits, {action: 'undo', at: new Date().toISOString(), target: last.id}]};
}
