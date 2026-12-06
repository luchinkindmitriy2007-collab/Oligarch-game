// Run once per audit. Not a flaky random gate in npm test, and never rerun until a desired score.
import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
import {fresh,resolveEvent,restore} from '../public/engine.js';
const now=Date.now(),byEvent=Array.from({length:4},()=>({win:0,loss:0}));let win=0,loss=0;
for(let i=0;i<1000;i++){const s=fresh(now);s.money=1000;s.earned=1000;s.event={index:i%4,stake:1000};const r=resolveEvent(s,true,now);assert.ok(['win','loss'].includes(r.result));byEvent[i%4][r.result]++;if(r.result==='win')win++;else loss++;assert.equal(s.money,r.result==='win'?2000:700);assert.equal(s.earned,r.result==='win'?2000:1000);assert.equal(s.daily.events,1);const loaded=restore(JSON.parse(JSON.stringify(s)),now);assert.equal(loaded.money,s.money);assert.equal(loaded.daily.events,1);assert.equal(loaded.event,null);}
const report={trials:1000,win,loss,successPercent:win/10,byEvent,withinBroadDiagnosticBand:win>=450&&win<=550,note:'Single Math.random run through resolveEvent. Distribution is diagnostic, not proof of statistical independence. No retry or balancing.'};
console.log(JSON.stringify(report,null,2));await writeFile(new URL('../risk-audit.json',import.meta.url),JSON.stringify(report,null,2));
