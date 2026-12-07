import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_TRACKER_FILTERS, normalizeRecordFields, newRecord, trackerRows, updateRecord} from '../public/tracker.mjs';
import {recordDetails, recordForm, trackerHighlights, trackerResults} from '../public/tracker-view.mjs';
import {setLanguage} from '../public/i18n.mjs';

const instant = new Date('2026-11-20T18:05:00Z');
const localDate = new Date(2026, 10, 20, 23, 45);
const jobs = [
  {id:'a',title:'Summer Analyst',company:'Acme',url:'https://example.org/jobs/1'},
  {id:'b',title:'Research Assistant',company:'Birch'},
  {id:'c',title:'Statistician',company:'Acme'},
  {id:'d',title:'Data Intern',company:'Delta'},
];
const base = newRecord(instant);
const records = {
  a:{...base, deadline:'2026-11-20', followUpDate:'2026-11-18', appliedDate:'2026-11-17', status:'applied'},
  b:{...base, deadline:'2026-11-26', followUpDate:'2026-11-22'},
  c:{...base, deadline:'2026-11-19'},
  d:{...base, status:'closed', outcome:'accepted', followUpDate:'2026-11-16'},
};
function ids(filters) {
  return trackerRows(jobs, records, {...DEFAULT_TRACKER_FILTERS,...filters}, localDate).map(row=>row.job.id);
}

test('legacy closed keeps its unknown outcome, dates and missing activity without inventing facts',()=>{
  const migrated=normalizeRecordFields({status:'closed',note:'heard back in person'});
  assert.equal(migrated.outcome,'unknown');
  assert.equal(migrated.status,'closed');
  assert.equal(migrated.note,'heard back in person');
  assert.deepEqual([migrated.appliedDate,migrated.deadline,migrated.followUpDate,migrated.updatedAt],['','','','']);
});

test('valid notes, manual dates and outcomes update activity together; errors are atomic',()=>{
  const record=newRecord(instant);
  const now=new Date('2026-11-21T00:01:00Z');
  assert.equal(updateRecord(record,{note:'Ask about hours',status:'offer',appliedDate:'2024-02-29'}, now),true);
  assert.equal(record.updatedAt,now.toISOString());
  assert.equal(record.outcome,'unknown');
  assert.equal(updateRecord(record,{note:'Ask about hours'},new Date()),false);
  assert.equal(record.updatedAt,now.toISOString());
  const snapshot=structuredClone(record);
  assert.throws(()=>updateRecord(record,{note:'partial',deadline:'2025-02-29'}));
  assert.throws(()=>updateRecord(record,{outcome:'rejected'}));
  assert.throws(()=>updateRecord(record,{status:'constructor'}));
  assert.throws(()=>normalizeRecordFields({status:['saved']}));
  assert.deepEqual(record,snapshot);
  assert.equal(updateRecord(record,{status:'closed',outcome:'accepted'}),true);
  assert.equal(record.outcome,'accepted');
});

test('query, stage and outcome filters compose; dates have local 7-day and overdue boundaries',()=>{
  assert.deepEqual(ids({query:'aCmE',stage:'applied'}),['a']);
  assert.deepEqual(ids({query:'  research  '}),['b']);
  assert.deepEqual(ids({outcome:'accepted'}),['d']);
  assert.deepEqual(ids({due:'soon'}),['a','b']);
  assert.deepEqual(ids({due:'overdue'}),['c']);
  assert.deepEqual(ids({due:'followUp'}),['a']);
  const nextWeek = {...records,b:{...records.b,deadline:'2026-11-27'}};
  assert.deepEqual(trackerRows(jobs,nextWeek,{due:'soon'},localDate).map(row=>row.job.id),['a']);
});

test('date ordering keeps missing dates last; activity sorts by actual instant',()=>{
  assert.deepEqual(ids({sort:'deadline'}),['c','a','b','d']);
  assert.deepEqual(ids({sort:'appliedDate'}),['a','b','c','d']);
  const mixed = {
    a: {...base, updatedAt:'2026-10-20T10:00:00-08:00'},
    b: {...base, updatedAt:'2026-10-20T12:00:00+03:00'},
    c: {...base, updatedAt:''},
  };
  assert.deepEqual(trackerRows(jobs,mixed).map(row=>row.job.id),['a','b','c']);
});

test('default rows are readable, direct detail links and editable dates are accessible, text is escaped',()=>{
  setLanguage('en');
  const html=trackerResults(jobs,records,DEFAULT_TRACKER_FILTERS);
  assert.ok(html.includes('open-tracked-job'));
  assert.ok(html.includes('record-details'));
  assert.ok(html.includes('data-action="edit-record"'));
  assert.match(html,/<dl class="tracker-mobile-timing"><dt>Deadline<\/dt><dd><time datetime="2026-11-20">/);
  assert.ok(!html.includes('<select'));
  assert.ok(recordDetails(jobs[0],records.a).includes('href="https://example.org/jobs/1"'));
  const unsafe=recordDetails({...jobs[0],url:'bad-link'}, {...records.a,note:'<img>'});
  assert.ok(unsafe.includes('&lt;img&gt;') && !unsafe.includes('href='));
  const form=recordForm(jobs[0],records.a);
  assert.ok(form.includes('name="appliedDate"') && form.includes('name="followUpDate"'));
  assert.ok(trackerResults(jobs,{},DEFAULT_TRACKER_FILTERS).includes('go-jobs'));
  setLanguage('zh');
  assert.ok(trackerResults(jobs,records,DEFAULT_TRACKER_FILTERS).includes('查看记录'));
  setLanguage('en');
});

test('tracker shortcuts reuse the same deadline and follow-up boundaries as their filters',()=>{
  const html=trackerHighlights(jobs,records,{...DEFAULT_TRACKER_FILTERS,due:'soon'},localDate);
  assert.match(html,/data-due="soon" aria-label="[^"]+: 2" aria-pressed="true"/);
  assert.match(html,/data-due="followUp" aria-label="[^"]+: 1" aria-pressed="false"/);
  assert.match(html,/data-due="overdue" aria-label="[^"]+: 1" aria-pressed="false"/);
  const searched=trackerHighlights(jobs,records,{...DEFAULT_TRACKER_FILTERS,query:'Acme'},localDate);
  assert.ok(!searched.includes('aria-pressed="true"'));
});
