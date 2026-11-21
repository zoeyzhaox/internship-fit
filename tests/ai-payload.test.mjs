import test from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {setTimeout as delay} from 'node:timers/promises';
import {createApp} from '../server.mjs';
import {AI_REQUEST_BYTE_LIMIT, aiRequestBytes, buildAIRequest, createAIPreview, validateAIInput} from '../public/ai-review.mjs';

const example = {id:'e',title:'调研',description:'核'.repeat(5000)};
const job = {title:'研究实习',description:'岗'.repeat(29000)};

test('client preflight checks escaped UTF-8 bytes and identifies field limits before sending', () => {
  const payload = buildAIRequest(createAIPreview(job,[example],''));
  assert.ok(aiRequestBytes(payload) > 100000);
  assert.deepEqual(validateAIInput(payload),payload);
  assert.throws(() => buildAIRequest(createAIPreview({...job,title:'a'.repeat(301)},[example],'')), /300/);
  assert.throws(() => buildAIRequest(createAIPreview(job,[{...example,description:'核'.repeat(6001)}],'')), /6,000/);
  const escaped = Array.from({length:10}, (_,i) => ({...example,id:String(i),description:'\u0001'.repeat(5900)}));
  assert.throws(() => buildAIRequest(createAIPreview(job,escaped,'')),{code:'AI_REQUEST_TOO_LARGE'});
});

test('HTTP body accepts Chinese text split mid-character and over the old ceiling, rejects oversize before model access', async t => {
  const expected = buildAIRequest(createAIPreview(job,[example],''));
  let calls = 0;
  const server = createApp({env:{AI_API_KEY:'fixture', AI_MODEL:'fixture', AI_BASE_URL:'https://fixture.invalid'}, fetcher:async (_url, options) => {
    calls++;
    assert.deepEqual(JSON.parse(JSON.parse(options.body).messages[1].content),expected);
    const content=JSON.stringify({suggestions:[{experienceId:expected.experiences[0].id,description:example.description,citations:[1],reason:'匹配原句'}]});
    return {ok:true,json:async()=>({choices:[{message:{content}}]})};
  }});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const endpoint='http://127.0.0.1:'+server.address().port+'/api/ai';
  const bytes=Buffer.from(JSON.stringify(expected));
  const split=bytes.indexOf(Buffer.from('岗'))+1;
  const status=await new Promise((resolve,reject)=>{
    const req=request(endpoint,{method:'POST',headers:{'Content-Type':'application/json'}},res=>{
      res.resume();res.on('end',()=>resolve(res.statusCode));
    });
    req.on('error',reject);
    req.write(bytes.subarray(0,split));
    delay(15).then(()=>req.end(bytes.subarray(split)));
  });
  assert.equal(status,200);assert.equal(calls,1);
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:'a'.repeat(AI_REQUEST_BYTE_LIMIT+1)});
  assert.equal(res.status,413);
  assert.match((await res.json()).error,/320 KiB/);
  assert.equal(calls,1);
});
