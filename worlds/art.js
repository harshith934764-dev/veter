import {random,mix,cos,sin,abs,atan2,hypot,max,min,floor,T,PI,clamp} from './core.js';
let c;
const cream='#fff4d4',night='#14182c',teal='#7cfff2',pink='#ff6489';
function box(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function ball(x,y,r,col,stroke=0){c.beginPath();c.arc(x,y,r,0,T);if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
function path(points,col,w=0){
 c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
}
function local(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function grad(y,h,...cols){const g=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function label(text,x,y,size=15,col=cream){c.font='800 '+size+'px system-ui';c.textAlign='center';c.fillStyle=col;c.fillText(text,x,y)}
const terrain=[
 ['#208f83','#19766b','#163d46','#65bd73','#f6ce8a'],
 ['#df8258','#bb5b4a','#652e44','#e8aa60','#ffd59c'],
 ['#456b99','#394872','#1a244c','#7dd5d3','#91eaff'],
 ['#8c619a','#714578','#412958','#ff9caa','#ffdb90']
];
function racer(s){
 const [field,low,tree,leaf,edge]=terrain[s.theme],p=s.p;
 box(-2200,-2100,4400,4200,field);
 for(const o of s.trees){
  if(abs(o.x-s.cam.x)>650||abs(o.y-s.cam.y)>425)continue;
  const {x,y,size:r}=o;
  ball(x+7,y+11,r,low);
  if(o.t<.15){ball(x,y,r*.7,edge);ball(x-4,y-6,r*.43,'#ffffff5c');continue}
  ball(x,y,r,tree);ball(x-r*.14,y-r*.21,r*.78,leaf);ball(x+r*.4,y-r*.34,r*.44,leaf);
  ball(x-r*.24,y-r*.5,r*.3,'#ffffff28');
 }
 const coords=s.road.flatMap(q=>[q.x,q.y]);coords.push(...coords.slice(0,2));
 c.lineJoin='round';c.lineCap='butt';
 const w=s.width;
 path(coords,low,2*w+46);path(coords,edge,2*w+24);path(coords,'#f5f0db',2*w+12);
 c.setLineDash([22,22]);path(coords,'#e95e47',2*w+12);c.setLineDash([]);
 path(coords,'#262b3b',2*w-5);path(coords,'#414758',2*w-20);
 c.setLineDash([23,27]);path(coords,'#ffffff51',3);c.setLineDash([]);
 for(let i=0;i<240;i+=12){
  const q=s.at(i);if(abs(q.x-s.cam.x)>630||abs(q.y-s.cam.y)>380)continue;
  local(q.x,q.y,q.a,()=>{
   if(!i){
    for(let j=0;j<3;j++)for(let k=-9;k<9;k++)box(j*9,k*w/9,9,w/9+.5,(j+k)%2?cream:night);
    for(const sign of [-1,1]){box(-68,sign*(w+30)-12,132,24,night,4);label('V E T E R',0,sign*(w+30)+5,14,'#c4ff70')}
   }else{
    for(const offset of [-w+20,w-20])path([-9,offset-7,1,offset,-9,offset+7],cream,3);
    const sign=sin(s.at(i+4).a-q.a)>0?-1:1;
    box(-26,sign*(w+21)-8,52,16,night,4);
    for(let j=-1;j<=1;j++)path([j*13-4,sign*(w+21)-5,j*13+2,sign*(w+21),j*13-4,sign*(w+21)+5],'#c8ff54',3);
   }
  });
 }
 for(const pad of s.pads){
  const pt=s.at(pad.k);
  local(pt.x,pt.y,pt.a,()=>{
   const y=43*pad.side;
   box(-31,y-22,62,44,'#16392e',7);
   for(const i of [-1,0,1])path([i*16-7,y-14,i*16+4,y,i*16-7,y+14],'#bdff6c',6);
  });
 }
 for(const o of s.marks)local(o.x,o.y,o.a,()=>{box(-12,-11,10,4,'#0e102846');box(-12,7,10,4,'#0e102846')});
 for(const car of [...s.cars.slice(1),p]){
  if(car.finish&&car!==p)continue;
  local(car.x,car.y,car.a,()=>{
   if(car.boost)for(const y of [-7,7])path([-18,y-4,-40-10*sin(s.time*77),y,-18,y+4],teal);
   box(-23,-12,50,30,'#0a0d2580',9);
   for(const y of [-15,10])for(const x of [-17,9])box(x,y,11,6,night,2);
   box(-22,-13,46,26,car.paint,7);
   box(-21,-8,43,3,'#ffffff81',1);
   path([-11,-10,7,-10,13,-7,13,7,7,10,-11,10,-15,6,-15,-6],'#111c33');
   box(-7,-8,12,16,car.paint,3);
   path([7,-8,12,-6,12,6,7,8],'#89bbca');
   for(const y of [-10,5]){box(19,y,5,5,cream,1);box(-22,y,4,5,'#ff3238',1)}
   box(-21,-14,4,28,'#151527',1);
  });
 }
 const aim=s.at(p.k+8),a=atan2(aim.y-p.y,aim.x-p.x);
 local(p.x,p.y,a,()=>{path([49,-10,60,0,49,10],'#192034',8);path([49,-10,60,0,49,10],'#bcff47',4)});
}
function trackMap(s){
 local(841,88,0,()=>{
  box(-96,-68,192,136,'#090d21c9',18);
  const points=s.road.flatMap(q=>[q.x*.082,q.y*.071]);points.push(...points.slice(0,2));
  path(points,'#e7e9ea87',4);
  for(const p of [...s.cars.slice(1),s.p]){ball(p.x*.082,p.y*.071,p.i?4:7,night);ball(p.x*.082,p.y*.071,p.i?3:5,p.paint)}
 });
 const p=s.p;box(23,489,185,29,'#151527dd',9);box(32,500,s.charge*1.65,7,'#baff59',4);
 if(s.start>0){ball(480,220,58,'#111529b8');label(Math.ceil(s.start),480,241,60,'#bdff6c')}
 else if(cos(p.a-s.at(p.k).a)<-.35)label('WRONG WAY · RESET',480,77,21,'#ffdb8b');
}
const skies=[
 ['#695385','#e88063','#ffd990','#b25249','#6c374d','#33243d','#ffb447'],
 ['#294e80','#4faeb6','#f9deab','#408b91','#305563','#172e48','#92da8d'],
 ['#4f397d','#aa629c','#ffc48a','#834779','#52365d','#221b39','#fb9ad5'],
 ['#265372','#69a8d0','#ffe7cd','#6083aa','#384971','#182947','#bcf7ff']
];
function backdrop(s){
 const [a,b,d,e,f,g]=skies[s.theme];
 box(0,0,960,540,grad(0,540,a,b,d,d));
 const sun=725-s.cam.x*.02;
 for(let i=5;i>0;i--)ball(sun,143,51+i*17,'#fff4b310');
 ball(sun,143,58,'#fff0bc');
 for(let i=0;i<15;i++){
  const x=((i*179-s.cam.x*.07-s.time*4)%1160+1160)%1160-100,y=58+i*47%160;
  box(x,y,80+i%3*40,6,'#fff6c657',5);box(x+35,y-7,55,9,'#fff6c638',6);
 }
 for(let l=0;l<3;l++){
  const pts=[-10,560];
  for(let x=-10;x<990;x+=7){
   const u=x+s.cam.x*(.13+l*.16)+l*493;
   const y=267+l*77+sin(u*.013)*38+sin(u*.024)*15+cos(u*.051)*6;
   pts.push(x,y);
   if(l>0&&x%3===0){
    const h=46+l*14+27*sin(u*.164);
    for(let j=0;j<3;j++)path([x,y-h+j*h*.22,x-12-j*3,y-h*.48+j*h*.28,x+12+j*3,y-h*.48+j*h*.28],l===1?f:g);
   }
  }
  path([...pts,990,560],[e,f,g][l]);
 }
 for(let i=0;i<6;i++){
  const x=510+40*i-s.cam.x*.06+s.time*9,y=90+sin(i*5+s.time)*21;
  path([x-9,y+sin(s.time*5)*4,x,y+4,x+8,y+sin(s.time*5)*4],g,2);
 }
}
function runner(s){
 const [,,,,shadow,rock,grass]=skies[s.theme],p=s.p;
 for(const tile of s.tiles){
  if(tile.x>s.cam.x+650||tile.x+tile.w<s.cam.x-650||tile.fall>.78)continue;
  const {x,y,w,type}=tile;
  local(x+(tile.fall?3*sin(s.time*74):0),y,0,()=>{
   if(type==='lift'){
    for(let i=0;i<2;i++){const xx=i?w-34:34;box(xx-4,-43,8,92,shadow);box(xx-7,-48,14,12,teal,3)}
    box(0,0,w,26,rock,8);box(0,0,w,6,teal,4);
    for(let j=0;j<3;j++)path([w/2+j*18-24,20,w/2+j*18-18,13,w/2+j*18-12,20],teal,2);
   }else if(type==='crumble'){
    for(let i=0;i<6;i++){box(i*w/6,0,w/6-2,34+sin(i)*8,rock,4);box(i*w/6,0,w/6-2,7,tile.fall?'#fd565e':'#e96d45',2)}
   }else{
    box(0,0,w,560,rock);box(0,0,w,34,shadow);
    for(let j=0;j<w-22;j+=23){
     const h=23+18*sin(j*19+tile.id);
     path([j,14,j+12,48+h,j+23,14],shadow);
     path([j,-17-h*.3,j+12,0,j+18,-12,j+17,7,j,7],grass);
     box(j+2,53+h,16,8,'#ffffff0b',3);
    }
    box(-3,-2,w+6,13,grass,5);box(1,0,w-2,3,'#fff4bb');
    if(type==='safe'&&tile.id<s.tiles.length-1){
     box(35,-94,5,95,rock);path([39,-91,98,-78,39,-57],tile.id<=s.flag?teal:cream);
    }
   }
  });
 }
 const y=s.tiles.at(-1).y;
 local(s.exit,y,0,()=>{
  box(-50,-132,100,132,shadow,36);box(-37,-116,74,115,night,30);
  if(s.keys===3)box(-33,-113,66,112,grad(-115,112,teal,'#429baa'),30);
  for(let j=-1;j<2;j++)ball(j*22,-132,8,s.keys>j+1?'#ffffae':night);
 });
 for(const o of s.gems)if(!o.got&&abs(o.tile.x-s.cam.x)<780){
  const x=o.tile.x+o.dx,y=o.tile.y+o.dy+sin(s.time*3+x)*4,r=o.key?17:8;
  ball(x,y,r*1.7,'#fff6742b');
  path([x,y-r,x+r*.78,y,x,y+r,x-r*.78,y],o.key?teal:'#ffe477');
  path([x,y-r,x,y+r,x-r*.78,y],cream);
  if(o.key)ball(x,y,23,'#ddfff2aa',2);
 }
 for(const e of s.foes)if(!e.dead)local(e.x,e.y,0,()=>{
  box(-19,-11,38,26,night,9);box(-16,-15,32,17,'#9b3660',6);box(-10,-7,20,5,'#ff7e66',2);
  for(const n of [-1,1])ball(n*12,13,5,'#181826');
 });
 local(p.x,p.y,0,()=>{
  if(s.inv>0&&floor(s.time*14)%2)c.globalAlpha=.5;
  c.scale(p.face,1);
  const stride=p.ground===null?5:sin(s.time*17)*abs(p.v)/28;
  for(let i=0;i<2;i++)box(-10+i*12+(i?stride:-stride),10,9,12,night,3);
  path([-5,-3,-34,8+5*sin(s.time*8),-49,-7+6*cos(s.time*8),-34,-3,-8,-13],'#ff6842');
  box(-12,-7,24,23,'#283650',6);box(-15,-10,30,7,'#ff7343',3);
  path([-16,-14,-17,-33,-4,-24,11,-23,20,-31,18,-8,-14,-7],'#ff9452');
  box(-16,-23,35,20,'#ffa854',7);box(-6,-19,26,13,night,5);
  box(1,-16,4,7,teal,2);box(12,-16,4,7,teal,2);box(-16,-10,9,5,cream,3);
 });
}
function space(s){
 const hues=['#33316b','#114560','#4d254f','#1a474b'];
 box(0,0,960,540,grad(0,540,'#070d20',hues[s.theme],'#12122e'));
 for(let i=0;i<150;i++){
  const x=(i*137-s.cam.x*.18+960)%960,y=(i*i*23-s.cam.y*.18+540)%540;
  ball(x,y,1+i%3*.35,i%7?'#ffffff51':cream);
 }
 const x=728-s.cam.x*.26,y=128-s.cam.y*.26;
 ball(x,y,99,'#afabff15');ball(x,y,88,grad(y-88,176,'#a19be486','#43387e32'));
 local(x,y,-.32,()=>{c.beginPath();c.ellipse(0,0,143,18,0,0,T);c.strokeStyle='#a9bdfc59';c.lineWidth=6;c.stroke()});
}
function arena(s){
 const p=s.p;
 box(-640,-480,1280,960,'#080d28a0');
 for(let i=-640;i<=640;i+=80)path([i,-480,i,480],'#b0f2ff12',1);
 for(let i=-480;i<=480;i+=80)path([-640,i,640,i],'#b0f2ff12',1);
 path([-640,-480,640,-480,640,480,-640,480,-640,-480],'#76cafa88',5);
 for(const o of s.rocks)local(o.x,o.y,o.x,()=>{
  const r=o.r;
  path([-r,-r*.4,-r*.3,-r,r*.65,-r*.72,r,r*.38,r*.15,r,-r*.79,r*.64],'#474b79');
  path([-r,-r*.4,-r*.3,-r,r*.65,-r*.72,0,-r*.34],'#8785a9');
  ball(-6,5,r*.28,'#34365d');ball(r*.42,-4,r*.18,'#373959');
 });
 for(const o of s.orbs){ball(o.x,o.y,13,'#115749');label('+',o.x,o.y+6,20,teal)}
 for(const e of s.enemies){
  const r=e.r,clr=e.flash>0?cream:[pink,'#ffc25f','#be93ff','#ff4682'][e.kind];
  if(e.charge&&e.timer>-.68)path([e.x,e.y,e.x+cos(e.lock)*190,e.y+sin(e.lock)*190],'#f28dff94',5);
  local(e.x,e.y,e.a,()=>{
   if(e.kind===3){
    for(let i=0;i<8;i++)local(0,0,T*i/8+s.time,()=>{box(22,-9,37,18,clr,5);ball(54,0,4,cream)});
    ball(0,0,r,night);ball(0,0,r-5,clr,5);ball(0,0,24,clr);
    if(e.timer<.4)ball(0,0,70-e.timer*45,'#ff7caa88',3);
   }else{
    const count=e.kind+3;
    const pts=[];for(let i=0;i<count;i++)pts.push(cos(T*i/count)*r*1.3,sin(T*i/count)*r*1.3);
    path(pts,clr);ball(0,0,r*.55,night);
   }
   ball(4,0,5,cream);
  });
  box(e.x-r,e.y-r-14,2*r,4,night);box(e.x-r,e.y-r-14,2*r*e.hp/e.maxHP,4,clr);
  const x=clamp(e.x,s.cam.x-450,s.cam.x+450),y=clamp(e.y,s.cam.y-240,s.cam.y+240);
  if(x!==e.x||y!==e.y)local(x,y,atan2(e.y-y,e.x-x),()=>path([-7,-7,8,0,-7,7],clr));
 }
 for(const b of s.shots){if(b.hostile){ball(b.x,b.y,9,'#ff655344');ball(b.x,b.y,5,'#ffac88')}else path([b.x,b.y,b.x-b.vx*.025,b.y-b.vy*.025],teal,5)}
 if(s.ripple>0)ball(s.rx,s.ry,205*(1-s.ripple/.36),teal,5);
 local(p.x,p.y,p.a,()=>{
  if(s.inv>0)ball(0,0,27,teal,2);
  path([-12,-6,-35-8*cos(s.time*48),0,-12,6],'#4fdfff');
  path([-19,-19,26,0,-19,19,-10,0],cream);
  path([-19,-19,-4,-6,-10,0,-4,6,-19,19,-13,0],'#2388b4');
  path([-5,-6,12,0,-5,6],night);
 });
}
export function render(ctx,s){
 c=ctx;c.save();c.lineJoin='round';c.lineCap='round';
 if(s.kind===1)backdrop(s);if(s.kind===2)space(s);
 c.save();
 const shake=s.shake;
 c.translate(480-s.cam.x+shake*(Math.random()-.5),270-s.cam.y+shake*(Math.random()-.5));
 if(s.kind===0)racer(s);else if(s.kind===1)runner(s);else arena(s);
 for(const p of s.parts){c.globalAlpha=min(1,p.life*5);ball(p.x,p.y,2.8,p.color)}
 c.restore();
 if(!s.kind)trackMap(s);
 if(s.note>0){box(305,21,350,38,'#11162dde',15);label(s.tip,480,46,17)}
 c.restore();
}
