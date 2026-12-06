// Presentation only. No game-state writes, clocks or persistence changes.
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const running=new WeakMap();
export function animateOnce(el,frames,options={}){
 if(!el||reduced()||typeof el.animate!=='function')return;
 running.get(el)?.cancel();
 const a=el.animate(frames,{duration:360,easing:'cubic-bezier(.2,.8,.25,1)',...options});running.set(el,a);
 a.onfinish=()=>running.delete(el);return a;
}
export function reactToWork(critical=false){
 animateOnce(document.getElementById('person'),[{transform:'translateY(0) rotate(0deg)'},{transform:`translateY(${critical?-12:-5}px) rotate(-4deg)`,offset:.4},{transform:'translateY(0) rotate(0deg)'}],{duration:critical?480:280});
 animateOnce(document.getElementById('work'),[{transform:'scale(1)'},{transform:'scale(.972)',offset:.22},{transform:'scale(1.018)',offset:.6},{transform:'scale(1)'}],{duration:260});
}
export function celebratePurchase(index){
 animateOnce(document.querySelector(`[data-interior="${index}"]`),[{opacity:.3,transform:'translateY(-18px) scale(.65)'},{opacity:1,transform:'translateY(2px) scale(1.14)',offset:.65},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:700});
 animateOnce(document.getElementById('person'),[{transform:'translateY(0)'},{transform:'translateY(-15px) rotate(5deg)',offset:.35},{transform:'translateY(0)',offset:.65},{transform:'translateY(-6px)',offset:.8},{transform:'translateY(0)'}],{duration:650});
 animateOnce(document.getElementById('asset-'+index),[{borderColor:'#f4d2a4',boxShadow:'0 0 24px #d2a57e60'},{borderColor:'#50637b',boxShadow:'0 0 0px #d2a57e00'}],{duration:900});
 animateOnce(document.getElementById('purchase-light'),[{opacity:0},{opacity:.8,offset:.22},{opacity:0}],{duration:950});
}
export function burstAt(x,y,critical=false){
 if(reduced())return;
 for(let i=0;i<(critical?8:4);i++){
 const dot=document.createElement('i');dot.className='click-spark';dot.setAttribute('aria-hidden','true');dot.style.left=x+'px';dot.style.top=y+'px';dot.style.background=critical?'#ffe0a3':'#b9e4ff';document.body.append(dot);
 const angle=i*Math.PI*2/(critical?8:4),dx=Math.cos(angle)*38,dy=Math.sin(angle)*30-25;
 const anim=dot.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}],{duration:500,easing:'ease-out'});anim.onfinish=()=>dot.remove();setTimeout(()=>dot.remove(),650);
 }
}
