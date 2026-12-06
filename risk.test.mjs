import {test} from 'node:test';import assert from 'node:assert/strict';
import {fresh,restore,resolveEvent,rollRisk,claimQuest} from '../public/engine.js';
import {LocalProgressStore} from '../public/storage.js';
const now=Date.now();
test('50/50 exact boundary, fresh RNG draw, no forced alternation',()=>{let calls=0;const sequence=[0,.499999,.5,.999999,0,0,0,0];assert.deepEqual(sequence.map(()=>rollRisk(()=>sequence[calls++])),[true,true,false,false,true,true,true,true]);assert.equal(calls,8);});
test('all four event types apply both outcomes and save exactly once',async()=>{
 const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};const store=new LocalProgressStore();
 for(let index=0;index<4;index++)for(const win of [true,false]){const s=fresh(now);s.money=1200;s.earned=1200;s.event={index,stake:1000};let calls=0;
 const r=resolveEvent(s,true,now,()=>{calls++;return win?.2:.8;});assert.equal(calls,2,'one outcome draw + one next-event delay draw');assert.equal(r.result,win?'win':'loss');assert.equal(s.money,win?2200:900);assert.equal(s.earned,win?2200:1200);assert.equal(s.daily.events,1);assert.equal(s.event,null);
 assert.equal(resolveEvent(s,true,now),null);assert.equal(s.daily.events,1);
 await store.save(s);const loaded=(await store.load()).state;assert.equal(loaded.money,s.money);assert.equal(loaded.earned,s.earned);assert.equal(loaded.event,null);assert.equal(loaded.daily.events,1);assert.deepEqual(claimQuest(loaded,2,now),{boost:60});assert.equal(claimQuest(loaded,2,now),null);
 }
});
test('safe choice skips outcome draw; insurance loss consumes policy only',()=>{const s=fresh(now);s.money=1000;s.earned=1000;s.insured=true;s.event={index:0,stake:1000};let calls=0;resolveEvent(s,false,now,()=>{calls++;return .9;});assert.equal(calls,1,'delay only');assert.equal(s.money,1000);assert.ok(s.insured);s.event={index:3,stake:1000};assert.equal(resolveEvent(s,true,now,()=>.5).result,'insured');assert.equal(s.money,1000);assert.equal(s.earned,1000);assert.equal(s.insured,false);assert.equal(s.daily.events,2);});
test('pending event survives both legacy save versions without a cached outcome',()=>{for(const version of [1,2]){const raw={...fresh(now),version,money:1000,earned:1000,event:{index:2,stake:1000}};for(const win of [true,false]){const s=restore(JSON.parse(JSON.stringify(raw)),now);assert.deepEqual(s.event,{index:2,stake:1000});assert.equal(resolveEvent(s,true,now,()=>win?.1:.9).result,win?'win':'loss');}}});
