import test from 'node:test';
import assert from 'node:assert/strict';
import {readRoute, routeHash, themeColors} from '../public/navigation.mjs';

test('bookmarks round-trip literal punctuation and Unicode job IDs', () => {
  const id = '学生/暑期? #1';
  for (const view of ['jobs', 'resume']) assert.deepEqual(readRoute(routeHash(view,id)), {view,id});
  for (const hash of ['', '#oops', '#jobs/a/b', '#jobs/%ZZ']) assert.deepEqual(readRoute(hash), {view:'jobs',id:null});
});

test('custom themes keep text legible on bright and dark backgrounds', () => {
  assert.deepEqual(themeColors('#ffffff'), {onAccent:'#000',ink:'#19233a'});
  assert.deepEqual(themeColors('#000000'), {onAccent:'#fff',ink:'#000000'});
  assert.equal(themeColors('#ffff00').onAccent, '#000');
  assert.equal(themeColors('#2b54ed').onAccent, '#fff');
});
