export class GameAudio{
 constructor(){this.enabled=false;this.ctx=null;this.last=0;}
 async unlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;this.ctx??=new AC();if(this.ctx.state==='suspended')await this.ctx.resume();return this.ctx.state==='running';}catch{return false;}}
 play(kind){if(!this.enabled||!this.ctx||this.ctx.state!=='running'||document.hidden)return;
 const t=this.ctx.currentTime;if(kind==='click'&&t-this.last<.045)return;this.last=t;
 const notes=kind==='buy'?[440,554,660]:kind==='event'?[523,392]:kind==='crit'?[660,880]:[330];
 try{notes.forEach((hz,i)=>{const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),start=t+i*.065;osc.type='sine';osc.frequency.setValueAtTime(hz,start);gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.035,start+.008);gain.gain.exponentialRampToValueAtTime(.001,start+.1);osc.connect(gain);gain.connect(this.ctx.destination);osc.start(start);osc.stop(start+.12);osc.onended=()=>{osc.disconnect();gain.disconnect();};});}catch{/* Sound is optional. */}}
}
