import {dailyFresh,ensureDay,track,availableDay,nextStreak,QUESTS} from './progression.js';
export const ASSETS=[
 ['Чайник с характером','Кипяток по подписке. Соседи уже в очереди.',60,1,'01'],
 ['Лапшичная у кровати','Ресторан, где до кухни один поворот.',240,4,'02'],
 ['Принтер для рефератов','Печатает деньги. Почти буквально.',1000,15,'03'],
 ['Курьерский самокат','Доставляет всё, кроме сессии.',4200,55,'04'],
 ['Гаражный стартап','Идей на миллиард. Гараж пока в аренде.',18000,200,'05'],
 ['Кофейня для инвесторов','Пенка, питч и чек на салфетке.',75000,750,'06'],
 ['Завод по производству понтов','Наконец-то импортозамещение.',320000,2800,'07'],
 ['Остров без будильников','Местное время: после обеда.',1400000,10500,'08'],
 ['Орбитальный бизнес-центр','Аренда выше рынка. На 400 километров.',6000000,40000,'09'],
 ['Министерство хорошей погоды','Облака теперь тоже по подписке.',26000000,155000,'10']
].map(([name,description,cost,rate,number])=>({name,description,cost,rate,number}));
export const STATUSES=[
 {at:0,name:'Легенда общаги',description:'В кармане мелочь. В голове — империя.',icon:'key',action:'Подработать'},
 {at:1000,name:'Король подработок',description:'Соседи уже просят занять до пятницы.',icon:'case',action:'Закрыть заказ'},
 {at:18000,name:'Гаражный визионер',description:'Теперь «я занят» звучит убедительно.',icon:'bulb',action:'Продать идею'},
 {at:320000,name:'Местный магнат',description:'Кофе покупает тебе кофейню.',icon:'tower',action:'Заключить сделку'},
 {at:6000000,name:'Олигарх на орбите',description:'Твои амбиции видно из космоса.',icon:'planet',action:'Расширить империю'},
 {at:80000000,name:'Владелец понедельника',description:'Ты отменил его. Все благодарны.',icon:'crown',action:'Изменить правила'}
];
export const EVENTS=[['Сосед запускает криптолапшу','Обещает удвоить вклад. Белая бумага написана на упаковке.'],['Аукцион невидимых гаражей','Гараж не видно, зато перспективы огромные.'],['Дядя с «надёжной схемой»','Говорит, что знает человека, который знает человека.'],['Стартап «Воздух Премиум»','Обычный воздух, но с красивой презентацией.']];
const MAX=1e15;
const number=(v,fallback=0,max=MAX)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(0,v)):fallback;
export function fresh(now=Date.now(),rng=Math.random){return {version:2,daily:dailyFresh(now),sound:false,shiftUntil:0,combo:0,lastClickAt:0,money:0,earned:0,energy:100,assets:ASSETS.map(()=>0),boostUntil:0,insured:false,elite:false,skinActive:false,lastAt:now,nextEventAt:now+delay(rng),event:null};}
function delay(rng){return 45000+Math.floor(rng()*15001);}
export function restore(raw,now=Date.now()){
 if(!raw||![1,2].includes(raw.version))throw new Error('Unsupported save');
 const s=fresh(now);s.money=number(raw.money);s.earned=Math.max(s.money,number(raw.earned));s.energy=number(raw.energy,100,100);
 s.assets=ASSETS.map((_,i)=>Math.floor(number(raw.assets?.[i],0,50)));
 s.lastAt=number(raw.lastAt,now,now);s.boostUntil=number(raw.boostUntil,0,now+900000);
 s.insured=raw.insured===true;s.elite=raw.elite===true;s.skinActive=s.elite&&raw.skinActive===true;
 s.nextEventAt=number(raw.nextEventAt,now+50000,now+60000);
 if(raw.event&&Number.isInteger(raw.event.index)&&EVENTS[raw.event.index])s.event={index:raw.event.index,stake:number(raw.event.stake)};
 s.sound=raw.sound===true;s.shiftUntil=number(raw.shiftUntil,0,now+20000);
 // Combo itself deliberately resets on reload; active shift persists.
 const d=raw.daily;if(d&&Number.isInteger(d.day)&&d.day>=0){s.daily={day:d.day,clicks:Math.floor(number(d.clicks,0,1000000)),buys:Math.floor(number(d.buys,0,1000000)),events:Math.floor(number(d.events,0,1000000)),claimed:QUESTS.map((_,i)=>d.claimed?.[i]===true),lastClaim:Number.isInteger(d.lastClaim)&&d.lastClaim>=-1?d.lastClaim:-1,streak:Math.floor(number(d.streak,0,7))};}
 ensureDay(s,now);return s;
}
export function statusIndex(s){return STATUSES.reduce((n,x,i)=>s.earned>=x.at?i:n,0);}
export function baseRate(s){return ASSETS.reduce((n,x,i)=>n+x.rate*s.assets[i],0);}
export function rate(s,now=Date.now()){return baseRate(s)*(s.boostUntil>now?2:1)*(s.shiftUntil>now?2:1);}
export function clickValue(s){return Math.max(5,Math.floor(baseRate(s)*0.35)+5*(statusIndex(s)+1));}
export function price(s,i){return Math.ceil(ASSETS[i].cost*1.35**s.assets[i]);}
export function credit(s,n){s.money=Math.min(MAX,s.money+n);s.earned=Math.min(MAX,s.earned+n);}
export function advance(s,now=Date.now()){
 const end=Math.max(now,s.lastAt),start=Math.max(s.lastAt,end-4*3600000);
 const seconds=(end-start)/1000;
 const boosted=Math.max(0,Math.min(end,s.boostUntil)-start)/1000;
 const shifted=Math.max(0,Math.min(end,s.shiftUntil||0)-start)/1000;
 const overlap=Math.max(0,Math.min(end,s.shiftUntil||0,s.boostUntil)-start)/1000;
 const amount=baseRate(s)*(seconds+boosted+shifted+overlap);
 credit(s,amount);s.energy=Math.min(100,s.energy+seconds*2);s.lastAt=end;return amount;
}
export function work(s){if(s.energy<5)return 0;s.energy-=5;const n=clickValue(s);credit(s,n);return n;}
export function buy(s,i,now=Date.now()){if(!ASSETS[i]||s.assets[i]>=50)return false;const cost=price(s,i);if(s.money<cost)return false;s.money-=cost;s.assets[i]++;track(s,'buys',now);return true;}
export function maybeEvent(s,now=Date.now(),rng=Math.random){if(!s.event&&now>=s.nextEventAt)s.event={index:Math.min(EVENTS.length-1,Math.floor(rng()*EVENTS.length)),stake:Math.floor(s.money)};return s.event;}
// One fresh draw per risky decision. Never stored, cached or compensated after streaks.
export function rollRisk(rng=Math.random){return rng()<0.5;}
export function resolveEvent(s,risk,now=Date.now(),rng=Math.random){
 if(!s.event)return null;
 const stake=Math.min(s.money,s.event.stake);let result='safe',amount=0;
 if(risk){if(rollRisk(rng)){amount=stake;credit(s,amount);result='win';}else if(s.insured){s.insured=false;result='insured';}else{amount=Math.floor(stake*0.3);s.money-=amount;result='loss';}}
 track(s,'events',now);s.event=null;s.nextEventAt=now+delay(rng);return {result,amount};
}
export function purchaseTest(s,id,now=Date.now()){
 if(id==='boost'){if(s.boostUntil>now)return false;s.boostUntil=now+600000;return true;}
 if(id==='insurance'){if(s.insured)return false;s.insured=true;return true;}
 if(id==='skin'){if(s.elite)return false;s.elite=true;s.skinActive=true;return true;}return false;
}

export function punch(s,now=Date.now(),rng=Math.random){
 if(s.energy<5)return {amount:0,critical:false,started:false};
 if(now-s.lastClickAt>900||now<s.lastClickAt)s.combo=0;
 let started=false;
 if(s.shiftUntil<=now){s.combo++;if(s.combo>=10){s.shiftUntil=now+20000;s.combo=0;started=true;}}
 s.lastClickAt=now;s.energy-=5;
 const critical=rng()<.04,amount=clickValue(s)*(critical?5:1)*(s.shiftUntil>now?2:1);
 credit(s,amount);track(s,'clicks',now);return {amount,critical,started};
}
export function comboProgress(s,now=Date.now()){return now-s.lastClickAt>900?0:s.combo;}
export function rewardMoney(s,multiplier=1){return Math.max(75,Math.floor(baseRate(s)*60))*multiplier;}
export function claimDaily(s,now=Date.now()){
 if(!availableDay(s,now))return null;
 const streak=nextStreak(s,now),amount=rewardMoney(s,streak);credit(s,amount);
 Object.assign(s.daily,{streak,lastClaim:Math.floor(now/86400000)});
 if(streak===7)s.boostUntil=Math.max(now,s.boostUntil)+120000;
 return {amount,streak};
}
export function claimQuest(s,i,now=Date.now()){
 const d=ensureDay(s,now),q=QUESTS[i];if(!q||d.claimed[i]||d[q.key]<q.target)return null;
 d.claimed[i]=true;
 if(i===2){s.boostUntil=Math.max(now,s.boostUntil)+60000;return {boost:60};}
 const amount=rewardMoney(s,i+1);credit(s,amount);return {amount};
}
