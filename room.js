import {animateOnce} from './effects.js';
import {roomStage} from './progression.js';
export const INTERIOR=['Чайник с паром','Запас лапши','Принтер','Самокат','Ноутбук','Кофейный уголок','Неоновая линия','Кресло и пальма','Сейф','Панорамный лофт'];
export function initRoom(){
 const room=document.getElementById('room');
 // Extend the architecture rather than stretching the furniture.
 const sky=document.createElementNS('http://www.w3.org/2000/svg','g');
 sky.innerHTML='<path d="M0-55H480V0H0Z" fill="#202c3f" class="ceiling-wall"/><path d="M0-55H480L455-33H25Z" fill="#162234"/><path d="M25-33H455" stroke="#405570" stroke-width="2"/><path d="M0 220H480V240H0Z" fill="#182331"/><path d="M396-8 285 150h175Z" fill="#9ac9ed" opacity=".045"/>';
 room.insertBefore(sky,room.querySelector('#wall-color'));
 const atmosphere=document.createElementNS('http://www.w3.org/2000/svg','g');atmosphere.id='room-atmosphere';
 atmosphere.innerHTML='<defs><radialGradient id="lamp-halo"><stop stop-color="#ffd6a2" stop-opacity=".3"/><stop offset="1" stop-color="#ffd6a2" stop-opacity="0"/></radialGradient><radialGradient id="moon-halo"><stop stop-color="#91caff" stop-opacity=".22"/><stop offset="1" stop-color="#91caff" stop-opacity="0"/></radialGradient></defs><ellipse cx="361" cy="118" rx="95" ry="82" fill="url(#lamp-halo)"/><ellipse cx="338" cy="65" rx="145" ry="135" fill="url(#moon-halo)"/>';
 room.append(atmosphere);
 const identity=document.querySelector('.identity');document.querySelector('.scene').append(identity);
 // Keep the original room composition, replace the starter laptop with an earned one.
 const layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.id='earned-interior';
 layer.innerHTML=`
 <g id="wall-wear" fill="none" stroke="#8190a0" opacity=".25" stroke-width="1.6"><path d="M14 50l6 8-3 11 7 9m110-65-7 20 9 13-5 18M20 121h16m95-15h18"/><path d="M7 90h27v11H7" fill="#687282"/></g>
 <g data-interior="0"><title>Чайник с характером</title><rect x="348" y="136" width="28" height="10" rx="3" fill="#869db1"/><path d="M350 136v-16q0-8 11-8t11 8v16Z" fill="#d2a57e"/><path d="M371 118q14-2 9 12h-8m-22-8-10-8 6 19" fill="none" stroke="#d2a57e" stroke-width="4"/><path d="M356 111v-3h9v3" stroke="#cedde7" stroke-width="3"/><g class="steam" stroke="#d5e5ed" fill="none" opacity=".7"><path d="M356 104q-7-7 0-13t0-13"/><path d="M365 103q-5-6 0-11t0-12"/></g></g>
 <g data-interior="1"><title>Полка с лапшой</title><path d="M136 92h84" stroke="#b58a67" stroke-width="5"/><g fill="#c99770"><path d="M142 72h18l-2 17h-14Z"/><path d="M165 72h18l-2 17h-14Z"/><path d="M188 72h18l-2 17h-14Z"/></g><path d="M145 79h12m12 0h11m12 0h11" stroke="#f4d8a8" stroke-width="3"/></g>
 <g data-interior="2"><title>Принтер для рефератов</title><rect x="79" y="112" width="43" height="27" rx="4" fill="#536a80"/><path d="M86 117v-15h29v15m-29 12h29v14H86Z" fill="#d8e1e7"/><path d="M91 107h18m-18 5h12" stroke="#6f879d"/><circle cx="116" cy="122" r="2" fill="#9ac9ed"/></g>
 <g data-interior="3"><title>Курьерский самокат</title><circle cx="423" cy="194" r="8" fill="#0a1525" stroke="#819aaf" stroke-width="3"/><circle cx="461" cy="194" r="8" fill="#0a1525" stroke="#819aaf" stroke-width="3"/><path d="M423 189h32l-9-55h-11m10 7h9" fill="none" stroke="#d2a57e" stroke-width="4"/></g>
 <g data-interior="4"><title>Ноутбук со светящимся экраном</title><path d="M269 145l-5-34h50l5 34Z" fill="#59768f"/><path class="screen-glow" d="M270 116h39l4 24h-39Z" fill="#9ac9ed"/><path d="M279 133l6-5 8 3 10-10" fill="none" stroke="#284a67" stroke-width="2"/><path d="M260 147h64" stroke="#d2dce5" stroke-width="3"/></g>
 <g data-interior="5"><title>Кофейный уголок</title><path d="M141 126h32v12h-32Z" fill="#d2af88"/><rect x="140" y="107" width="34" height="29" rx="3" fill="#31465b"/><path d="M146 111h21v10h-21Z" fill="#859caf"/><path d="M150 124h13v10h-13Z" fill="#ece1c9"/><path d="M151 118h11" stroke="#d2a57e" stroke-width="2"/></g>
 <g data-interior="6"><title>Неоновая подсветка</title><path class="neon-glow" d="M6 170V10h255m145 0h67v160" fill="none" stroke="#8dbde0" stroke-width="2"/><text x="143" y="41" fill="#b9d8f0" font-size="13" font-family="Arial">не спи. мечтай.</text></g>
 <g data-interior="7"><title>Кресло и пальма</title><rect x="249" y="158" width="39" height="32" rx="9" fill="#b08568"/><rect x="245" y="174" width="47" height="18" rx="7" fill="#d2a57e"/><path d="M254 191v12m30-12v12" stroke="#718a9e" stroke-width="4"/><path d="M448 91v33m0-22q-24-4-20-19 21 0 20 19m0-6q22-19 27-5-10 11-27 5" fill="#7aab9b" stroke="#7aab9b" stroke-width="2"/><path d="M436 121h24l-4 18h-16Z" fill="#d7c3a7"/></g>
 <g data-interior="8"><title>Сейф</title><rect x="32" y="151" width="45" height="45" rx="4" fill="#3d5264" stroke="#71899b" stroke-width="2"/><rect x="38" y="157" width="33" height="32" rx="2" fill="#283b4c"/><circle cx="54" cy="173" r="8" fill="none" stroke="#d6b582" stroke-width="2"/><path d="M54 165v16m-8-8h16" stroke="#d6b582" stroke-width="2"/></g>
 <g data-interior="9"><title>Дизайнерский свет</title><path d="M100 0v25m-30 0h60" stroke="#e1c99f" stroke-width="2"/><path d="M70 25v16m30-16v16m30-16v16" stroke="#e1c99f" stroke-width="2"/><g fill="#ffe2b4"><circle cx="70" cy="43" r="4"/><circle cx="100" cy="43" r="4"/><circle cx="130" cy="43" r="4"/></g></g>`;
 room.insertBefore(layer,room.querySelector('#person'));
}
export function renderRoom(s){const stage=roomStage(s),room=document.getElementById('room');if(room.dataset.stage!==undefined&&room.dataset.stage!==String(stage))animateOnce(document.querySelector('.scene'),[{filter:'brightness(1)'},{filter:'brightness(1.35)',offset:.4},{filter:'brightness(1)'}],{duration:1200});room.dataset.stage=stage;
 document.querySelectorAll('[data-interior]').forEach(el=>{const visible=s.assets[Number(el.dataset.interior)]>0;el.style.display=visible?'':'none';});
 document.getElementById('basic-furniture').setAttribute('visibility',stage>=2?'hidden':'visible');document.getElementById('luxury-furniture').setAttribute('visibility',stage>=2?'visible':'hidden');
 document.getElementById('place').textContent=['Комната № 404','Обжитая студия','Свой кабинет','Люкс без соседей'][stage];
 document.getElementById('scene-tag').textContent=s.assets.filter(n=>n>0).length+'/10 предметов';
 room.setAttribute('aria-label',['Обшарпанная общага','Уютная студия','Современный кабинет','Люксовый лофт'][stage]+'. Предметы: '+INTERIOR.filter((_,i)=>s.assets[i]>0).join(', '));
}
