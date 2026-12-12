import {moves,mask} from './engine.js';
const white='#f6f6fc',mint='#72f5c0',rose='#ff7080',gray='#96a3bd',gold='#ffda75',dark='#10172c';
const {PI,sin,cos,floor}=Math;
export function draw(c,s){
 const {f,r}=s.item,q=s.q,t=s.age;
 function box(x,y,w,h,color,rad=12){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();
 }
 function ring(x,y,rad,color,w=0,a=0,b=PI*2){
  c.beginPath();c.arc(x,y,rad,a,b);
  if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function text(str,x,y,size=19,color=white){
  c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y);
 }
 function line(x,y,u,v,col,w=3){
  c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function star(x,y,rad,color){
  c.beginPath();
  for(let i=0;i<16;i++){
   const a=PI*i/8,d=i%2?rad*.45:rad;c.lineTo(x+d*cos(a),y+d*sin(a));
  }
  c.closePath();c.fillStyle=color;c.fill();
 }
 c.lineCap='round';c.fillStyle=dark;c.fillRect(0,0,480,480);
 for(let i=0;i<75;i++)ring((i*151+17)%480,(i*i*19+25)%480,1+i%2,'#ffffff14');
 if(f===0){
  c.save();if(r===7)c.transform(0,1,1,0,0,0);if(r===6)c.transform(1,0,0,-1,0,480);
  line(20,427,460,427,'#313f60',2);
  box(q.x-49,412,98,20,mint);box(q.x-49,400,12,23,mint);box(q.x+37,400,12,23,mint);
  for(let i=1;i<6;i++)ring(q.tx,q.y-i*8,12-i*2,'#72f5c032');
  ring(q.tx,q.y,16,mint);ring(q.tx-4,q.y-4,5,white);
  ring(q.bad,q.y,17,rose);text('×',q.bad,q.y-1,23,dark);c.restore();
 }
 if(f===1){
  ring(240,240,162,'#2a3652',25);
  for(let i=0;i<60;i++)ring(240+cos(i*PI/30)*190,240+sin(i*PI/30)*190,i%5?1:3,gray);
  ring(240,240,162,mint,25,q.gate-q.width,q.gate+q.width);
  if(r===8)ring(240,240,162,mint,25,q.gate+PI-q.width,q.gate+PI+q.width);
  const x=240+cos(q.angle)*162,y=240+sin(q.angle)*162;
  c.save();if(r===7)c.globalAlpha=.2+.8*Math.abs(cos(t*3));
  ring(x,y,20,dark);ring(x,y,16,white);c.restore();
  text(q.aligned?'NOW':'WAIT',240,235,34,q.aligned?mint:gray);
 }
 if(f===2){
  const watch=t<q.path.length*.64,active=watch&&t%.64<.5?q.path[floor(t/.64)]:-1;
  text(watch?'WATCH':'YOUR TURN   '+q.seen+' / '+q.path.length,240,35,20,watch?gold:mint);
  for(let i=0;i<9;i++){
   const x=55+i%3*123,y=72+floor(i/3)*123;
   const color=i===active?gold:q.answers.slice(0,q.seen).includes(i)?mint:'#253454';
   box(x,y,114,114,color,18);text(i+1,x+57,y+57,26,color[1]==='2'?gray:dark);
  }
 }
 if(f===3||f===8){
  text(q.prompt,240,100,39);
  q.opts.forEach((v,i)=>{
   const x=22+i%2*222,y=180+floor(i/2)*128;
   box(x,y,212,117,'#29395c',18);text(i+1,x+21,y+22,15,gray);
   text(v,x+106,y+61,27,mint);
  });
 }
 if(f===4||f===7){
  const route=f===4,n=route?6:4,w=384/n;
  const targets=route?moves(q.pos,r,q.walls).map(a=>a.to):[];
  text(q.left+' MOVES LEFT',240,30,19,gold);
  for(let i=0;i<n*n;i++){
   const x=48+(i%n)*w,y=64+floor(i/n)*w;
   const color=route?q.walls.has(i)?'#192138':targets.includes(i)?'#29625e':'#293958':q.bits&(1<<i)?mint:'#273552';
   box(x+3,y+3,w-6,w-6,color);
   const a=x+w/2,b=y+w/2;
   if(route){
    if(q.walls.has(i))text('×',a,b,19,'#485471');
    else if(i===q.pos)ring(a,b,14,white);
    else if(i===q.goal)text('◆',a,b,30,mint);
    else if(targets.includes(i))ring(a,b,5,mint);
   }else{
    const bits=mask(i,r);
    for(let j=0;j<16;j++)if(bits&(1<<j))ring(a-12+j%4*8,b-12+floor(j/4)*8,2.6,color===mint?dark:gray);
   }
  }
 }
 if(f===5){
  if(r===8)for(let j=0;j<6;j++){
   const x=55+j%3*185,y=135+floor(j/3)*210;
   if(Math.hypot(x-q.x,y-q.y)>87)star(x,y,32,rose);
  }
  ring(q.x,q.y,47,gold,4,-PI/2,PI*2*(1-t/q.duration)-PI/2);
  star(q.x,q.y,38,mint);ring(q.x,q.y,9,white);
 }
 if(f===6){
  box(14,q.target-q.radius,452,q.radius*2,'#1b4547');
  line(15,q.target-q.radius,465,q.target-q.radius,mint);
  line(15,q.target+q.radius,465,q.target+q.radius,mint);
  box(100,12,280,9,'#28334b');box(100,12,280*q.fill/.45,9,mint);
  for(const x of [200,280]){
   box(x-8,q.y-9,16,19,gray);line(x-20,q.y-13,x+20,q.y-13,mint,5);
   if(s.held)line(x,q.y+17,x,q.y+31+5*sin(t*43),gold,4);
  }
  box(200,q.y-4,80,9,gray);box(216,q.y-18,48,32,white);
  ring(231,q.y-3,4,dark);ring(249,q.y-3,4,dark);
 }
 if(f===9){
  for(const x of [10,470])line(x,12,x,467,r===9&&q.side===(x===10?0:1)?rose:r===1?gold:gray,6);
  line(10,10,470,10,r===4?gold:gray,6);
  if(r===5){ring(240,240,43,rose);text('×',240,240,30,dark)}
  if(r===6){line(15,240,175,240,rose,10);line(305,240,465,240,rose,10)}
  if(r===3)text('wind →',380,372,18,gold);
  if(r===2)text('gravity ↓',375,372,18,gold);
  ring(q.gx,q.gy,38,'#1a4449');ring(q.gx,q.gy,38,mint,4);star(q.gx,q.gy,13,mint);
  if(!q.rolling)for(let i=1;i<11;i++)ring(q.x+cos(q.angle)*i*15,q.y+sin(q.angle)*i*15,3,gray);
  ring(q.x,q.y,12,white);
 }
 if(s.feedback>0){
  c.save();c.globalAlpha=s.feedback*2.5;c.strokeStyle=s.last?mint:rose;c.lineWidth=14;c.strokeRect(0,0,480,480);c.restore();
 }
}
