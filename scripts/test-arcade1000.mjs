import {catalog,game} from '../arcade1000/engine.js';
import {draw} from '../arcade1000/draw.js';
import assert from 'node:assert/strict';
const c=new Proxy({},{get:(o,k)=>o[k]||((...args)=>{if(args.some(n=>typeof n==='number'&&!isFinite(n)))throw Error(k)})});
assert.equal(new Set(catalog.map(k=>k.title)).size,1000);
assert.equal(new Set(catalog.map(k=>k.rule+k.goal)).size,1000);
function attempt(s){
 const {f,r,m}=s.item,q=s.q;
 if(m===8&&s.points===8&&s.stake===2)s.action();
 if(m===9&&s.points>=3&&!s.double)s.action();
 if(f===0){
  while(!s.ended&&q===s.q){s.tap(q.tx,q.tx);s.step(.04)}
 }else if(f===1){
  while(!q.aligned&&!s.ended)s.step(.04);
  s.tap(100,100);
 }else if(f===2){
  s.step(q.path.length*.64+.1);
  for(let i of q.answers)s.tap(110+i%3*123,130+Math.floor(i/3)*123);
 }else if(f===3||f===8){
  assert.equal(new Set(q.opts).size,4);
  let i=q.opts.indexOf(q.answer);
  s.tap(120+i%2*220,240+Math.floor(i/2)*127);
 }else if(f===4){
  for(let i of q.solution)s.tap(80+i%6*64,96+Math.floor(i/6)*64);
 }else if(f===5)s.tap(q.x,q.y);
 else if(f===6){
  for(let i=0;i<300&&!s.ended&&q===s.q;i++){
   s.held=(q.y+.25*q.v>q.target)!==(r===8);s.step(.025);
  }
 }else if(f===7){
  for(let i of q.solution)s.tap(96+i%4*96,112+Math.floor(i/4)*96);
 }else{
  let found=false,copy={...s.q};
  for(let j=0;j<=180;j++){
   const angle=-Math.PI/2+(j%2?1:-1)*Math.ceil(j/2)*.017;
   const sim=game(s.item,1234);
   sim.age=s.age;sim.q={...copy};sim.tap(240+180*Math.cos(angle),398+180*Math.sin(angle));
   const initial=sim.q;
   while(initial===sim.q&&!sim.ended)sim.step(.05);
   if(sim.hits){
    s.tap(240+180*Math.cos(angle),398+180*Math.sin(angle));
    while(q===s.q&&!s.ended)s.step(.05);
    found=true;break;
   }
  }
  if(!found){s.tap(240,200);s.step(4.1)}
 }
 if(m===3&&s.bank>=3)s.action();
}
let failed=[],bad=0;
for(let k of catalog){
 let s=game(k,Number(process.argv[2]||100000)+k.id);draw(c,s);
 for(let n=0;n<150&&!s.ended;n++){
  s.step(.3);draw(c,s);if(!s.ended)attempt(s);
 }
 if(!s.win)failed.push([k.id,k.title,s.hits,s.errors,s.time]);
 bad+=s.errors;
}
console.log('Games',catalog.length,'failed',failed.length,'misses',bad,failed.slice(0,18));

assert.equal(failed.length,0);
