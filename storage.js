import {fresh,restore} from './engine.js';
const KEY='dorm-oligarch-v1',BACKUP=KEY+'-backup';
// Replace this adapter with ServerProgressStore once authoritative server logic exists.
export class LocalProgressStore{
 async load(){let warning='';for(const key of [KEY,BACKUP]){try{const raw=localStorage.getItem(key);if(raw){const state=restore(JSON.parse(raw));return {state,warning:key===BACKUP?'Восстановлена резервная копия.':warning};}}catch{warning='Сохранение недоступно или повреждено. Не закрывайте игру без экспорта.';}}return {state:fresh(),warning};}
 async save(state){const raw=JSON.stringify(state);const old=localStorage.getItem(KEY);if(old){try{restore(JSON.parse(old));localStorage.setItem(BACKUP,old);}catch{ /* Do not back up invalid saves. */ }}localStorage.setItem(KEY,raw);}
}
// Deliberately not activated: never trust client balances in a paid game.
export class ServerProgressStore{
 constructor({baseUrl='',initData}){this.baseUrl=baseUrl;this.initData=initData;}
 async request(path,method='GET',body){const r=await fetch(this.baseUrl+path,{method,headers:{'Content-Type':'application/json','Authorization':`tma ${this.initData}`},body:body?JSON.stringify(body):undefined});if(!r.ok)throw new Error('Серверное сохранение не подключено');return r.json();}
 async load(){const data=await this.request('/api/progress');return {state:restore(data.state),warning:''};}
 // Production API must apply commands, not accept arbitrary balance snapshots.
 async dispatch(command){return this.request('/api/commands','POST',command);}
}
