import {draftJob,normalizeJob} from './engine.mjs';
import {tr} from './i18n.mjs';
import {initialSourceData} from './source-data.mjs';

const boardToken = /^[A-Za-z0-9_-]{1,80}$/;
const invalidBoard = () => Error(tr('请使用 Greenhouse 或全球 Lever 的招聘板网址或公司标识。'));

export function parseBoard(input,fallbackType){
  const value = String(input || '').trim();
  if(boardToken.test(value) && ['greenhouse','lever'].includes(fallbackType))
    return {type:fallbackType,board:value};
  let url;
  try { url = new URL(value); } catch { throw invalidBoard(); }
  if(url.protocol !== 'https:' || url.username || url.password || url.port)throw invalidBoard();
  const path = url.pathname.split('/').filter(Boolean);
  let type,board;
  if(['boards.greenhouse.io','job-boards.greenhouse.io'].includes(url.hostname)){
    type = 'greenhouse';
    board = path[0] === 'embed' ? url.searchParams.get('for') : path[0];
  }else if(url.hostname === 'boards-api.greenhouse.io' && path[0] === 'v1' && path[1] === 'boards'){
    type = 'greenhouse'; board = path[2];
  }else if(url.hostname === 'jobs.lever.co'){
    type = 'lever'; board = path[0];
  }else if(url.hostname === 'api.lever.co' && path[0] === 'v0' && path[1] === 'postings'){
    type = 'lever'; board = path[2];
  }
  if(!type || !board || !boardToken.test(board))throw invalidBoard();
  return {type,board};
}

const decode = t => String(t || '').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"')
  .replace(/&#39;|&apos;/gi,"'").replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&');
const strip = t => decode(decode(t).replace(/<\/(?:p|li|h[1-6]|div)>/gi,'\n')
  .replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,' ')).trim();

function structuredLeverEvidence(row){
  const evidence = {};
  let remote = 'unknown', paid = 'unknown';
  const workplace = row.workplaceType;
  if(['remote','on-site','hybrid'].includes(workplace)){
    remote = workplace === 'remote' ? 'yes' : workplace === 'on-site' ? 'no' : 'unknown';
    evidence.remote = 'Lever workplaceType: '+workplace;
  }
  const range = row.salaryRange;
  if(range && [range.min,range.max].every(n=>typeof n === 'number' && Number.isFinite(n) && n>=0) && range.min<=range.max){
    paid = range.min > 0 ? 'yes' : range.max === 0 ? 'no' : 'unknown';
    evidence.paid = ['Lever salaryRange:',range.currency,range.min+'–'+range.max,range.interval].filter(Boolean).join(' ');
  }
  return {remote,paid,evidence};
}

export async function sourceJobs(type,board,fetcher=fetch){
  if(!['greenhouse','lever'].includes(type) || typeof board !== 'string' || !boardToken.test(board))throw invalidBoard();
  const get = async url => {
    const res = await fetcher(url,{signal:AbortSignal.timeout(20000),headers:{Accept:'application/json'}});
    if(!res.ok)throw Error(tr('招聘来源返回错误：')+res.status);
    return res.json();
  };
  let rows=[];
  if(type === 'greenhouse'){
    const raw = await get(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`);
    if(!Array.isArray(raw.jobs) || (raw.meta?.total != null && raw.meta.total !== raw.jobs.length))
      throw Error(tr('岗位接口格式异常。'));
    rows=raw.jobs;
  }else{
    for(let skip=0;skip<=5000;skip+=100){
      const page = await get(`https://api.lever.co/v0/postings/${board}?mode=json&limit=100&skip=${skip}`);
      if(!Array.isArray(page))throw Error(tr('岗位接口格式异常。'));
      rows.push(...page);
      if(page.length < 100)break;
      if(skip === 5000)throw Error(tr('此招聘板超过同步上限，未执行部分更新。'));
    }
  }
  const at = new Date().toISOString(), seen = new Set();
  return rows.map(row=>{
    if(!row?.id || !(row.title || row.text))throw Error(tr('岗位接口缺少名称或 ID。'));
    const lever = type === 'lever';
    const description = lever ? [
      row.descriptionPlain || strip(row.description),
      ...(row.lists || []).map(list=>[list.text,strip(list.content)].filter(Boolean).join('\n')),
      row.additionalPlain || strip(row.additional),row.salaryDescriptionPlain || strip(row.salaryDescription)
    ].filter(Boolean).join('\n') : strip(row.content);
    const terms = lever ? structuredLeverEvidence(row) : {remote:'unknown',paid:'unknown',evidence:{}};
    const job = normalizeJob({...draftJob(description),id:`${type}:${board}:${row.id}`,
      title:row.title || row.text,company:board,location:row.location?.name || row.categories?.location || '',
      url:row.absolute_url || row.hostedUrl || row.applyUrl,source:`${type}:${board}`,checkedAt:at,
      paid:terms.paid,remote:terms.remote});
    if(seen.has(job.id))throw Error(tr('来源返回重复或不一致的岗位标识。'));
    seen.add(job.id);
    job.sourceData = initialSourceData(job,terms.evidence);
    return job;
  });
}
