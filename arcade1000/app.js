import {game,catalog,families,missions,moves} from './engine.js';
import {draw} from './draw.js';
const $=id=>document.getElementById(id);
const board=$('game'),c=board.getContext('2d');
c.scale(2,2);
let store={saved:[],bests:{},wins:{},last:0},sound=false,ctx;
try{Object.assign(store,JSON.parse(localStorage.getItem('veter-arcade-1000-v1')))}catch{}
function save(){try{localStorage.setItem('veter-arcade-1000-v1',JSON.stringify(store))}catch{}}
function art({id,f,r,m}){
 const hue=(f*37+194+r*11+m*23)%360;
 const a='hsl('+hue+' 73% 38%)',b='hsl('+((hue+53)%360)+' 83% 63%)',g='hsl('+((hue+157)%360)+' 92% 73%)';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const dot=(x,y,d,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" fill="'+fill+'"/>';
 const rect=(x,y,w,h,fill,rad=6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+rad+'"/>';
 const txt=(x,y,text,size=36)=>'<text x="'+x+'" y="'+y+'" font-family="system-ui" font-size="'+size+'" text-anchor="middle" font-weight="900" fill="white">'+text+'</text>';
 const icons=[
  ()=>rect(-58,29,116,20,g)+rect(-58,8,18,33,g)+rect(40,8,18,33,g)+dot(-16,1,18,'white')+dot(17,-32,12,g)+dot(-39,-54,7,'white'),
  ()=>dot(0,0,59,g)+dot(0,0,46,a)+dot(0,0,16,'#151d37')+dot(43,-29,16,'white'),
  ()=>repeat(9,i=>rect((i%3)*40-57,Math.floor(i/3)*40-57,34,34,(i+r)%3===0?g:i===4?'white':'#141b4388')),
  ()=>rect(-54,-54,108,108,'#0b123d99',20)+txt(0,22,['+','−','×','÷','%','²','?','½','^','()'][r],68),
  ()=>'<path d="M-55 37V-38H13V0H-17V45H51V-49" stroke="'+g+'" stroke-width="14" stroke-linejoin="round" fill="none"/>'+dot(-55,37,13,'white')+dot(51,-49,12,'white'),
  ()=>'<path d="M0 -65L15 -22L53 -44L26 -6L69 10L21 18L37 57L0 30L-41 55L-21 13L-67 5L-22 -10L-46 -51L-9 -23Z" fill="'+g+'"/>'+dot(0,0,12,'white'),
  ()=>rect(-65,-6,130,12,g)+rect(-36,-23,72,46,'white',20)+dot(-12,-2,6,a)+dot(12,-2,6,a)+repeat(2,i=>rect(i*110-75,-24,40,8,g)+rect(i*110-61,13,12,29,g)),
  ()=>repeat(16,i=>rect((i%4)*30-58,Math.floor(i/4)*30-58,25,25,(i*r+i+1)%5<2?g:'#11193f99')),
  ()=>rect(-74,-40,70,80,g)+rect(1,-40,70,80,'#101737a8')+txt(-40,18,'A',54)+txt(36,18,String.fromCharCode(66+r),54),
  ()=>dot(35,-34,31,g)+dot(35,-34,21,a)+dot(-45,39,20,'white')+repeat(5,i=>dot(-28+i*11,23-i*10,3,'white'))
 ];
 return '<svg viewBox="0 0 320 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'+rect(0,0,320,180,a,0)+dot(270,154,136,b)+dot(33,8,78,'#ffffff16')+
 repeat(16,i=>dot((i*73+id*13)%320,(i*i*31+id*27)%180,1+i%3,'#ffffff66'))+
 '<g transform="translate(160 88) rotate('+((r*7+m*3)%32-16)+')">'+icons[f]()+'</g></svg>';
}
let genre=-1,page=0,selection=[],item,s,playing=false,last=0,stamp=0,prevScroll=0;
const num=id=>String(id).padStart(4,'0');
const featured=catalog[(Math.floor(Date.now()/86400000)*17)%1000];
$('feature').href='#'+featured.id;
$('feature').innerHTML=art(featured)+'<div><span class="kicker">DAILY PICK  /  '+featured.family.genre.toUpperCase()+'</span><b>'+featured.title+'</b></div><i>▶</i>';
$('mission').insertAdjacentHTML('beforeend',missions.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join(''));
$('genres').innerHTML=['All',...families.map(f=>f.genre)].map((n,i)=>'<button data-filter="'+(i-1)+'">'+n+'</button>').join('');
function browse(){
 const term=$('search').value.trim().toLowerCase().replace(/^#/,'');
 const mission=$('mission').value,list=$('list').value;
 selection=catalog.filter(k=>(genre<0||genre===k.f)&&(mission===''||k.m===+mission)&&
  (list==='all'||list==='saved'&&store.saved.includes(k.id)||list==='new'&&!(k.id in store.bests)||list==='won'&&store.wins[k.id])&&
  (!term||+term===k.id||[k.title,k.family.name,k.family.genre,k.rule,k.goal].join(' ').toLowerCase().includes(term)));
 const pages=Math.max(1,Math.ceil(selection.length/24));page=Math.min(page,pages-1);
 $('shelf').innerHTML=selection.slice(24*page,24*page+24).map(k=>{
  const fav=store.saved.includes(k.id);
  return '<article class="tile"><a href="#'+k.id+'">'+art(k)+'<div class="desc"><small>#'+num(k.id)+'  /  '+k.family.genre+(store.wins[k.id]?'  ✓':'')+'</small><h3>'+k.title+'</h3><p>'+k.rule+'</p></div></a><button class="star" aria-label="Save '+k.title+'" aria-pressed="'+fav+'" data-save="'+k.id+'">'+(fav?'★':'☆')+'</button></article>';
 }).join('')||'<p>No games match these filters.</p>';
 $('count').textContent=selection.length.toLocaleString('en-IN')+' games';
 $('progress').textContent=Object.keys(store.wins).length+' / 1,000 cleared';
 $('page').textContent=(page+1)+' / '+pages;
 $('prev').disabled=!page;$('next').disabled=page+1>=pages;
 $('continue').hidden=!store.last;$('continue').textContent='Last played · #'+num(store.last);
 for(const btn of $('genres').children)btn.classList.toggle('chosen',+btn.dataset.filter===genre);
}
function toggle(id){
 if(store.saved.includes(id))store.saved=store.saved.filter(i=>i!==id);else store.saved.push(id);
 save();if(item)stats();else browse();
}
$('shelf').onclick=e=>{const id=e.target.dataset.save;if(id)toggle(+id)};
$('genres').onclick=e=>{if(e.target.dataset.filter!==undefined){genre=+e.target.dataset.filter;page=0;browse()}};
for(const key of ['search','mission','list'])$(key).oninput=()=>{page=0;browse()};
for(const key of ['prev','next'])$(key).onclick=()=>{page+=key==='next'?1:-1;browse();$('genres').scrollIntoView()};
function random(){
 let pool=selection.filter(k=>k!==item);
 if(!pool.length)pool=catalog.filter(k=>k!==item);
 location.hash=pool[Math.floor(Math.random()*pool.length)].id;
}
$('random').onclick=$('other').onclick=random;
$('continue').onclick=()=>location.hash=store.last;
$('favorite').onclick=()=>toggle(item.id);
$('fresh').onclick=()=>{
 const remaining=selection.filter(k=>k!==item&&!store.wins[k.id]);
 const pool=remaining.length?remaining:catalog.filter(k=>k!==item&&!store.wins[k.id]);
 if(pool.length)location.hash=pool[Math.floor(Math.random()*pool.length)].id;else random();
};
$('back').onclick=()=>location.hash='';
$('audio').onclick=()=>{
 sound=!sound;
 if(sound){try{ctx??=new AudioContext();ctx.resume()}catch{sound=false}}
 $('audio').textContent=sound?'Sound on':'Sound off';
};
function notify(event){
 if(sound&&ctx){
  const tone=ctx.createOscillator(),volume=ctx.createGain();
  tone.frequency.value={hit:620,miss:170,win:950,loss:105}[event];
  volume.gain.value=.075;volume.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
  tone.connect(volume);volume.connect(ctx.destination);tone.start();tone.stop(ctx.currentTime+.2);
 }
 if(event==='win'||event==='loss'){
  playing=false;store.bests[item.id]=Math.max(store.bests[item.id]||0,s.score);
  if(s.win)store.wins[item.id]=true;
  save();stats();hud();cover(s.win?'Mission cleared':'Try again',s.score+' points · '+s.hits+' hits · '+s.errors+' misses','Play again');
 }else{
  $('status').textContent=event==='hit'?'Nice!  ×'+s.streak:'Miss · Try the next one';
  stamp=s.t;
 }
}
function cover(title,body,button){
 $('fresh').hidden=!s.ended;$('cover').hidden=false;$('result').textContent=title;$('caption').textContent=body;$('start').textContent=button;$('pause').disabled=true;
}
function stats(){
 $('favorite').textContent=store.saved.includes(item.id)?'★ Saved':'☆ Save';
 $('best').textContent='Personal best · '+(store.bests[item.id]||0)+(store.wins[item.id]?'   ✓ Cleared':'');
}
function hud(){
 const m=item.m;
 const meter=[s.points+' / 7',s.points+' / 4',s.streak+' / 5 chain',s.points+' / 9 banked',s.points+' / 8','You '+s.points+' · Rival '+s.rival,s.points+' / 8',Math.ceil(s.energy)+' energy',s.points+' / 11',s.points+' / 12'][m];
 const values={meter,timer:Math.max(0,Math.ceil(s.time))+'s',score:s.score+' pts',special:m===3?'Bank +'+s.bank:m===8?'Stake +'+s.stake+' · Switch':s.double?'Double on · Cancel':'Double next'};
 for(const key in values)if($(key).textContent!==values[key])$(key).textContent=values[key];
 $('special').disabled=!playing||m===9&&!s.points||m===3&&!s.bank;
 $('undo').disabled=!playing||!s.q.undo?.length;
 if(playing&&s.t-stamp>1.1&&$('status').textContent)$('status').textContent='';
}
function setup(){
 playing=false;stamp=0;s=game(item,Date.now()^item.id,notify);
 $('status').textContent='';$('special').hidden=![3,8,9].includes(item.m);$('undo').hidden=item.f!==7;
 stats();draw(c,s);hud();cover(item.family.name,item.goal,'Start game');
}
function route(){
 const next=catalog[Number(location.hash.slice(1))-1];
 if(!item&&next)prevScroll=scrollY;
 item=next;playing=false;document.body.classList.toggle('playing',!!item);
 $('browse').hidden=!!item;$('play').hidden=!item;
 if(!item){browse();scrollTo(0,prevScroll);document.title='Arcade 1000 · VETER Games';return}
 scrollTo(0,0);document.title=item.title+' · VETER Games';
 $('category').textContent='#'+num(item.id)+'   /   '+item.family.genre;
 $('name').textContent=item.title;$('rule').innerHTML='<strong>'+item.rule+'</strong>';
 $('how').textContent=item.family.help;$('goal').textContent=item.goal;
 board.setAttribute('aria-label',item.title+' — '+item.family.help);setup();
}
function start(){
 if(s.ended)setup();
 store.last=item.id;store.bests[item.id]??=0;save();
 playing=true;$('cover').hidden=true;$('pause').disabled=false;last=performance.now();
 board.focus({preventScroll:true});$('start').blur();
 if($('pause').getBoundingClientRect().bottom>innerHeight)$('pause').scrollIntoView({block:'nearest'});
}
function pause(){
 if(!playing)return;playing=false;s.dir=0;s.held=false;
 cover('Paused',item.rule,'Resume');
}
$('pause').onclick=pause;$('start').onclick=start;$('restart').onclick=()=>{setup();start()};
$('special').onclick=()=>s.action();$('undo').onclick=()=>s.undo();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
function point(e){
 const b=board.getBoundingClientRect();return [(e.clientX-b.left)*480/b.width,(e.clientY-b.top)*480/b.height];
}
board.onpointerdown=e=>{
 if(!playing||!e.isPrimary)return;
 board.setPointerCapture(e.pointerId);s.tap(...point(e));
};
board.onpointermove=e=>{
 if(!playing)return;
 const [x,y]=point(e);
 if(item.f===0&&(e.buttons||e.pointerType==='mouse'))s.tap(x,y);
 if(item.f===9&&!s.q.rolling&&y<397)s.q.angle=Math.atan2(y-398,x-240);
};
board.onpointerup=board.onpointercancel=()=>{if(s)s.held=false};
window.addEventListener('keydown',e=>{
 if(!item||e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.key;
 if(key==='Escape'||key==='p'){if(playing)pause();else if(!s.ended)start();return}
 if(!playing||e.target.tagName==='BUTTON'&&(key===' '||key==='Enter'))return;
 if(key===' '||key.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 if(key==='b')s.action();if(key==='u')s.undo();
 const f=item.f,i=Number(key)-1;
 if(key===' '&&[1,6,9].includes(f))s.tap(240,410);
 if(i>=0&&i<9&&f===2)s.tap(110+i%3*123,130+Math.floor(i/3)*123);
 if(i>=0&&i<4&&(f===3||f===8))s.tap(120+i%2*220,240+Math.floor(i/2)*127);
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
 if(dir){
  if(f===0||f===9)s.dir=dir[0]||dir[1];
  if(f===4){
   const move=moves(s.q.pos,item.r,s.q.walls).find(d=>Math.sign(d.dx)===dir[0]&&Math.sign(d.dy)===dir[1]);
   if(move)s.tap(80+move.to%6*64,96+Math.floor(move.to/6)*64);
  }
 }
});
window.addEventListener('keyup',e=>{if(s){if(e.key===' ')s.held=false;if(e.key.startsWith('Arrow'))s.dir=0}});
function frame(now){
 if(playing){s.step(Math.min(.12,Math.max(0,(now-last)/1000)));last=now;draw(c,s);hud()}
 requestAnimationFrame(frame);
}
window.addEventListener('hashchange',route);browse();route();requestAnimationFrame(frame);
