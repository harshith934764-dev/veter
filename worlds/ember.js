import {World,clamp,mix,dist,sin,cos,abs,floor,min,max} from './core.js';
export class Run extends World{
 constructor(level,emit){
  super(1,level,emit);
  const rand=this.rand;
  this.theme=(level-1)%4;this.tiles=[];this.gems=[];this.foes=[];this.coins=0;
  this.lives=4;this.keys=0;this.flag=0;this.inv=0;this.cool=0;this.dash=0;
  this.p={x:130,y:300,v:0,vy:0,face:1,ground:0,jumps:2,coyote:.1};
  const length=19+floor(this.hard*11);
  let x=0,y=380;
  for(let i=0;i<=length;i++){
   const checkpoint=i%6===0||i===length;
   const w=checkpoint?300:150+floor(rand()*105);
   const type=checkpoint?'safe':i%5===2?'lift':i%5===4?'crumble':'grass';
   const p={x,y,w,type,base:y,id:i,phase:rand()*6,fall:0};
   this.tiles.push(p);
   const key=i===4||i===10||i===16;
   if(key)this.gems.push({tile:p,dx:w*.5,dy:-66,key:true});
   else if(i>0&&i<length){
    for(let j=0;j<3;j++)this.gems.push({tile:p,dx:w*(.28+j*.22),dy:-46-(j===1?14:0)});
   }
   if(!checkpoint&&!key&&i%3===0)this.foes.push({tile:p,x:x+w/2,y:y-18,phase:rand()*6});
   x+=w+74+rand()*92+35*this.hard;
   y=clamp(y+floor(rand()*141)-70,230,440);
  }
  this.exit=this.tiles.at(-1).x+210;this.cam={x:400,y:245};this.buffer=0;
 }
 spawn(){
  const tile=this.tiles[this.flag];
  Object.assign(this.p,{x:tile.x+64,y:tile.y-25,vy:0,v:0,jumps:2,ground:this.flag,coyote:.1});
  this.dash=0;this.cool=0;this.inv=1.3;
 }
 hurt(fall=false){
  if(this.inv>0&&this.p.y<650)return;
  this.lives--;this.shake=8;this.emit('bump');this.burst(this.p.x,this.p.y,'#ff5943',22);
  if(!this.lives)this.end(false,this.keys+' / 3 sunstones · '+this.coins+' sparks');
  else if(fall)this.spawn();
  else{
   this.inv=1.45;
   this.say("Sentry hit · Jump on it or dash through");
  }
 }
 step(dt,u){
  const p=this.p;
  this.inv-=dt;this.cool-=dt;this.dash-=dt;this.buffer-=dt;
  if(u.jump)this.buffer=.13;
  if(p.ground!==null)p.coyote=.11;else p.coyote-=dt;
  if(u.x)p.face=Math.sign(u.x);
  if(this.buffer>0&&p.jumps>0){
   if(p.coyote<=0&&p.jumps===2)p.jumps=1;
   p.vy=-502;p.jumps--;p.ground=null;p.coyote=0;this.dash=0;this.buffer=0;
   this.burst(p.x,p.y+19,'#ffe4a2',8,90);this.emit('jump');
  }
  if(u.dash&&this.cool<=0){
   this.cool=.9;this.dash=.165;p.vy=0;p.ground=null;this.emit('dash');
  }
  const was=p.y;
  if(this.dash>0){
   p.v=p.face*660;this.burst(p.x,p.y,'#ffbf5d',2,55);
  }else{
   p.v=mix(p.v,u.x*265,min(1,dt*15));
   p.vy=min(780,p.vy+dt*1270);
  }
  p.x=clamp(p.x+p.v*dt,14,this.exit+70);p.y+=p.vy*dt;
  const previous=p.ground;p.ground=null;
  for(const tile of this.tiles){
   const before=tile.y;
   if(tile.type==='lift')tile.y=tile.base+sin(this.time*1.7+tile.phase)*29;
   if(tile.fall>0){tile.fall+=dt;if(tile.fall>3.5)tile.fall=0}
   if(tile.fall>.78)continue;
   if(p.x<tile.x-11||p.x>tile.x+tile.w+11)continue;
   if(p.vy>=0&&this.dash<=0&&((was+22<=before+.8&&p.y+22>=tile.y)||previous===tile.id)){
    p.y=tile.y-22;p.vy=0;p.jumps=2;p.ground=tile.id;
    if(tile.type==='crumble'&&!tile.fall)tile.fall=.01;
    if(tile.type==='safe'&&tile.id>this.flag&&tile.id!==this.tiles.length-1&&this.keys>=floor(tile.id/6)){
     this.flag=tile.id;this.say('Checkpoint saved');this.emit('hit');
    }
   }
  }
  if(p.y>625)this.hurt(true);
  for(const g of this.gems){
   if(!g.got&&abs(p.x-g.tile.x-g.dx)<32&&abs(p.y-g.tile.y-g.dy)<(g.key?55:38)){
    g.got=true;
    if(g.key){this.keys++;this.say('Sunstone '+this.keys+' / 3')}
    else if(++this.coins%12===0){this.lives++;this.say('12 sparks · Extra life')}
    this.emit('hit');this.burst(g.tile.x+g.dx,g.tile.y+g.dy,'#ffd577');
   }
  }
  for(const e of this.foes){
   if(e.dead)continue;
   e.x=e.tile.x+e.tile.w*(.5+.32*sin(this.time*(2+this.hard)+e.phase));e.y=e.tile.y-18;
   if(abs(p.x-e.x)<29&&abs(p.y-e.y)<33){
    if(this.dash>0||p.vy>0&&was<e.y-20){
     e.dead=true;this.burst(e.x,e.y,'#97e5eb');this.emit('hit');
     if(this.dash<=0){p.vy=-360;p.jumps=1;p.ground=null}
    }else this.hurt();
   }
  }
  if(p.x>=this.exit-18&&p.ground===this.tiles.length-1){
   if(this.keys===3)this.end(true,this.coins+' sparks · '+this.time.toFixed(1)+' seconds');
   else{const missing=this.gems.find(g=>g.key&&!g.got);this.say('Missing sunstone · Returning to trail');this.flag=6*floor(missing.tile.id/6);this.spawn()}
  }
  this.cam.x=mix(this.cam.x,max(415,p.x+140*p.face),dt*5);
  this.cam.y=mix(this.cam.y,clamp(p.y-35,180,290),dt*4);
 }
 stats(){return ['Lives '+this.lives,'Stones '+this.keys+'/3','Sparks '+this.coins,this.cool>0?'Dash '+this.cool.toFixed(1):'Dash ready']}
}
