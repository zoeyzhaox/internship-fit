import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAIInput, validateSuggestions, createAIPreview, buildAIRequest, redactPersonalText,
  normalizeAIHistory, activeAIEdits, applyAIWording, withAcceptedAI, withUndoneAI
} from '../public/ai-review.mjs';
import {previewFields, reviewFields} from '../public/ai-panel.mjs';

const experience = {id: 'private-internal-id', title: 'Study group', description: 'Hosted 2 sessions for 5 participants.\nOrganized source notes.'};
const job = {title: 'Research Intern', description: 'SQL preferred.'};
const suggestion = (description, citations) => ({suggestions:[{experienceId:experience.id, description, reason:'Research experience', citations}]});

test('citations identify full, distinct source lines and are computed on the server', () => {
  const accepted = validateSuggestions(suggestion('Organized the source notes.', [2]), [experience])[0];
  assert.deepEqual(accepted.evidence, [{sourceLine:2,quote:'Organized source notes.',proposed:'Organized the source notes.'}]);
  assert.throws(() => validateSuggestions(suggestion('Reorganized notes.', []), [experience]));
  assert.throws(() => validateSuggestions(suggestion('Reorganized notes.', [3]), [experience]));
  assert.throws(() => validateSuggestions(suggestion('Reorganized notes.', undefined), [experience]));
  assert.throws(() => validateSuggestions(suggestion('Organized source notes.\nOrganized source notes.', [2,2]), [experience]));
  assert.equal(validateSuggestions(suggestion(experience.description, undefined),[experience])[0].evidence.length,2);
});

test('rejects numeric relation swaps, newly invented tools and leadership against their cited line', () => {
  for (const [wording, number] of [
    ['Hosted 5 sessions for 2 participants.',1],
    ['Hosted sessions for participants.',1],
    ['Organized 5 source notes.',2],
    ['Organized source notes in SQL.',2],
    ['Led the research team.',2]
  ]) assert.throws(() => validateSuggestions(suggestion(wording,[number]),[experience]));
  const zh = {...experience, description:'接待了五名学生，举办了两场活动。'};
  assert.throws(() => validateSuggestions(suggestion('接待了两名学生，举办了五场活动。',[1]),[zh]));
});

test('exact outgoing payload uses aliases, edited values and only selected bullets', () => {
  const exp = {...experience, title:'Notes',description:'Alex Example wrote to student@example.edu\nPrivate notes'};
  const preview = createAIPreview({...job, contact:'private'}, [exp], 'Concise');
  preview.experiences[0].bullets[0].outgoing = redactPersonalText(preview.experiences[0].bullets[0].outgoing,{name:'Alex Example'});
  preview.experiences[0].bullets[1].outgoing='';
  const request = buildAIRequest(preview);
  assert.deepEqual(request.experiences,[{id:'experience-1',title:'Notes',description:'[redacted] wrote to [redacted]'}]);
  assert.deepEqual(validateAIInput(request),request);
  assert.doesNotMatch(JSON.stringify(request), /student@example|Alex Example|private|Private notes/);
  assert.match(exp.description,/student@example/);
  assert.throws(() => validateAIInput({...request,prompt:'a'.repeat(4001)}));
  const unsafe = createAIPreview({...job,title:'<x>'},[exp],'');
  assert.match(previewFields(unsafe), /&lt;x&gt;/);
  assert.doesNotMatch(reviewFields([{source:'<x>',wording:'<y>',quote:'<x>',title:'A',reason:'<z>'}]), /<[xyz]>/);
});

test('job wording is per original line and undo survives a workspace JSON round trip', () => {
  const material = {experiences:[experience]};
  const original = JSON.stringify(material);
  const first = withAcceptedAI({},[{experienceId:experience.id,source:'Organized source notes.',wording:'First phrasing.'}]);
  const second = withAcceptedAI(first,[{experienceId:experience.id,source:'Organized source notes.',wording:'Second phrasing.'}]);
  const stored = {aiEdits:normalizeAIHistory(JSON.parse(JSON.stringify(second.aiEdits)))};
  assert.match(applyAIWording(stored,material).experiences[0].description,/Second phrasing/);
  assert.match(applyAIWording(withUndoneAI(stored),material).experiences[0].description,/First phrasing/);
  const undone=withUndoneAI(withUndoneAI(stored));
  assert.equal(activeAIEdits(undone).length,0);
  assert.equal(undone.aiEdits.length,4);
  assert.deepEqual(applyAIWording(undone,material),material);
  assert.deepEqual(applyAIWording({},material),material);
  const changed={experiences:[{...experience,description:'New original work.'}]};
  assert.deepEqual(applyAIWording(second,changed),changed);
  assert.equal(JSON.stringify(material),original);
  assert.throws(() => normalizeAIHistory([{action:'undo',target:'unknown',at:new Date().toISOString()}]));
});
