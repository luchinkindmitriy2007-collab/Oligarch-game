// UTC days avoid DST ambiguity. Rewards are local-only, not an anti-cheat system.
export const DAY=86400000;
export const dayId=now=>Math.floor(now/DAY);
export const QUESTS=[{name:'Руки делают деньги',description:'Сделать 30 успешных кликов',key:'clicks',target:30},{name:'Бытовой инвестор',description:'Купить 2 улучшения',key:'buys',target:2},{name:'Не сегодня, авантюрист',description:'Завершить 1 событие — любой выбор',key:'events',target:1}];
export function dailyFresh(now){return {day:dayId(now),clicks:0,buys:0,events:0,claimed:[false,false,false],lastClaim:-1,streak:0};}
export function ensureDay(s,now=Date.now()){const day=dayId(now);if(day>s.daily.day){Object.assign(s.daily,{day,clicks:0,buys:0,events:0,claimed:[false,false,false]});}return s.daily;}
export function track(s,key,now=Date.now()){const d=ensureDay(s,now);d[key]=Math.min(1000000,d[key]+1);}
export function availableDay(s,now=Date.now()){const d=ensureDay(s,now);return dayId(now)>d.lastClaim;}
export function nextStreak(s,now=Date.now()){const d=ensureDay(s,now);return d.lastClaim===dayId(now)-1?d.streak%7+1:1;}
export const NPCS=[['Паша с нижней койки',100],['Лера «сдам конспект»',500],['Дядя Гена, комендант',1500],['Соня на самокате',5000],['Барон ларька',15000],['Мадам Капучино',45000],['Гаражный Стив',130000],['Королева маркетплейса',400000],['Граф Бетономешалкин',1200000],['Депутат дивана',3500000],['Князь подписок',10000000],['Хозяйка закатов',30000000],['Орбитальный риелтор',90000000],['Теневой магнат',250000000],['Сосед, который «просто копил»',750000000]];
export function capital(s,assets){return s.money+assets.reduce((sum,a,i)=>sum+a.cost*(1.35**s.assets[i]-1)/.35,0);}
export function leaderboard(s,assets){return [...NPCS.map(([name,wealth],i)=>({name,wealth,id:i})),{name:'Ты',wealth:capital(s,assets),id:15,you:true}].sort((a,b)=>b.wealth-a.wealth||b.id-a.id);}
export function roomStage(s){const count=s.assets.filter(n=>n>0).length;return count>=8?3:count>=5?2:count>=2?1:0;}
