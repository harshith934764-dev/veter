import {World,clamp,mix,wrap,dist,cos,sin,PI,T,atan2,hypot,abs,floor,min,max,round} from './core.js';
export const paints=['#bcff47','#ff6957','#62dafa','#ffaf39','#d6a3ff'];
export class Race extends World{
 constructor(level,emit){
  super(0,level,emit);
  const r=this.rand;
  this.laps=2+(level%5===0?1:0);this.width=101-this.hard*16;this.road=[];
  this.theme=(level-1)%4;
  const count=240,a=r()*T,b=r()*T,c=r()*T,wide=710+180*r(),high=530+130*r(),n=3+floor(r()*3);
  for(let i=0;i<count;i++){
   const t=i*T/count-PI/2,rad=1+.115*sin(2*t+a)+(.092+this.hard*.032)*sin(n*t+b)+.038*cos(6*t+c);
   this.road.push({x:cos(t)*wide*rad,y:sin(t)*high*rad});
  }
  for(let i=0;i<count;i++){
   const p=this.at(i),q=this.at(i+1);
   p.a=atan2(q.y-p.y,q.x-p.x);p.len=dist(p,q);
  }
  this.pads=Array.from({length:4},(_,i)=>({k:24+i*58+floor(r()*19),side:r()<.5?-1:1}));
  this.cars=paints.map((paint,i)=>{
   const k=-2-floor(i/2)*4,p=this.at(k),lane=(i%2?1:-1)*33;
   return {paint,i,x:p.x-sin(p.a)*lane,y:p.y+cos(p.a)*lane,a:p.a,heading:p.a,speed:0,k,lane,crossed:0};
  });
  this.p=this.cars[0];this.cam={x:this.p.x,y:this.p.y};this.charge=100;this.marks=[];
  this.start=2.5;this.rank=1;this.contact=0;
  this.trees=[];
  for(let i=0;i<1050;i++){
   const p={x:r()*3000-1500,y:r()*2500-1250,size:10+r()*27,t:r()};
   if(!this.road.some(q=>dist(p,q)<this.width+p.size+28))this.trees.push(p);
  }
 }
 at(i){return this.road[(i%240+240)%240]}
 step(dt,u){
  if(this.start>0){this.start-=dt;return}
  this.contact-=dt;
  for(const car of this.cars){
   if(car.finish)continue;
   const ai=car.i!==0,old=car.k;
   let gap=Infinity,closest=old;
   for(let k=old-6;k<=old+6;k++){
    const d=dist(car,this.at(k));if(d<gap){gap=d;closest=k}
   }
   car.k=closest;
   const near=this.at(closest),bend=this.at(closest+7);
   const off=gap>this.width;
   const lane=ai?car.lane*.72:0;
   const target=atan2(bend.y+cos(bend.a)*lane-car.y,bend.x-sin(bend.a)*lane-car.x);
   const turn=wrap(target-car.a);
   const steer=ai?clamp(turn*3.3,-1,1):u.x;
   const drift=!ai&&u.a&&car.speed>120;
   const boost=!ai&&u.b&&this.charge>1&&!off&&!u.down;
   const pace=ai?252+this.hard*76-car.i*8-58*min(abs(turn),1):boost?495:355;
   if(!ai){
    this.charge=clamp(this.charge+dt*(boost?-39:drift&&abs(steer)>.2?30:3),0,100);
    car.boost=boost;car.drift=drift;car.off=off;
    for(const pad of this.pads){
     const k=pad.k+240*floor(closest/240);
     if(k<0||abs(closest-k)>1||car.lastPad===k)continue;
     const pt=this.at(k),offset=pad.side*43;
     if(hypot(car.x-pt.x+sin(pt.a)*offset,car.y-pt.y-cos(pt.a)*offset)<36){
      car.lastPad=k;this.charge=min(100,this.charge+35);car.speed=max(car.speed,424);
      this.burst(car.x,car.y,'#baff57');this.say('Turbo strip · +35 boost');this.emit('hit');
     }
    }
    if(u.reset){this.recover();continue}
   }
   const gas=ai?1:u.down?-1:u.up||u.b||u.a?1:0;
   car.speed+=dt*(gas===1?(boost?410:228):gas<0?(car.speed>0?-490:-140):-car.speed*1.05);
   if(car.speed>pace)car.speed-=min(car.speed-pace,dt*480);
   car.speed=clamp(car.speed,-95,510);
   if(off)car.speed*=Math.exp(-dt*2.1);
   car.a+=steer*dt*(drift?3.85:ai?3.7:2.8)*clamp(car.speed/80,-1,1);
   car.heading+=wrap(car.a-car.heading)*(1-Math.exp(-dt*(drift?5:15)));
   car.x+=cos(car.heading)*car.speed*dt;car.y+=sin(car.heading)*car.speed*dt;
   if(gap>this.width+16){
    const k=(this.width+14)/gap;
    car.x=near.x+(car.x-near.x)*k;car.y=near.y+(car.y-near.y)*k;
    car.speed*=.95;
    if(ai){car.a=target;car.heading=target}
    else if(this.contact<=0){this.say('Off track · R to recover');this.contact=1}
   }
   if(drift||off){
    this.marks.push({x:car.x,y:car.y,a:car.a});
    if(this.marks.length>145)this.marks.shift();
   }
   if(car.k>=240*this.laps)car.finish=this.time;
  }
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){
   const a=this.cars[i],b=this.cars[j],d=dist(a,b);
   if(d<29&&d>.01&&!a.finish&&!b.finish){
    const k=(29-d)*.52/d,x=(a.x-b.x)*k,y=(a.y-b.y)*k;
    a.x+=x;a.y+=y;b.x-=x;b.y-=y;
    if(i===0&&this.contact<=0){this.contact=.32;this.shake=3;this.emit('bump');this.burst(a.x,a.y,'#ffb654',6)}
   }
  }
  const p=this.p;
  this.rank=1+this.cars.slice(1).filter(c=>c.finish&&p.finish?c.finish<p.finish:c.k>p.k).length;
  this.cam.x=mix(this.cam.x,p.x+cos(p.a)*100,dt*6);
  this.cam.y=mix(this.cam.y,p.y+sin(p.a)*100,dt*6);
  if(p.finish)this.end(this.rank<=3,'Place '+this.rank+' of 5 · '+(this.time-2.5).toFixed(2)+' seconds');
 }
 recover(){
  const p=this.p,q=this.at(p.k);
  Object.assign(p,{x:q.x,y:q.y,a:q.a,heading:q.a,speed:55});this.say('Back on track');
 }
 stats(){return ['Lap '+clamp(1+floor(this.p.k/240),1,this.laps)+' / '+this.laps,'Place '+this.rank+' / 5',round(abs(this.p.speed)*.57)+' km/h','Boost '+floor(this.charge)+'%']}
}
