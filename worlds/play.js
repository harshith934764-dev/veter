import {Race} from './coast.js';
import {Run} from './ember.js';
import {Arena,perks} from './nova.js';
import {titles,sizes,colors,clamp,hypot,max,min,round} from './core.js';
import {render} from './art.js';
const $=id=>document.getElementById(id),types=[Race,Run,Arena],slugs=['apex','ember','nova'];
const info=[
 ['Circuit racing','Race four rivals around coastal bends. Drift to charge your boost and finish in the top three.','Steer with ← → or A/D. Hold Gas, ↑ or W to accelerate. Brake with ↓. Cross green turbo strips. Space drifts, Shift boosts, R returns to the road. Follow the green arrow.'],
 ['Adventure platformer','Recover three sunstones and reach the gate. Ride lifts, outrun crumbling ledges and dodge sentries.','Move with ← → or A/D. Tap Space twice to double jump. Shift dashes through sentries. Jump on them to bounce. Every 12 sparks earns a life.'],
 ['Space survival','Survive five waves and defeat the Warden. Choose upgrades between waves to build your ship.','Move with WASD, arrows or the stick. Your ship fires automatically. Shift dashes, Space clears nearby threats. Green crosses repair your hull.']
];
let save={last:[1,1,1],times:{}};
try{const data=JSON.parse(localStorage.getItem('veter-worlds-1'));if(data?.times&&data.last?.length===3)save=data}catch{}
function persist(){try{localStorage.setItem('veter-worlds-1',JSON.stringify(save))}catch{}}
const canvas=$('game'),ctx=canvas.getContext('2d');
let kind=-1,level=1,world=null,mode='hub',last=0,acc=0,audio,enabled=false;
const keys=new Set(),held=new Map();
let tap=false,dash=false,reset=false,stickX=0,stickY=0;
function clear(){keys.clear();held.clear();stickX=stickY=0;tap=dash=reset=false;document.querySelectorAll('#pad button').forEach(b=>b.classList.remove('on'));if($('knob'))$('knob').style.transform=''}
function sound(type){
 if(!enabled||!audio)return;
 const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 const f={hit:740,win:660,loss:190,bump:95,jump:320,dash:240,pulse:140,upgrade:495}[type]||400;
 a.type=type==='bump'?'triangle':'sine';a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(f*(['loss','bump','dash'].includes(type)?.4:1.6),t+.13);
 v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.001,t+.25);a.connect(v);v.connect(audio.destination);a.start();a.stop(t+.26);
}
$('audio').onclick=()=>{
 enabled=!enabled;
 if(enabled)try{audio??=new AudioContext();audio.resume();sound('hit')}catch{enabled=false}
 $('audio').textContent=enabled?'Sound on':'Sound off';
};
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('player').requestFullscreen()}catch{$('full').textContent='Unavailable'}
};
if(!document.fullscreenEnabled)$('full').hidden=true;
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen'});
function hub(){
 mode='hub';clear();world=null;kind=-1;
 document.body.classList.remove('inGame');$('hub').hidden=false;$('player').hidden=true;
 document.title='VETER • 2D Worlds';$('titles').replaceChildren();
 types.forEach((Type,i)=>{
  const card=document.createElement('article');card.className='card';card.style.setProperty('--accent',colors[i]);
  const wins=Object.keys(save.times).filter(k=>k.startsWith(i+'-')).length;
  card.innerHTML='<canvas width="960" height="540" aria-hidden="true"></canvas><div class="desc"><div class="eyebrow">'+info[i][0]+'</div><h2>'+titles[i]+'</h2><p class="sub">'+info[i][1]+'</p><small>'+wins+' / '+sizes[i]+' stages cleared</small><button class="primary">Play '+titles[i]+' →</button></div>';
  card.onclick=()=>location.hash=slugs[i]+'/'+save.last[i];$('titles').append(card);
  const preview=new Type(1);preview.start=0;
  if(i===0){preview.cam.x=preview.p.x;preview.cam.y=preview.p.y}
  if(i===1){preview.p.x=445;preview.p.y=204;preview.cam.x=490;preview.p.ground=null}
  if(i===2){
   preview.note=0;preview.p.a=-.55;
   for(let j=0;j<6;j++){
    preview.spawn();const a=j*Math.PI/3-.55;
    Object.assign(preview.enemies[j],{x:190*Math.cos(a),y:157*Math.sin(a),kind:j%3,a:a+Math.PI});
   }
   for(let j=0;j<4;j++){preview.shoot(preview.p,-.55,580,false);const b=preview.shots.at(-1);b.x=30+j*33;b.y=-b.x*.6}
   preview.ripple=.16;preview.rx=preview.ry=0;
  }
  const cover=card.querySelector('canvas').getContext('2d');
  if(!i){cover.translate(480,270);cover.scale(1.65,1.65);cover.translate(-480,-270)}
  render(cover,preview);
 });
}
function updateHUD(){
 const stats=world.stats();
 Array.from($('hud').children).forEach((el,i)=>{if(el.textContent!==stats[i])el.textContent=stats[i]});
}
function screen(next){
 mode=next;clear();
 $('sheet').hidden=next==='run';$('pad').hidden=next!=='run';$('picker').hidden=next!=='menu';
 $('pause').disabled=next!=='run';$('pause').hidden=next!=='run';
 $('record').hidden=next==='choice';$('perks').hidden=next!=='choice';$('go').hidden=next==='choice';
 $('select').hidden=!['end','pause'].includes(next);$('again').hidden=next!=='end'||!world.win;
 const key=kind+'-'+level;
 $('record').textContent=save.times[key]?'Best time · '+save.times[key].toFixed(2)+'s':'Stage '+level+' of '+sizes[kind];
 $('label').textContent=info[kind][0]+'  /  '+String(level).padStart(3,'0');
 $('heading').textContent=next==='choice'?'Choose an upgrade':next==='pause'?'Paused':next==='end'?world.win?'Stage cleared':'Try again':titles[kind];
 $('summary').textContent=next==='choice'?'Wave '+world.wave+' cleared. Choose one for this run.':next==='end'?world.info:info[kind][1];
 $('go').textContent=next==='pause'?'Resume':next==='end'?world.win?level===sizes[kind]?'Back to games':'Next stage →':'Retry':'Start game';
 if(next==='choice'){
  $('perks').replaceChildren();
  world.options.forEach(i=>{
   const b=document.createElement('button');b.innerHTML='<b>'+perks[i][0]+'</b><small>'+perks[i][1]+'</small>';
   b.onclick=()=>{world.pick(i);start()};$('perks').append(b);
  });
 }
}
function build(){
 world=new types[kind](level,sound);
 $('name').textContent=titles[kind];document.title=titles[kind]+' • VETER';
 $('stage').value=level;$('stage').max=sizes[kind];$('total').textContent='/ '+sizes[kind];
 $('minus').disabled=level<=1;$('plus').disabled=level>=sizes[kind];$('help').textContent=info[kind][2];
 document.body.style.setProperty('--accent',colors[kind]);
 canvas.setAttribute('aria-label',titles[kind]+' stage '+level);
 setupPad();updateHUD();screen('menu');render(ctx,world);
}
function route(){
 const [slug,n]=location.hash.slice(1).split('/');kind=slugs.indexOf(slug);
 if(kind<0){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});document.body.style.removeProperty('--accent');hub();return}
 level=clamp(round(+n||save.last[kind]),1,sizes[kind]);
 $('hub').hidden=true;$('player').hidden=false;document.body.classList.add('inGame');
 build();window.scrollTo(0,0);
}
function stage(n){level=clamp(round(+n||1),1,sizes[kind]);history.replaceState(null,'','#'+slugs[kind]+'/'+level);build()}
function start(){
 screen('run');save.last[kind]=level;persist();acc=0;last=performance.now();
 if($('pad').getBoundingClientRect().bottom>innerHeight)$('pad').scrollIntoView({block:'nearest'});
}
function resume(){
 if(mode==='end'){
  if(world.win){if(level===sizes[kind]){location.hash='';return}stage(level+1)}
  else build();
 }
 start();
}
function pause(){if(mode==='run')screen('pause')}
$('go').onclick=resume;$('pause').onclick=pause;$('select').onclick=build;
$('restart').onclick=$('again').onclick=()=>{build();start()};
$('minus').onclick=()=>stage(level-1);$('plus').onclick=()=>stage(level+1);
$('stage').onchange=e=>stage(e.target.value);
$('home').onclick=()=>location.hash='';
function press(k){
 if(k==='Space'||k==='KeyW'&&kind===1||k==='ArrowUp'&&kind===1)tap=true;
 if(k==='ShiftLeft'||k==='ShiftRight'||k==='KeyX')dash=true;
 if(k==='KeyR')reset=true;
}
function setupPad(){
 const pad=$('pad');pad.replaceChildren();
 const group=()=>{const el=document.createElement('div');el.className='group';pad.append(el);return el};
 const left=group(),right=group();
 function btn(parent,id,text,primary=false){
  const b=document.createElement('button');b.textContent=text;if(primary)b.className='primary';parent.append(b);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,id);press(id);b.classList.add('on')};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{held.delete(e.pointerId);b.classList.remove('on')};
  b.oncontextmenu=e=>e.preventDefault();
 }
 if(kind!==2){btn(left,'ArrowLeft','←');btn(left,'ArrowRight','→')}
 else{
  left.innerHTML='<div id="stick" aria-label="Move"><div id="knob"></div></div>';
  const stick=$('stick');
  const move=e=>{
   const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=max(29,hypot(x,y));
   stickX=x/d;stickY=y/d;$('knob').style.transform='translate('+stickX*29+'px,'+stickY*29+'px)';
  };
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)};
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)};
  stick.onlostpointercapture=()=>{stickX=stickY=0;$('knob').style.transform=''};
 }
 if(!kind){btn(left,'KeyR','Reset');btn(right,'ArrowDown','Brake');btn(right,'Space','Drift');btn(right,'ShiftLeft','Boost');btn(right,'ArrowUp','Gas',true)}
 else{btn(right,'ShiftLeft','Dash');btn(right,'Space',kind===1?'Jump':'Pulse',true)}
}
function read(){
 const heldKeys=Array.from(held.values()),down=(...codes)=>codes.some(k=>keys.has(k)||heldKeys.includes(k));
 const up=down('KeyW','ArrowUp'),brake=down('KeyS','ArrowDown');
 const u={x:stickX+Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft')),y:stickY+Number(brake)-Number(up),up,down:brake,a:down('Space'),b:down('ShiftLeft','ShiftRight','KeyX'),jump:tap,dash,reset};
 tap=dash=reset=false;return u;
}
window.addEventListener('keydown',e=>{
 if(mode==='hub'||e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat){if(mode==='pause')start();else pause()}return}
 if(mode!=='run')return;
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 if(!e.repeat){keys.add(e.code);press(e.code)}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('hashchange',route);
function frame(now){
 if(mode==='run'){
  acc+=clamp((now-last)/1000,0,.12);last=now;
  while(acc>=1/90&&!world.done&&!world.choice){world.tick(1/90,read());acc-=1/90}
  render(ctx,world);updateHUD();
  if(world.done){
   if(world.win){const id=kind+'-'+level;save.times[id]=min(save.times[id]||Infinity,world.time);save.last[kind]=min(level+1,sizes[kind]);persist()}
   screen('end');
  }else if(world.choice)screen('choice');
 }
 requestAnimationFrame(frame);
}
route();requestAnimationFrame(frame);
