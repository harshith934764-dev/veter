export const {sin,cos,atan2,hypot,max,min,abs,PI,floor,round,sqrt}=Math,T=PI*2;
export const clamp=(v,a,b)=>max(a,min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const wrap=x=>atan2(sin(x),cos(x));
export const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
export function random(seed){
 let a=seed|0;
 return ()=>{a=(a+0x6D2B79F5)|0;let v=Math.imul(a^(a>>>15),1|a);v^=v+Math.imul(v^(v>>>7),61|v);return ((v^(v>>>14))>>>0)/4294967296};
}
export const titles=['Apex Coast','Emberbound','Nova Wake'];
export const sizes=[350,350,300];
export const colors=['#b2ff62','#ffcb78','#78eeff'];
export class World{
 constructor(kind,level,emit=()=>{}){
  this.kind=kind;this.level=level;this.rand=random(7193+kind*9011+level*193);this.emit=emit;
  this.hard=sqrt((level-1)/sizes[kind]);this.time=0;this.parts=[];this.shake=0;
  this.cam={x:0,y:0};this.done=false;this.choice=false;this.tip='';this.note=0;
 }
 end(win,info){
  if(this.done)return;
  this.done=true;this.win=win;this.info=info;this.emit(win?'win':'loss');
 }
 tick(dt,input){
  if(this.done||this.choice)return;
  this.time+=dt;this.note-=dt;this.shake=max(0,this.shake-dt*22);
  for(const p of this.parts){p.x+=dt*p.vx;p.y+=dt*p.vy;p.life-=dt}
  this.parts=this.parts.filter(p=>p.life>0);
  this.step(dt,input);
 }
 say(text){this.tip=text;this.note=1.7}
 burst(x,y,color,n=12,power=130){
  for(let i=0;i<n&&this.parts.length<180;i++){
   const a=Math.random()*T,v=power*Math.random();
   this.parts.push({x,y,vx:cos(a)*v,vy:sin(a)*v,color,life:.2+Math.random()*.38});
  }
 }
}
