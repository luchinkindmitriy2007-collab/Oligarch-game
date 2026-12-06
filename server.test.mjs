import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';
test('server serves game, rejects API writes and missing files',async()=>{
 const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,PORT:'3199'}});
 try{await Promise.race([once(child.stdout,'data'),once(child,'error').then(([e])=>{throw e;}),new Promise((_,reject)=>setTimeout(()=>reject(Error('Startup timeout')),5000).unref())]);
 for(const file of ['/','/app.js','/style.css','/engine.js','/storage.js']){const r=await fetch('http://127.0.0.1:3199'+file);assert.equal(r.status,200,file);assert.ok((await r.text()).length>100);}
 assert.equal((await fetch('http://127.0.0.1:3199/api/progress')).status,501);
 assert.equal((await fetch('http://127.0.0.1:3199/missing')).status,404);
 assert.equal((await fetch('http://127.0.0.1:3199/',{method:'POST'})).status,405);
 }finally{child.kill();}
});
