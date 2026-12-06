import {reactToWork,celebratePurchase,burstAt,animateOnce} from './effects.js';
import {QUESTS,ensureDay,availableDay,nextStreak,leaderboard} from './progression.js';
import {GameAudio} from './audio.js';
import {initRoom,renderRoom,INTERIOR} from './room.js';
import {ASSETS,STATUSES,EVENTS,restore,statusIndex,baseRate,rate,clickValue,price,advance,work,buy,maybeEvent,resolveEvent,purchaseTest,punch,comboProgress,claimDaily,claimQuest,rewardMoney} from './engine.js';
import {LocalProgressStore} from './storage.js';
const $=id=>document.getElementById(id),store=new LocalProgressStore();
// Acquire before loading or writing a save, so a second tab cannot overwrite it.
if(navigator.locks){
 const acquired=await new Promise(resolve=>{navigator.locks.request('oligarch-active',{ifAvailable:true},async lock=>{resolve(!!lock);if(lock)await new Promise(()=>{});}).catch(()=>resolve(true));});
 if(!acquired){location.replace('locked.html');await new Promise(()=>{});}
}
let {state:s,warning}=await store.load(),saveFailed=false,toastTimer;
const audio=new GameAudio();audio.enabled=s.sound;initRoom();
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand();tg?.setHeaderColor('#141d2b');tg?.setBackgroundColor('#141d2b');}catch{ /* Browser mode remains fully usable. */ }
const format=n=>Math.floor(n).toLocaleString('ru-RU');
const short=n=>n>=1e12?(n/1e12).toLocaleString('ru-RU',{maximumFractionDigits:1})+' трлн':n>=1e9?(n/1e9).toLocaleString('ru-RU',{maximumFractionDigits:1})+' млрд':n>=1e6?(n/1e6).toLocaleString('ru-RU',{maximumFractionDigits:1})+' млн':n>=10000?(n/1000).toLocaleString('ru-RU',{maximumFractionDigits:1})+' тыс.':format(n);
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
async function save(){try{await store.save(s);saveFailed=false;}catch{if(!saveFailed)toast('Не удалось сохранить. Скачайте копию в настройках.');saveFailed=true;}$('save-state').textContent=saveFailed?'Не сохранено · скачайте копию':'Сохранено на устройстве';}
const icons={key:'M14 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 12l9 9m-4-4 3-3M7 7h.01',case:'M3 7h18v14H3zM8 7V3h8v4M3 12h18M10 12v3h4v-3',bulb:'M8 16c0-3-4-3-4-8a8 8 0 0 1 16 0c0 5-4 5-4 8M8 19h8M9 22h6',tower:'M5 22V4l14-3v21M2 22h20M9 7h2m3 0h2M9 11h2m3 0h2M9 15h2m3 0h2M10 22v-4h4v4',planet:'M17 4a9 9 0 1 0 4 13M3 16C-3 22 8 23 17 14S26 0 18 4M15 3h.01',crown:'M3 18 1 6l6 5 5-8 5 8 6-5-2 12ZM4 22h16'};
$('asset-list').innerHTML=ASSETS.map((a,i)=>`<article class="asset" id="asset-${i}"><span class="asset-number" aria-hidden="true"><svg class="asset-art" viewBox="0 0 80 65"><use href="#asset-art-${i}"/></svg></span><div><h3>${a.name}</h3><p>${a.description}<br>В комнате: ${INTERIOR[i]}</p><p class="yield">+${short(a.rate)} ₽ / сек <span id="owned-${i}">×0</span></p></div><button class="buy" data-buy="${i}" aria-label="Купить: ${a.name}"></button></article>`).join('');
// Each thumbnail uses the same earned object as the room.
const svgNS='http://www.w3.org/2000/svg',artDefs=document.createElementNS(svgNS,'defs');
ASSETS.forEach((_,i)=>{const symbol=document.createElementNS(svgNS,'symbol');symbol.id='asset-art-'+i;const boxes=['336 72 50 78','132 62 92 38','75 98 51 49','409 126 63 78','256 106 72 45','136 101 42 42','130 21 140 40','238 148 62 60','27 145 55 57','61 -4 78 55'];symbol.setAttribute('viewBox',boxes[i]);const obj=document.querySelector('[data-interior="'+i+'"]').cloneNode(true);obj.removeAttribute('data-interior');obj.removeAttribute('style');obj.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));symbol.append(obj);artDefs.append(symbol);});$('room').append(artDefs);
function render(){const now=Date.now(),level=statusIndex(s),st=STATUSES[level],next=STATUSES[level+1];
 $('money').textContent=short(s.money);$('money').title=format(s.money)+' ₽';$('income').textContent=short(rate(s,now));$('click-value').textContent=short(clickValue(s)*(s.shiftUntil>now?2:1));$('work-label').textContent=s.energy<5?'Перевести дух':st.action;$('work').disabled=s.energy<5;
 $('energy').textContent=Math.floor(s.energy);$('energy-bar').style.width=s.energy+'%';$('status-name').textContent=st.name;$('status-desc').textContent=st.description;
 if($('status-icon').dataset.level!==String(level)){$('status-icon').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[st.icon]}"/></svg>`;$('status-icon').dataset.level=level;}
 $('chapter').textContent=`Глава ${level+1} / ${STATUSES.length}`;$('next-name').textContent=next?'Следующий статус: '+next.name:'Вершина достигнута';$('next-value').textContent=next?short(s.earned)+' / '+short(next.at):'Империя работает';$('status-progress').style.width=next?Math.min(100,(s.earned-st.at)/(next.at-st.at)*100)+'%':'100%';
 renderRoom(s);renderExtras(now);
 $('boost-badge').textContent=s.boostUntil>now?'×2 · '+Math.ceil((s.boostUntil-now)/1000)+' сек':'';
 ASSETS.forEach((a,i)=>{const el=$('asset-'+i),btn=el.querySelector('button');$('owned-'+i).textContent='×'+s.assets[i];el.classList.toggle('owned',s.assets[i]>0);el.classList.toggle('affordable',s.money>=price(s,i)&&s.assets[i]<50);btn.textContent=s.assets[i]>=50?'Максимум':short(price(s,i))+' ₽';btn.title='Купить за '+format(price(s,i))+' ₽';btn.disabled=s.assets[i]>=50||s.money<price(s,i);});
 for(const btn of document.querySelectorAll('[data-product]')){const id=btn.dataset.product,active=id==='boost'?s.boostUntil>now:id==='insurance'?s.insured:s.elite;btn.disabled=active;btn.textContent=active?(id==='boost'?'Ускорение активно':id==='insurance'?'Страховка активна':'Скин получен'):'Попробовать бесплатно';}
 document.body.classList.toggle('elite',s.skinActive);$('skin-toggle').hidden=!s.elite;$('skin-toggle').textContent=s.skinActive?'Снять элитный скин':'Надеть элитный скин';
 $('event-countdown').textContent=s.event?'Авантюра ждёт твоего решения':'Следующая авантюра через '+Math.max(0,Math.ceil((s.nextEventAt-now)/1000))+' сек';
}
function showEvent(){
 if(!s.event||$('settings-dialog').open||$('event-dialog').open)return;
 const e=EVENTS[s.event.index],stake=Math.min(s.money,s.event.stake);
 $('event-title').textContent=e[0];$('event-description').textContent=e[1];
 $('event-win').textContent='+'+format(stake)+' ₽';$('event-loss').textContent=s.insured?'0 ₽':'−'+format(Math.floor(stake*.3))+' ₽';
 $('event-stake').textContent='Ставка: '+format(stake)+' ₽';
 $('event-insurance').textContent=s.insured?'Страховка активна: при неудаче потерь не будет. Полис будет потрачен.':'Можно отказаться без потерь. Оба выбора засчитываются в задание.';
 $('event-choice').hidden=false;$('event-result').hidden=true;$('risk').disabled=false;$('safe').disabled=false;
 $('event-dialog').showModal();audio.play('event');
}
function settle(){advance(s);render();}
$('work').onclick=e=>{settle();const r=punch(s);if(r.amount){audio.unlock().then(()=>audio.play(r.critical?'crit':'click'));floatIncome(e,r);reactToWork(r.critical);if(r.started)toast('Ударная смена: клики и пассивный доход ×2 на 20 секунд');try{tg?.HapticFeedback?.impactOccurred(r.critical?'medium':'light');}catch{}render();save();}};
$('asset-list').onclick=e=>{const b=e.target.closest('[data-buy]');if(!b)return;settle();if(buy(s,Number(b.dataset.buy))){audio.play('buy');render();celebratePurchase(Number(b.dataset.buy));save();toast('Актив куплен. В комнате: '+INTERIOR[Number(b.dataset.buy)]+'.');}};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>{const selected=x===b;x.classList.toggle('selected',selected);x.setAttribute('aria-pressed',selected);});for(const name of ['assets','shop','daily','rank'])$(name+'-panel').hidden=b.dataset.tab!==name;render();};
for(const b of document.querySelectorAll('[data-product]'))b.onclick=()=>{settle();if(purchaseTest(s,b.dataset.product)){render();save();toast('Тестовая покупка. Stars не списаны.');}};
$('skin-toggle').onclick=()=>{s.skinActive=!s.skinActive;render();save();};
function choose(risk){
 // Disable immediately; resolveEvent also rejects a second call after consuming the event.
 if(!s.event)return;
 $('risk').disabled=true;$('safe').disabled=true;settle();
 const r=resolveEvent(s,risk);render();save();if(!r)return;
 if(!risk){$('event-dialog').close();toast('Деньги на месте. Выбор засчитан в задание.');return;}
 $('event-choice').hidden=true;$('event-result').hidden=false;$('event-result').dataset.outcome=r.result;
 const data={win:['Сработало!','+'+format(r.amount)+' ₽','Выигрыш добавлен к балансу и общему заработку.'],loss:['В этот раз не вышло','−'+format(r.amount)+' ₽','Потеря списана с баланса. Активы и достигнутый статус остались с тобой.'],insured:['Страховка выручила','0 ₽ потерь','Исход — неудача, но полис защитил баланс и был использован.']}[r.result];
 $('result-title').textContent=data[0];$('result-amount').textContent=data[1];$('result-description').textContent=data[2]+' Событие засчитано в задание.';
 $('result-emblem').textContent=r.result==='win'?'✓':r.result==='insured'?'◇':'−';
 animateOnce($('event-result'),[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:420});
 $('result-close').focus();
}
$('risk').onclick=()=>choose(true);$('safe').onclick=()=>choose(false);
$('result-close').onclick=()=>$('event-dialog').close();
$('event-dialog').addEventListener('cancel',e=>{if(s.event){e.preventDefault();choose(false);}});
$('event-dialog').addEventListener('close',showEvent);
$('settings').onclick=()=>{$('storage-warning').textContent=saveFailed?'Автосохранение недоступно. Скачайте резервную копию перед выходом.':'Прогресс хранится только в этом браузере. Очистка его данных удалит сохранение.';$('settings-dialog').showModal();};$('close-settings').onclick=()=>$('settings-dialog').close();$('settings-dialog').addEventListener('close',showEvent);
$('export').onclick=()=>{settle();const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='oligarch-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Резервная копия готова.');};
$('import').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>100000)throw Error();const incoming=restore(JSON.parse(await file.text()));if(confirm('Заменить текущий прогресс данными из файла?')){s=incoming;audio.enabled=s.sound;advance(s);await save();render();$('settings-dialog').close();showEvent();toast('Прогресс загружен.');}}catch{toast('Файл не подходит. Выберите сохранение этой игры.');}finally{e.target.value='';}};

$('quest-list').innerHTML=QUESTS.map((q,i)=>`<article class="quest"><h3>${q.name}</h3><p>${q.description}</p><div class="quest-bottom"><span id="quest-progress-${i}"></span><button data-quest="${i}"></button></div></article>`).join('');
$('streak-days').innerHTML=Array.from({length:7},(_,i)=>`<div id="day-${i+1}" class="streak-day"><b>${i+1}</b>день</div>`).join('');
$('rank-list').innerHTML=Array.from({length:16},(_,i)=>`<tr id="rank-${i}"><td>${i+1}</td><td></td><td></td></tr>`).join('');
function renderExtras(now){
 const d=ensureDay(s,now),can=availableDay(s,now),next=nextStreak(s,now),active=s.shiftUntil>now;
 document.body.classList.toggle('shift-active',active);const combo=comboProgress(s,now);
 $('combo-label').textContent=active?'Ударная смена · '+Math.ceil((s.shiftUntil-now)/1000)+' сек':'Комбо '+combo+' / 10';
 $('combo-hint').textContent=active?'Клики и пассивный доход ×2':'10 кликов с паузой до 0,9 сек';
 $('combo-bar').style.width=(active?(s.shiftUntil-now)/20000*100:combo*10)+'%';$('combo-bar').parentElement.setAttribute('aria-valuenow',active?10:combo);
 $('sound').setAttribute('aria-pressed',s.sound);$('sound').setAttribute('aria-label',s.sound?'Выключить звук':'Включить звук');$('sound').title=s.sound?'Звук включён':'Звук выключен';
 for(let i=1;i<=7;i++){$('day-'+i).className='streak-day'+(can?(i===next?' current':i<next?' done':''):(i<=d.streak?' done':''));}
 $('claim-daily').disabled=!can;$('claim-daily').textContent=can?'Забрать +'+short(rewardMoney(s,next))+' ₽':'Сегодня уже получено';
 $('daily-summary').textContent=can?'Бонус дня '+next+' из 7'+(next===7?' и 2 минуты пассивного дохода ×2.':'.'):'Серия: '+d.streak+' из 7. Следующая награда завтра.';
 let ready=can;
 QUESTS.forEach((q,i)=>{const progress=Math.min(q.target,d[q.key]),done=d.claimed[i],btn=document.querySelector('[data-quest="'+i+'"]');$('quest-progress-'+i).textContent=progress+' / '+q.target;btn.disabled=done||progress<q.target;btn.textContent=done?'Получено':i===2?'Забрать ×2 · 1 мин':'Забрать +'+short(rewardMoney(s,i+1))+' ₽';if(!done&&progress===q.target)ready=true;});
 $('daily-dot').textContent=ready?'!':'✓';
 const rows=leaderboard(s,ASSETS),rank=rows.findIndex(x=>x.you);$('rank-position').textContent=(rank+1)+' место из 16';$('rank-next').textContent=rank?'До '+rows[rank-1].name+': '+short(Math.max(1,Math.ceil(rows[rank-1].wealth-rows[rank].wealth)))+' ₽':'Район твой. Соседи впечатлены.';
 rows.forEach((row,i)=>{const tr=$('rank-'+i);tr.classList.toggle('you',!!row.you);tr.children[1].textContent=row.name;tr.children[2].textContent=short(row.wealth)+' ₽';tr.children[2].title=format(row.wealth)+' ₽';});
}
function floatIncome(e,r){
 const node=document.createElement('span'),rect=$('work').getBoundingClientRect();
 const x=Math.max(78,Math.min(innerWidth-78,e.detail?e.clientX:rect.left+rect.width/2)),y=e.detail?e.clientY:rect.top+rect.height/2;
 node.className='float-income'+(r.critical?' critical':'');node.textContent='+'+short(r.amount)+' ₽'+(r.critical?' · ×5!':'');node.style.left=x+'px';node.style.top=y+'px';node.style.setProperty('--drift',((Math.random()-.5)*44)+'px');node.setAttribute('aria-hidden','true');document.body.append(node);burstAt(x,y,r.critical);setTimeout(()=>node.remove(),950);
}
$('sound').onclick=async()=>{if(!s.sound){const ok=await audio.unlock();if(!ok){toast('Звук недоступен в этом браузере. Игра работает без него.');return;}}s.sound=!s.sound;audio.enabled=s.sound;audio.play('click');render();save();};
// Unlock only after a gesture, never autoplay on load.
document.addEventListener('pointerdown',()=>{if(s.sound)audio.unlock();},{passive:true});
$('claim-daily').onclick=()=>{settle();const r=claimDaily(s);if(r){audio.play('buy');render();save();toast('Бонус дня '+r.streak+': +'+format(r.amount)+' ₽');}};
$('quest-list').onclick=e=>{const b=e.target.closest('[data-quest]');if(!b)return;settle();const r=claimQuest(s,Number(b.dataset.quest));if(r){audio.play('buy');render();save();toast(r.boost?'Пассивный доход ×2: добавлена 1 минута.':'Задание выполнено: +'+format(r.amount)+' ₽');}};
const elapsed=Date.now()-s.lastAt,offline=advance(s);render();if(warning)toast(warning);else if(offline>=1&&elapsed>60000)toast('Пока тебя не было: +'+format(offline)+' ₽ (до 4 часов).');save();
setInterval(()=>{if(document.hidden)return;advance(s);const had=!!s.event;maybeEvent(s);if(!had&&s.event)save();render();showEvent();},250);
setInterval(save,5000);
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('paused',document.hidden);advance(s);save();if(!document.hidden){render();showEvent();}});window.addEventListener('pagehide',()=>{advance(s);save();});
