import {World,clamp,mix,dist,sin,cos,atan2,hypot,T,max,min,floor,round} from './core.js';
export const perks=[
 ['Twin spark','Add a second bolt to each volley.'],['Overdrive','Fire 30% more often.'],['Hull weave','Add 2 hull points and repair 3.'],
 ['Ion wake','Dashes recharge 35% faster.'],['Prism','Bolts pierce another target.'],['Pulse core','Pulse recharges 30% faster.'],
 ['Heavy light','Boost damage by 50%.'],['Thrusters','Gain 20% flight speed.']
];
export class Arena extends World{
 constructor(level,emit){
  super(2,level,emit);this.theme=(level-1)%4;
  this.p={x:0,y:0,vx:0,vy:0,a:0};this.enemies=[];this.shots=[];this.orbs=[];
  this.hp=this.maxHP=8;this.wave=0;this.kills=0;this.fire=0;this.rate=.25;this.damage=2;this.bolts=1;
  this.pierce=0;this.speed=239;this.inv=0;this.dash=0;this.cool=0;this.pulse=0;this.ripple=0;this.delay=1;
  this.dashRate=2.2;this.pulseRate=7;this.wait=0;this.perks=[];
  this.rocks=Array.from({length:6},(_,i)=>{
   const a=T*i/6+this.rand()*.48,d=205+this.rand()*180;
   return {x:cos(a)*d,y:sin(a)*d*.78,r:22+this.rand()*30};
  });
  this.next();
 }
 next(){
  this.wave++;this.wait=1;this.remaining=this.wave===5?1:4+this.wave*2+floor(this.hard*4);
  this.say(this.wave===5?'The Warden · Dodge the rings':'Wave '+this.wave+' / 5');
 }
 pick(i){
  if(!this.choice||!this.options.includes(i))return;
  this.perks.push(i);
  [()=>this.bolts++,()=>this.rate/=1.3,()=>{this.maxHP+=2;this.hp=min(this.maxHP,this.hp+3)},()=>this.dashRate*=.65,()=>this.pierce++,()=>this.pulseRate*=.7,()=>this.damage*=1.5,()=>this.speed*=1.2][i]();
  this.choice=false;this.next();
 }
 spawn(){
  const rand=this.rand;let x,y;
  for(let j=0;j<18;j++){
   const a=rand()*T;x=clamp(this.p.x+cos(a)*410,-590,590);y=clamp(this.p.y+sin(a)*410,-445,445);
   if(hypot(x-this.p.x,y-this.p.y)>285)break;
  }
  const kind=this.wave===5?3:floor(rand()*min(this.wave,3));
  const hp=[4,5,8,105+floor(55*this.hard)][kind];
  this.enemies.push({x,y,kind,hp,maxHP:hp,r:[15,17,21,48][kind],timer:1+rand(),a:0,charge:0,flash:0});
 }
 shoot(o,a,speed,hostile){
  this.shots.push({x:o.x,y:o.y,vx:cos(a)*speed,vy:sin(a)*speed,hostile,ttl:2.6,pierce:this.pierce,hits:new Set()});
 }
 hit(e,d){
  e.hp-=d;e.flash=.09;
  if(e.hp<=0){
   this.kills++;this.burst(e.x,e.y,'#ef6a94',20,185);this.emit('hit');
   if(this.kills%5===0)this.orbs.push({x:e.x,y:e.y});
  }
 }
 hurt(){
  if(this.inv>0)return;
  this.hp--;this.inv=1.1;this.shake=8;this.emit('bump');this.burst(this.p.x,this.p.y,'#49fff2');
  if(this.hp<=0)this.end(false,'Wave '+this.wave+' · '+this.kills+' drones cleared');
 }
 constrain(o,r){
  for(const rock of this.rocks){
   const d=dist(o,rock);
   if(d<rock.r+r){const a=atan2(o.y-rock.y,o.x-rock.x);o.x=rock.x+cos(a)*(rock.r+r);o.y=rock.y+sin(a)*(rock.r+r)}
  }
  o.x=clamp(o.x,-640+r,640-r);o.y=clamp(o.y,-480+r,480-r);
 }
 step(dt,u){
  const p=this.p;this.fire-=dt;this.cool-=dt;this.inv-=dt;this.dash-=dt;this.pulse-=dt;this.ripple-=dt;this.wait-=dt;
  if(this.wait<=0&&this.remaining>0){this.spawn();this.remaining--;this.wait=max(.45,1.14-.12*this.wave-.12*this.hard)}
  const len=max(1,hypot(u.x,u.y));
  if(u.dash&&this.cool<=0){
   const a=u.x||u.y?atan2(u.y,u.x):p.a;
   p.vx=cos(a)*820;p.vy=sin(a)*820;this.dash=.19;this.inv=max(this.inv,.35);this.cool=this.dashRate;this.emit('dash');
  }
  if(this.dash<=0){p.vx=mix(p.vx,u.x/len*this.speed,dt*9);p.vy=mix(p.vy,u.y/len*this.speed,dt*9)}
  else this.burst(p.x,p.y,'#7eeaff',2,32);
  p.x+=p.vx*dt;p.y+=p.vy*dt;this.constrain(p,14);
  if(u.jump&&this.pulse<=0){
   this.pulse=this.pulseRate;this.ripple=.36;this.rx=p.x;this.ry=p.y;
   this.shots=this.shots.filter(b=>!b.hostile||dist(p,b)>205);
   for(const e of this.enemies)if(dist(p,e)<205)this.hit(e,10);
   this.emit('pulse');
  }
  let nearest=null,range=Infinity;
  for(const e of this.enemies){
   if(e.hp<=0)continue;
   const d=dist(p,e),angle=atan2(p.y-e.y,p.x-e.x);
   if(d<range){range=d;nearest=e}
   e.timer-=dt;e.flash-=dt;
   let v=0,a=angle;
   if(e.kind===0){v=95+this.hard*32;a+=.5*sin(this.time*3+e.y*.01)}
   if(e.kind===1){
    v=d>250?87:d<175?-68:40;if(d>=175&&d<=250)a+=1.57;
    if(e.timer<0){this.shoot(e,angle,175,true);e.timer=2.1-this.hard*.4}
   }
   if(e.kind===2){
    if(e.timer>0)v=64;
    else if(e.timer>-0.68){if(!e.charge){e.charge=1;e.lock=angle}}
    else if(e.timer>-1.15){a=e.lock;v=405}
    else{e.timer=1.6;e.charge=0}
   }
   if(e.kind===3){
    v=60;a+=d<190?1.35:.25;
    if(e.timer<0){
     const n=e.hp<e.maxHP*.5?14:10;
     for(let i=0;i<n;i++)this.shoot(e,T*i/n+this.time*.54,130+this.hard*26,true);
     e.timer=e.hp<e.maxHP*.5?1.4:2;
    }
   }
   e.a=a;e.x+=cos(a)*v*dt;e.y+=sin(a)*v*dt;this.constrain(e,e.r);
   if(dist(e,p)<e.r+12)this.hurt();
  }
  if(nearest){
   p.a=atan2(nearest.y-p.y,nearest.x-p.x);
   if(this.fire<=0){
    for(let j=0;j<this.bolts;j++)this.shoot(p,p.a+(j-(this.bolts-1)/2)*.065,580,false);
    this.fire=this.rate;
   }
  }else if(u.x||u.y)p.a=atan2(u.y,u.x);
  for(const b of this.shots){
   b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.hostile){
    if(this.rocks.some(o=>dist(o,b)<o.r))b.ttl=0;
    else if(dist(b,p)<17){b.ttl=0;this.hurt()}
   }else for(const e of this.enemies){
    if(e.hp>0&&!b.hits.has(e)&&dist(b,e)<e.r+5){
     b.hits.add(e);this.hit(e,this.damage);
     if(b.pierce--<=0){b.ttl=0;break}
    }
   }
  }
  this.shots=this.shots.filter(b=>b.ttl>0);
  this.enemies=this.enemies.filter(e=>e.hp>0);
  this.orbs=this.orbs.filter(o=>{if(dist(o,p)<32){this.hp=min(this.maxHP,this.hp+1);this.emit('hit');return false}return true});
  if(!this.done&&!this.remaining&&!this.enemies.length){
   if(this.wave===5)this.end(true,this.kills+' drones · '+this.time.toFixed(1)+' seconds');
   else{
    this.shots=[];this.choice=true;this.options=[];
    const pool=perks.map((_,i)=>i).filter(i=>!this.perks.includes(i));
    while(this.options.length<3)this.options.push(pool.splice(floor(this.rand()*pool.length),1)[0]);
    this.emit('upgrade');
   }
  }
  this.cam.x=mix(this.cam.x,clamp(p.x,-240,240),dt*7);this.cam.y=mix(this.cam.y,clamp(p.y,-250,250),dt*7);
 }
 stats(){return ['Hull '+this.hp+'/'+this.maxHP,'Wave '+this.wave+'/5',this.cool>0?'Dash '+this.cool.toFixed(1):'Dash ready',this.pulse>0?'Pulse '+this.pulse.toFixed(1):'Pulse ready']}
}
