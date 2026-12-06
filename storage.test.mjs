import {test} from 'node:test';import assert from 'node:assert/strict';
import {LocalProgressStore} from '../public/storage.js';import {fresh} from '../public/engine.js';
test('save/load, backup recovery, restricted storage',async()=>{
 const values=new Map();globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const store=new LocalProgressStore(),s=fresh();s.money=123;await store.save(s);assert.equal((await store.load()).state.money,123);
 s.money=456;await store.save(s);values.set('dorm-oligarch-v1','broken');assert.equal((await store.load()).state.money,123);
 globalThis.localStorage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 assert.ok((await store.load()).warning);await assert.rejects(()=>store.save(s));
});
