import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// No network, real keys, or player traffic. Run with node --test tests/ai.test.mjs.
const script=name=>new vm.Script(readFileSync(new URL(`../ai/${name}.js`,import.meta.url),'utf8'),{filename:name});
const apple=script('Apple'), manifest=script('TVManifest'), composite=script('TVComposite');
const base='https://vod-ap-aoc.tv.apple.com/itunes-assets/test/';
const cue=(n,s)=>`\n\n${n}\n00:00:01.000 --> 00:00:03.000\n${s}`;
const vtt=n=>'WEBVTT'+Array.from({length:n},(_,i)=>cue(i,'line '+i)).join('');
function run(n,{fit=false,store={},args={},text=vtt(n),throws=false}={}){
 let now=5000,id=0;
 const timers=new Map(),queue=[],calls=[],logs=[],results=[];
 const ctx={Date:class extends Date {static now(){return now}},
  $argument:{AIEnabled:true,AIProvider:'DeepSeek',DeepSeekKey:' "Bearer Bearer demo-key" ',DeepSeekModel:'flash',LogLevel:'ALL',...args},
  $request:{url:(fit?'https://hls-svod.itunes.apple.com/':base)+'x.webvtt?sig=demo-sign&subtype=Translate',headers:{Cookie:'demo-cookie'}},
  $response:{body:text},$persistentStore:{read:k=>store[k],write:(v,k)=>(store[k]=v,true)},
  $httpClient:{post(o,cb){calls.push(o);if(throws)throw Error('demo-key');queue.push({o,cb})}},
  setTimeout:(fn,ms)=>(timers.set(++id,{fn,at:now+ms}),id),clearTimeout:i=>timers.delete(i),
  console:{log:x=>logs.push(x)},$done:r=>results.push(r.body)};
 apple.runInNewContext(ctx);
 function flush(ms){const end=now+ms;for(;;){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;timers.delete(next[0]);now=next[1].at;next[1].fn()}now=end}
 function reply(status=200,content,headers={}){
  const {cb,o}=queue.shift(),rows=JSON.parse(JSON.parse(o.body).messages[1].content);
  const translated=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,'T'+v]));
  const body=JSON.stringify({choices:[{message:{content:content??JSON.stringify(translated)}}]});
  cb(!status,{status,headers},body);cb(null,{status:200},body);
 }
 function finish(){
  assert.equal(results.length,1);assert.equal(timers.size,0);
  assert.doesNotMatch(JSON.stringify([store,logs,ctx.$argument,calls.map(x=>x.body)]),/demo-key|demo-cookie|demo-sign/);
  return results[0];
 }
 return {reply,finish,flush,store,calls,queue,logs,results};
}
test('Fitness: fenced JSON, safe repairs, language, header isolation and full-only cache',()=>{
 const opts={fit:true,store:{},args:{'Languages[1]':'JA'}};
 let t=run(1,opts);const o=t.calls[0],body=JSON.parse(o.body);
 assert.equal(o.headers.Authorization,'Bearer demo-key');assert(!o.headers.Cookie);
 assert.equal(body.response_format.type,'json_object');assert.match(body.messages[0].content,/单行日语/);
 t.reply(200,'```json\n{"0":"A,} <3\n& >",}\n```');assert.match(t.finish(),/A,} &lt;3 &amp; &gt;/);
 t=run(1,opts);assert.equal(t.calls.length,0);assert.match(t.finish(),/A,}/);
 t=run(1,{...opts,args:{'Languages[1]':'FR'}});t.flush(8000);t.reply();assert.equal(t.finish(),undefined);
 t=run(2,opts);t.reply(200,'{"0":"OK"}');assert.match(t.finish(),/OK[\s\S]*line 1$/);
 t=run(2,opts);t.reply(200,'[{"0":"bad"}]');assert.equal(t.finish(),undefined);
 assert.equal(run(1,{args:{DeepSeekKey:'abc\nxyz'}}).calls.length,0);
 assert.equal(run(1,{throws:true}).finish(),undefined);
});
test('429 gates all slots; fatal response cancels pending retry; retry deadline is absolute',()=>{
 let t=run(150);assert.equal(t.calls.length,4);t.reply(429,null,{'Retry-After':'2'});
 t.reply();t.reply();t.reply();t.flush(1999);assert.equal(t.calls.length,4);
 t.flush(1);assert.equal(t.queue.length,1);t.reply(429);assert.equal(t.calls.length,5);
 assert.equal(t.finish().match(/Tline/g).length,72);
 t=run(150);t.reply(503);t.reply(401);t.reply();t.reply();t.flush(25000);assert.equal(t.calls.length,4);t.finish();
 t=run(150);t.reply(429,null,{'retry-after':'60'});while(t.queue.length)t.reply();assert.equal(t.calls.length,4);t.finish();
 t=run(150);t.flush(24000);while(t.queue.length)t.reply();assert.equal(t.finish(),undefined);
});
test('TV: last batch retries once; a partial batch is displayed but never persisted',()=>{
 let t=run(571);const store=t.store;
 assert.equal(run(571,{store}).calls.length,0);
 t.reply(200,'{"0":"partial"}');while(t.queue.length>1)t.reply();t.reply(503);
 assert.equal(t.results.length,0);t.flush(800);t.reply();assert.match(t.finish(),/partial/);assert.equal(t.calls.length,25);
 t=run(571,{store});assert.equal(t.calls.length,1);t.reply();assert.equal(t.finish().match(/Tline/g).length,571);
 t=run(571,{store});assert.equal(t.calls.length,0);t.finish();
 assert.equal(run(1201).calls.length,0);
});
for(const loon of [true,false])test(`${loon?'Loon':'Egern'}: official pairing, bounded index, expiry and header allowlist`,async()=>{
 const en=base+'test_en_subtitles_V2',zh=base+'test_zh_subtitles_V2',idx='DSAI04.off.idx';
 const now=Date.now(),old=Object.fromEntries(Array.from({length:240},(_,i)=>['EN:ZH:/itunes-assets/'+i+'.webvtt',{at:now-i,url:zh+'.webvtt?sig=old'}]));
 const store={[idx]:JSON.stringify(old)},gets=[],logs=[];
 const playlist=u=>'#EXTM3U\n#EXT-X-TARGETDURATION:600\n#EXTINF:600,\n'+u+'-1.webvtt?sig=demo-sign\n#EXT-X-ENDLIST\n';
 const exec=(script,url,body,lang='ZH')=>new Promise(resolve=>{
  const args={Types:'Official,Translate','Languages[0]':'EN','Languages[1]':lang,LogLevel:'ALL',Storage:'Argument'};
  const ctx={...loon?{$loon:'iPad',$script:{startTime:Date.now()}}:{Egern:{}},URL,TextEncoder,TextDecoder,Headers,Request,Response,
   $persistentStore:{read:k=>store[k],write:(v,k)=>(store[k]=v,true)},console:{log:(...a)=>logs.push(a.join(' '))},
   $request:{url,headers:{'User-Agent':'player',Authorization:'demo-key',Cookie:'demo-cookie','X-Test':'private'}},
   $response:{headers:{'Content-Type':script===manifest?'application/vnd.apple.mpegurl':'text/vtt'},body},
   $argument:loon?args:Object.entries(args).map(([k,v])=>`${k}="${v}"`).join('&'),setTimeout,clearTimeout,
   $done:r=>resolve(r.body),$httpClient:{get(o,cb){gets.push(o);cb(null,{status:200,headers:{}},o.url.endsWith('m3u8')?playlist(zh):'WEBVTT'+cue(1,'译文')+'\n')}}};
  script.runInNewContext(ctx);
 });
 const m=await exec(manifest,'https://play-edge.itunes.apple.com/WebObjects/MZPlayLocal.woa/hls/subscription/playlist.m3u8?sig=demo-sign',
  '#EXTM3U\n'+[en,zh].map((u,i)=>`#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="${i?'中文':'English'}",LANGUAGE="${i?'cmn-Hans':'en'}",URI="${u}.m3u8"\n`).join('')+'#EXT-X-STREAM-INF:BANDWIDTH=1000,SUBTITLES="subs"\nx.m3u8\n');
 assert.match(m,/dualsubs-official/);assert.match(m,/dualsubs-translate/);
 assert.match(await exec(manifest,en+'.m3u8?subtype=Official',playlist(en)),/subtype=Official/);
 const pairs=JSON.parse(store[idx]),key='EN:ZH:'+new URL(en).pathname+'-1.webvtt';
 assert.equal(Object.keys(pairs).length,240);assert.equal(pairs[key]?.url,zh+'-1.webvtt?sig=demo-sign');
 const url=en+'-1.webvtt?sig=demo-sign&subtype=Official',body='WEBVTT'+cue(1,'Hello\nthere')+'\n';
 assert.match(await exec(composite,url,body),/译文/);assert.equal(gets.length,2);
 for(const o of gets)assert.deepEqual(Object.keys(o.headers),['User-Agent']);
 await exec(composite,url,body,'FR');
 for(const patch of [{at:now-7200001},{at:now+300000},{at:now,url:'https://other.example/x.webvtt'}]){
  Object.assign(pairs[key],patch);store[idx]=JSON.stringify(pairs);await exec(composite,url,body);
 }
 assert.equal(gets.length,2);assert.doesNotMatch(logs.join(' '),/demo-sign|demo-cookie|demo-key/);
 assert.match(logs.join(' '),/merged=1/);
});
