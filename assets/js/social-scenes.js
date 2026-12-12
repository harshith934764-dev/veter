// Local illustrated Shorts. Keep these separate from member videos and engagement.
const scene=document.querySelector("#shorts"), canvas=scene.querySelector("canvas");
const ctx=canvas.getContext("2d"), play=scene.querySelector(".scene-play");
const palettes=[
 ["Afterglow","#554591","#ff9270","#ffe29b","#472f64","#130f2b"],
 ["Blue hour","#071337","#436aba","#ddfaff","#163564","#081026"],
 ["Jade valley","#173d63","#79dac3","#fff2c3","#19596a","#052436"],
 ["Desert light","#a74364","#ffc289","#fff2b3","#9b444e","#361b3d"],
 ["Northern sky","#160e42","#8667dd","#ffe4ee","#382b76","#111131"]
];
let index=-1,bag=[],elapsed=0,last=0,frame=0,visible=false;
let paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
const {sin,cos,PI}=Math;
function disk(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
}
function draw(t){
 const [,sky,haze,sun,ridge,ink]=palettes[index];
 const gradient=ctx.createLinearGradient(0,0,0,830);
 gradient.addColorStop(0,sky);gradient.addColorStop(.72,haze);gradient.addColorStop(1,sun);
 ctx.fillStyle=gradient;ctx.fillRect(0,0,840,1080);
 for(let n=1;n<85;n++){
   ctx.globalAlpha=.3+.25*sin(n+t*2);
   disk(n*317%840,n*n*13%400,n%3*.65+.45,"white");
 }
 ctx.globalAlpha=1;
 const x=520+110*sin(index*3.8),y=420+65*cos(t*.25+index);
 for(let r=230;r>108;r-=20)disk(x,y,r,sun+"0a");
 disk(x,y,108,sun);
 if(index===1||index===4){
   for(let n=1;n<4;n++){
     const a=(t*160+n*320)%1150-200;
     ctx.strokeStyle="#ffffff88";ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(a,70+n*84);ctx.lineTo(a-85,100+n*84);ctx.stroke();
   }
 }
 for(let layer=0;layer<4;layer++){
   ctx.fillStyle=ridge;ctx.globalAlpha=.25+layer*.18;
   ctx.beginPath();ctx.moveTo(0,750);
   for(let i=0;i<=845;i+=4){
     const u=i+layer*t*6+index*93;
     ctx.lineTo(i,492+layer*51+sin(u/134+layer)*69+sin(u/51)*24+cos(u/18)*7+sin(u/5)*3);
   }
   ctx.lineTo(845,750);ctx.fill();
 }
 ctx.globalAlpha=1;
 const lake=ctx.createLinearGradient(0,715,0,1080);
 lake.addColorStop(0,haze);lake.addColorStop(1,ink);
 ctx.fillStyle=lake;ctx.fillRect(0,715,840,365);
 for(let i=0;i<300;i++){
   ctx.fillStyle=i%2?sun+"88":ridge+"44";
   ctx.fillRect(i%2?x+sin(i*32+t)*i*.38-35:(i*41+t*18)%920-80,715+i,30+cos(i+t*2)*29,2);
 }
 for(let n=0;n<8;n++){
   const a=(n*63+t*40)%1040-100,b=310+sin(n*5+t*.35)*66+index*16;
   ctx.beginPath();ctx.strokeStyle=ink;ctx.lineWidth=3;
   ctx.moveTo(a-14,b+sin(5*t+n)*7);ctx.quadraticCurveTo(a-5,b-6,a,b+4);
   ctx.quadraticCurveTo(a+4,b-6,a+14,b+sin(5*t+n)*7);ctx.stroke();
 }
 // Foreground conifers
 ctx.fillStyle=ink;
 for(let i=0;i<42;i++){
   const a=i%2?i*7:840-i*6,h=410-i*7+sin(i*43)*93;
   ctx.fillRect(a,1080-h,5,h);
   for(let k=0;k<9;k++){
     const b=1080-h+k*h*.086,w=h*(.046+k*.015);
     ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+w,b+h*.22);ctx.lineTo(a-w,b+h*.22);ctx.fill();
   }
 }
}
const past=[],future=[];
function change(direction=1){
 if(index!==-1){
   const history=direction===1?past:future;
   history.push(index);
   if(history.length>80)history.shift();
 }
 const replay=direction===1?future:past;
 if(replay.length)index=replay.pop();
 else{
 if(!bag.length){
   bag=palettes.map((_,i)=>i);
   for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
   if(bag.at(-1)===index)bag.reverse();
 }
 if(bag.at(-1)===index && bag.length>1)bag.reverse();
 index=bag.pop();
 }
 elapsed=0;
 scene.querySelector(".scene-name").textContent=palettes[index][0];
 draw(0);
}
function tick(now){
 if(now-last>33){
   elapsed+=Math.min(now-last,80);last=now;
   if(elapsed>12000)change();
   draw(elapsed/1000);
 }
 frame=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(frame);
 play.textContent=paused?"▷":"Ⅱ";
 play.setAttribute("aria-label",paused?"Play animation":"Pause animation");
 if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
}
play.onclick=()=>{paused=!paused;sync()};
scene.querySelector(".scene-next").onclick=()=>change(1);
scene.querySelector(".scene-prev").onclick=()=>change(-1);
document.addEventListener("visibilitychange",sync);
change();sync();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);

// One navigation action per touch or trackpad gesture, shared by both players.
const feed=document.querySelector("#shorts-feed");
function currentPlayer(){
 if(scene.getClientRects().length)return scene;
 if(feed.querySelector(".short-player")&&feed.getClientRects().length)return feed;
 return null;
}
function move(player,step){
 const next=step>0;
 const button=player===scene
   ?scene.querySelector(next?".scene-next":".scene-prev")
   :document.getElementById(next?"short-next":"short-prev");
 if(button.disabled)return false;
 button.click();
 return true;
}
function bindNavigation(player){
 let touch=null,total=0,lastWheel=-Infinity,locked=false;
 const onMedia=target=>player===scene ? !target.closest("button") : target.matches(".short-player:not(.single-short)");
 player.addEventListener("touchstart",event=>{
   touch=event.touches.length===1&&onMedia(event.target)?event.touches[0]:null;
 },{passive:true});
 player.addEventListener("touchcancel",()=>{touch=null},{passive:true});
 player.addEventListener("touchend",event=>{
   const start=touch;touch=null;
   if(!start||event.touches.length||player!==currentPlayer())return;
   const end=event.changedTouches[0],dy=start.clientY-end.clientY,dx=start.clientX-end.clientX;
   if(Math.abs(dy)>=42&&Math.abs(dy)>Math.abs(dx)*1.25){
     if(move(player,dy)&&event.cancelable)event.preventDefault();
   }
 },{passive:false});
 player.addEventListener("wheel",event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||!onMedia(event.target)||
      player!==currentPlayer()||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
   const rect=event.target.getBoundingClientRect();
   if(rect.bottom<innerHeight*.32||rect.top>innerHeight*.68)return;
   event.preventDefault();
   const now=performance.now();
   if(now-lastWheel>180||Math.sign(total)!==Math.sign(event.deltaY)){
     total=0;locked=false;
   }
   lastWheel=now;
   if(locked)return;
   total+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
   if(Math.abs(total)>=36)locked=move(player,total);
 },{passive:false});
}
bindNavigation(scene);
bindNavigation(feed);
document.addEventListener("keydown",event=>{
 if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
    !["ArrowUp","ArrowDown"].includes(event.key)||
    event.target.closest("input,textarea,select,[contenteditable],video,[role=slider]"))return;
 const player=currentPlayer();
 if(!player)return;
 const rect=player.getBoundingClientRect();
 if(rect.bottom<60||rect.top>innerHeight-60)return;
 if(move(player,event.key==="ArrowDown"?1:-1))event.preventDefault();
});
