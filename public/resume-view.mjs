import {escapeHTML as E, splitSkills, DEFAULT_CONFIG} from './engine.mjs';
import {getLanguage, tr} from './i18n.mjs';
import {sourceLines, hasStaleResumeChoices} from './resume-drafts.mjs';
import {educationEntries} from './resume-education.mjs';
import {cleanSnapshot} from './resume-paper.mjs';

export const resText = (en,zh) => getLanguage() === 'zh' ? zh : en;
const button = (action,label,props='',disabled=false) => `<button type="button" class="btn small" data-action="${action}" ${props} ${disabled?'disabled':''}>${E(label)}</button>`;
function orderControls(kind,index,length,label) {
  const base = `data-kind="${kind}" data-index="${index}"`;
  return button('resume-move','↑',base+` data-step="-1" aria-label="${E(resText('Move up: ','上移：')+label)}"`,index === 0)
    +button('resume-move','↓',base+` data-step="1" aria-label="${E(resText('Move down: ','下移：')+label)}"`,index === length-1);
}
export function resumeChoices({draft,source,material}) {
  const selected = material.experiences.map(row => row.id);
  const ranked = new Map(source.experiences.map(row => [row.id,row]));
  const ordered = [...selected.map(id => ranked.get(id)), ...source.experiences.filter(row => !selected.includes(row.id))];
  const experiences = ordered.map(row => {
    const id = E(row.id);
    const pos = selected.indexOf(row.id);
    const lines = sourceLines(row);
    const accepted = draft.bullets[row.id] || lines;
    return `<div class="experience-picker"><label class="check"><input type="checkbox" data-exp="${id}" ${pos>=0?'checked':''}><b>${E(row.title)}</b></label>${pos<0?'':`<div class="actions">${orderControls('experience',pos,selected.length,row.title)}</div>${lines.map((line,i) => `<label class="check"><input type="checkbox" data-exp-bullet="${id}" data-index="${i}" ${accepted.includes(line)?'checked':''}><span>${E(line)}</span></label>`).join('')}`}</div>`;
  }).join('');
  const available = [...new Set(splitSkills(source.skills))];
  const chosen = draft.skills.filter(skill => available.includes(skill));
  const skills = [...chosen,...available.filter(skill => !chosen.includes(skill))].map(skill => {
    const i = chosen.indexOf(skill);
    return `<div class="source-line"><label class="check"><input type="checkbox" data-resume-skill="${E(skill)}" ${i>=0?'checked':''}>${E(skill)}</label>${i<0?'':`<div class="actions">${orderControls('skill',i,chosen.length,skill)}</div>`}</div>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><h2>${tr('选择经历')}</h2></div><div class="panel-body">${experiences || resText('Add an experience in your profile.','请先在经历库添加经历。')}</div></section><section class="panel"><div class="panel-head"><h2>${resText('Skills on this resume','本份简历使用的技能')}</h2></div><div class="panel-body">${skills || resText('Add confirmed skills in your profile.','请先在档案中填写已确认技能。')}</div></section>`;
}

export function resumeNotes({draft,material,stale}) {
  const missing = [];
  if (!educationEntries(material.profile).length) missing.push(resText('Education','教育'));
  if (!material.experiences.length) missing.push(resText('Experience','经历'));
  if (!material.profile.skills) missing.push(resText('Skills','技能'));
  const removed = [...stale.experiences,...stale.bullets.map(item=>item.line),...stale.skills];
  const staleWarning = hasStaleResumeChoices(stale) ? `<div class="error"><p>${resText('These selected facts changed or were removed. Review them before saving or printing.','以下已选事实发生变化或已移除，请先核对再保存或打印。')}</p><ul>${removed.map(item=>`<li>${E(item)}</li>`).join('')}</ul>${button('resume-reconcile',resText('Remove these obsolete selections','从草稿中移除这些失效选择'))}</div>` : '';
  return staleWarning+(draft.archivedProfile ? `<p class="help">${resText('This draft uses a frozen copy of the saved version.','当前草稿使用历史版本中保存的资料副本。')}</p>${button('resume-use-profile',resText('Use current profile instead','切换到当前档案'))}`:'')
    +(missing.length ? `<p class="help">${resText('Empty sections omitted: ','以下空栏目已隐藏：')}${E(missing.join(' · '))}</p>`:'');
}

export function versionActions(versions,id) {
  const attr = `data-id="${E(id)}"`;
  return versions.map((v,i) => `<div class="source-line"><div><b>${tr('版本 ')}${i+1} · ${E(v.template)}</b><div class="help">${E(v.at)}</div></div><div class="actions">${button('preview-version',resText('Preview / compare','预览／比较'),attr+` data-index="${i}"`)}${button('download-version',tr('下载 HTML'),attr+` data-index="${i}"`)}</div></div>`).reverse().join('');
}

function snapshotLines(html) {
  const root = cleanSnapshot(html);
  return [...root.querySelectorAll('h1,h2,p,.line,li')].map(el => el.classList.contains('line')
    ? [...el.children].map(child => child.textContent.trim()).filter(Boolean).join(' · ') : el.textContent.trim()).filter(Boolean);
}

export function compareVersionHTML(oldSnapshot,newSnapshot) {
  const a = snapshotLines(oldSnapshot), b = snapshotLines(newSnapshot);
  const counts = list => list.reduce((map,x) => map.set(x,(map.get(x)||0)+1),new Map());
  function difference(left,right) {
    const seen = counts(right);
    return left.filter(line => {
      const count = seen.get(line) || 0;
      if (count) seen.set(line,count-1);
      return count===0;
    });
  }
  const removed = difference(a,b), added = difference(b,a);
  const text = items => items.length ? `<ul>${items.map(x=>`<li>${E(x)}</li>`).join('')}</ul>` : resText('None','无');
  if (a.length === b.length && a.every((line,i)=>line === b[i])) return `<p>${resText('The text and section order are identical.','文字内容和栏目顺序相同。')}</p>`;
  if (!added.length && !removed.length) return `<p>${resText('Order changed. Compare the two sequences below.','内容顺序有变动，以下为两份简历的顺序。')}</p><ol>${a.map(x=>`<li>${E(x)}</li>`).join('')}</ol><ol>${b.map(x=>`<li>${E(x)}</li>`).join('')}</ol>`;
  return `<h3>${resText('Only in comparison','仅对比版本有')}</h3>${text(removed)}<h3>${resText('Only in selected version','仅当前选中版本有')}</h3>${text(added)}`;
}

// Legacy archives contain HTML only. Reconstruct editable fields from the old
// renderer's known headings, keeping historical names and facts off the live profile.
export function legacyVersionModel(version) {
  const sheet = cleanSnapshot(version.snapshot);
  const profile = {name:sheet.querySelector('h1')?.textContent || '',skills:'',education:[]};
  const contacts = (sheet.querySelector('.contact')?.textContent || '').split(' · ').map(x=>x.trim()).filter(Boolean);
  const portfolio = [];
  for (const contact of contacts) {
    if (!profile.email && contact.includes('@')) profile.email = contact;
    else if (!profile.phone && /^[+\d ()-]+$/.test(contact)) profile.phone = contact;
    else portfolio.push(contact);
  }
  profile.links = portfolio.join(' ');
  const experiences = [], sections = [];
  for (const section of sheet.querySelectorAll('section')) {
    const title = section.querySelector('h2')?.textContent.trim();
    if (title === 'Education') {
      sections.push('education'); profile.school = section.querySelector('.line b')?.textContent || '';
      profile.graduation = section.querySelector('.line span')?.textContent || ''; profile.major = section.querySelector('p')?.textContent || '';
    } else if (title === 'Skills') { sections.push('skills'); profile.skills = section.querySelector('p')?.textContent || ''; }
    else if (title === 'Experience & Projects') {
      sections.push('experience');
      for (const article of section.querySelectorAll('article')) {
        experiences.push({id:version.experienceIds[experiences.length] || 'archived-'+experiences.length,title:article.querySelector('b')?.textContent || '',
          dates:article.querySelector('.line span')?.textContent || '',organization:article.querySelector('p')?.textContent || '',skills:'',
          description:[...article.querySelectorAll('li')].map(li=>li.textContent).join('\n')});
      }
    }
  }
  return {profile, experiences, sections:[...new Set([...sections,...DEFAULT_CONFIG.sections])], template:version.template};
}
