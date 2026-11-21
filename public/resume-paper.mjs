import {safeURL} from './engine.mjs';

// Saved documents retain this renderer number. Add a new edition when the print rules change.
export const PAPER_EDITION = 2;
export const PAPER_CSS = `
@page { size: Letter; margin: 0 }
.resume-paper { width:8.5in; height:11in; padding:.55in; margin:0; background:#fff; color:#111;
  box-sizing:border-box; text-align:left; break-after:page; }
.resume-paper:last-child { break-after:auto }
.resume-paper .resume-sheet { display:flow-root; width:100%; height:100%; min-height:0; max-width:none;
  margin:0; padding:0; box-shadow:none; border:0; background:white; color:#111; overflow-wrap:anywhere;
  font:11pt/1.32 Georgia,'Times New Roman',serif; text-align:left; letter-spacing:normal; }
.resume-paper .resume-sheet.compact { padding:0; font:10pt/1.25 Arial,sans-serif; }
.resume-paper .resume-sheet * { box-sizing:border-box; }
.resume-paper .resume-sheet h1 { font: bold 23pt/1.15 Georgia,'Times New Roman',serif; margin:0; text-align:center; letter-spacing:normal; }
.resume-paper .compact h1 { font-family:Arial,sans-serif; }
.resume-paper .resume-sheet p { margin:4px 0; font-size:inherit; }
.resume-paper .resume-sheet .contact { margin:8px 0 20px; text-align:center; font-size:9pt; }
.resume-paper .resume-sheet h2 { font-family:inherit; font-weight:bold; font-size:11pt; line-height:1.2;
  text-transform:uppercase; letter-spacing:.7px; margin:16px 0 7px; padding:0 0 4px; border-bottom:1px solid #333; }
.resume-paper .compact h2 { margin-top:11px; }
.resume-paper .resume-sheet .line { display:flex; flex-wrap:nowrap; justify-content:space-between; align-items:baseline; gap:12px; }
.resume-paper .resume-sheet .line > * { min-width:0; overflow-wrap:anywhere; }
.resume-paper .resume-sheet .line span { flex:0 0 auto; max-width:42%; white-space:normal; text-align:right; font-size:10pt; }
.resume-paper .resume-sheet ul { margin:6px 0 13px; padding-left:18px; }
.resume-paper .compact ul { margin-bottom:9px; }
.resume-paper .resume-sheet li { margin:3px 0; }
.resume-paper .resume-sheet li.continued { list-style:none; }
.resume-paper .resume-sheet a { color:inherit; text-decoration:underline; }
@media screen {
  .resume-canvas { overflow:auto; max-width:100%; }
  .resume-pages { width:8.5in; margin:auto; }
  .resume-paper { box-shadow:0 1px 5px #0002; margin:0 0 12px; }
}
@page native-resume { size:Letter; margin:.55in; }
@media print {
  html,body { margin:0!important; padding:0!important; }
  .resume-preview.print-target { width:8.5in; margin:0; padding:0; }
  .resume-pages, .resume-canvas { width:8.5in!important; overflow:visible!important; margin:0; padding:0; }
  .resume-pages { zoom:1!important; }
  .resume-paper { box-shadow:none; margin:0; }
  .resume-paper .resume-sheet { width:100%; height:100%; padding:0; min-height:0; font-size:11pt;}
  .resume-paper .resume-sheet.compact { padding:0; font-size:10pt; }
  .resume-scale-control {display:none!important;}
  .resume-pages[data-measured="false"] { page:native-resume; width:auto!important; }
  .resume-pages[data-measured="false"] .resume-paper { width:auto; height:auto; margin:0; padding:0; }
  .resume-pages[data-measured="false"] .resume-sheet { height:auto; }
  .resume-pages[data-measured="false"] h2, .resume-pages[data-measured="false"] .line { break-after:avoid; }
}
`;

export function installPaperStyles() {
  const style = document.createElement('style');
  style.textContent = PAPER_CSS;
  document.head.append(style);
}

const permitted = new Set(['DIV','H1','H2','P','SECTION','ARTICLE','B','SPAN','UL','LI','A']);
const classes = new Set(['resume-sheet','classic','compact','line','contact','continued']);

export function cleanSnapshot(html) {
  const template = document.createElement('template');
  template.innerHTML = String(html);
  for (const el of [...template.content.querySelectorAll('*')]) {
    if (!permitted.has(el.tagName)) {
      el.replaceWith(document.createTextNode(el.textContent || ''));
      continue;
    }
    const names = [...el.classList].filter(name => classes.has(name));
    const href = el.getAttribute('href') || '';
    for (const attr of [...el.attributes]) el.removeAttribute(attr.name);
    if (names.length) el.className = names.join(' ');
    if (el.tagName === 'A') {
      const link = safeURL(href) || (/^mailto:[^\s?&#]+@[^\s?&#]+$/i.test(href) ? href : '');
      if (link) el.setAttribute('href',link);
    }
  }
  return template.content.querySelector('.resume-sheet') || template.content;
}

function splitRange(source, start, end) {
  const walker = document.createTreeWalker(source, document.defaultView.NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node; let offset = 0; let started = false;
  while ((node = walker.nextNode())) {
    const stop = offset + node.length;
    if (!started && start < stop) { range.setStart(node,start-offset); started = true; }
    if (started && end <= stop) {
      range.setEnd(node,end-offset);
      const part = source.cloneNode(false);
      part.append(range.cloneContents());
      if (start && part.tagName === 'LI') part.classList.add('continued');
      return part;
    }
    offset = stop;
  }
  return source.cloneNode(false);
}

// Measure real laid-out text in a full-size offscreen Letter sheet. Oversized bullets
// are split into contiguous ranges, so even a single item can span several pages.
export function paginateSnapshot(html, templateName = 'classic') {
  const raw = cleanSnapshot(html);
  const pages = document.createElement('div');
  pages.className = 'resume-pages';
  const measure = document.createElement('div');
  measure.style.cssText = 'position:absolute;left:-100000px;top:0;visibility:hidden;pointer-events:none';
  measure.append(pages); document.body.append(measure);
  let sheet, path, used;
  function newPage() {
    const paper = document.createElement('div'); paper.className = 'resume-paper';
    sheet = document.createElement('div'); sheet.className = 'resume-sheet ' + (templateName === 'compact' ? 'compact' : 'classic');
    paper.append(sheet); pages.append(paper); path = new Map([[raw,sheet]]); used = false;
  }
  function parentFor(node) {
    if (!path.has(node)) {
      const clone = node.cloneNode(false); parentFor(node.parentNode).append(clone); path.set(node,clone);
    }
    return path.get(node);
  }
  function fits() { return sheet.scrollHeight <= sheet.clientHeight + 1; }
  function place(node) {
    if (node.nodeType !== 1) return;
    let parent = parentFor(node.parentNode);
    const whole = node.cloneNode(true); parent.append(whole);
    if (fits()) {
      if (used && (node.tagName === 'H2' || node.classList.contains('line')) && sheet.getBoundingClientRect().bottom-whole.getBoundingClientRect().bottom < 28) {
        whole.remove(); newPage(); parentFor(node.parentNode).append(whole);
      }
      used = true; return;
    }
    whole.remove();
    if (['SECTION','ARTICLE','UL'].includes(node.tagName) && node.children.length) {
      for (const child of node.children) place(child);
      return;
    }
    const text = node.textContent;
    if (!text) return;
    // Keep short lines intact when they fit a fresh page.
    if (used && text.length < 1500) { newPage(); parent = parentFor(node.parentNode); parent.append(whole); if (fits()) { used = true; return; } whole.remove(); }
    let start = 0;
    while (start < text.length) {
      parent = parentFor(node.parentNode);
      let lo = start + 1, hi = text.length, best = start;
      while (lo <= hi) {
        const mid = Math.floor((lo+hi)/2);
        const part = splitRange(node,start,mid); parent.append(part); const ok = fits(); part.remove();
        if (ok) { best = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (best === start && used) { newPage(); continue; }
      // Prefer a nearby word boundary; do not split a UTF-16 surrogate pair.
      if (best < text.length && best > start + 1) {
        const boundary = text.slice(Math.max(start,best-40),best).match(/\s\S*$/);
        if (boundary) best -= boundary[0].length-1;
        if (/[\uD800-\uDBFF]/.test(text.charAt(best-1))) best--;
      }
      if (best <= start) best = start + (text.codePointAt(start) > 0xffff ? 2 : 1);
      parent.append(splitRange(node,start,best)); start = best; used = true;
      if (start < text.length) newPage();
    }
  }
  try {
    newPage();
    if (sheet.clientHeight === 0) {
      sheet.append(...[...raw.childNodes].map(node => node.cloneNode(true)));
      pages.dataset.measured = 'false';
    } else {
      for (const child of raw.children) place(child);
      pages.dataset.measured = 'true';
    }
    return pages;
  } finally { pages.remove(); measure.remove(); }
}

export function standaloneResume(version, pages) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Saved resume</title><style>' +
    PAPER_CSS + 'body{margin:0;background:white}</style></head><body data-resume-edition="' + Number(version.styleVersion || 1) + '">' + pages.outerHTML + '</body></html>';
}

export function scalePaper(canvas, fullSize = false) {
  const pages = canvas?.querySelector('.resume-pages');
  if (!pages || !canvas.clientWidth) return;
  const style = getComputedStyle(canvas);
  const space = canvas.clientWidth-parseFloat(style.paddingLeft || 0)-parseFloat(style.paddingRight || 0);
  pages.style.zoom = fullSize ? '1' : String(Math.min(1, Math.max(.1,space/816)));
}
