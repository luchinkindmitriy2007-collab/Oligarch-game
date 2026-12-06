import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';
test('hosting HOST/PORT, health endpoint, private file isolation',async()=>{
 const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,HOST:'0.0.0.0',PORT:'3299'}});
 try{await Promise.race([once(child.stdout,'data'),once(child,'error').then(([e])=>{throw e;}),new Promise((_,reject)=>setTimeout(()=>reject(Error('startup timeout')),5000).unref())]);
 const health=await fetch('http://127.0.0.1:3299/healthz');assert.equal(health.status,200);assert.deepEqual(await health.json(),{ok:true,mode:'prototype',payments:false});
 for(const path of ['/server.mjs','/.env','/.env.example','/architecture/schema.sql','/package.json'])assert.equal((await fetch('http://127.0.0.1:3299'+path)).status,404);
 assert.equal((await fetch('http://127.0.0.1:3299/api/shop/invoice',{method:'POST'})).status,501);
 }finally{child.kill('SIGTERM');}
});
