import {Race} from '../worlds/coast.js';
import {Run} from '../worlds/ember.js';
import {Arena} from '../worlds/nova.js';
import {wrap,atan2,dist,clamp,cos,sin,hypot} from '../worlds/core.js';
function drive(s){
 const p=s.p,q=s.at(p.k+5),x=clamp(wrap(atan2(q.y-p.y,q.x-p.x)-p.a)*4,-1,1);
 return {x,up:true}
}
function run(s){
 const p=s.p,ground=p.ground;
 if(ground!==null)s.here=ground;
 const tile=s.tiles[s.here],next=s.tiles[s.here+1];
 if(!next)return {x:1};
 const gap=tile.x+tile.w-p.x;
 const target=next.x+next.w*.43;
 if(ground===null){
  return {x:clamp((target-p.x-10)/35,-1,1),jump:p.jumps===1&&p.vy>95};
 }
 return {x:1,jump:gap<28};
}
function survive(s){
 if(s.choice)s.pick([0,6,1,2,7,5,3,4].find(i=>s.options.includes(i)));
 const p=s.p;
 const a=s.time*.61;
 let x=(cos(a)*405-p.x)/90,y=(sin(a)*325-p.y)/90;
 let near=500;
 for(const e of [...s.enemies,...s.shots.filter(b=>b.hostile)]){
  const d=dist(e,p);near=Math.min(near,d);
  if(d<130){x+=(p.x-e.x)*250/(1+d*d);y+=(p.y-e.y)*250/(1+d*d)}
 }
 return {x,y,dash:near<55,jump:near<115};
}
const input=[drive,run,survive];
for(let k of [0,1,2]){
 const layouts=new Set(),fails=[];let wins=0;
 for(let n=1;n<=(process.argv[2]?(k===2?300:350):10);n++){
  const level=process.argv[2]?n:n*29;
  const s=new [Race,Run,Arena][k](level);
  const layout=JSON.stringify([s.road,s.tiles,s.rocks][k]);
  if(layouts.has(layout))throw Error("duplicate layout");
  layouts.add(layout);
  for(let i=0;i<90*140&&!s.done;i++){
   const u=input[k](s);
   s.tick(1/90,u)
  }
  if(s.win)wins++;else fails.push([level,s.info,s.flag,s.here,s.p.x,s.keys]);
 }
 console.log(k,wins,fails.length,fails.slice(0,4));if(fails.length)process.exitCode=1
}
