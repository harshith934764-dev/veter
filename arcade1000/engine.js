// All 1,000 cartridges share this coordinate system and scoring interface.
const TAU=Math.PI*2,{PI,sin,cos,abs,floor,hypot,min,max}=Math;
const clamp=(x,a,b)=>max(a,min(x,b));
const shuffle=(a,rand)=>{for(let i=a.length-1;i>0;i--){let j=floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const families=[
 ['Sky baskets','Catch','Scoop the mint orbs. Avoid the coral crosses. Drag or use ← →.',
 'Drizzle|Meander|Sidewind|Sling|Lull|Ricochet|Riptide|Rush|Feint|Chicane',
 'Straight rain|Winding descent|Constant sideways drift|Accelerating fall|Stop and go|Wall rebounds|Upward rain|Horizontal rain from the left. Move vertically|A late sideways swerve|Two bending paths'],
 ['Orbit','Timing','Tap anywhere or press Space when the white bead enters the mint arc.',
 'Halo|Rewind|Heartbeat|Counterspin|Pursuit|Breathing|Pendulum|Eclipse|Tandem|Switchback',
 'Clockwise sweep|Anti-clockwise sweep|Pulsing speed|The gate rotates against you|Chase a moving gate|The gate expands and contracts|The gate swings back and forth|The bead fades in and out|Two opposite scoring gates|Direction flips after each hit'],
 ['Afterimage','Memory','Watch the flashes. Tap the cells according to the rule. Use 1–9 in reading order.',
 'Trace|Replay|West mirror|Lake mirror|Half turn|Clockwise|Anticlockwise|Diagonal|East step|South step',
 'Repeat the sequence|Repeat in reverse order|Reflect left to right|Reflect top to bottom|Rotate 180°|Rotate 90° right|Rotate 90° left|Swap rows and columns|Shift one column right, wrapping around|Shift one row down, wrapping around'],
 ['Number lab','Math','Pick the answer. Tap a card or use 1–4.',
 'Sum|Gap|Product|Quotient|Remainder|Square|Missing link|Midpoint|Power|Balance',
 'Add two numbers|Subtract the smaller number|Multiply the pair|Divide exactly|Find the remainder|Square the number|Complete the equation|Find the average|Evaluate a power of two|Follow the brackets'],
 ['Wayfinder','Routes','Reach the mint diamond in the fewest moves. Tap a glowing tile or use arrow keys for straight moves.',
 'Blocks|Bishop|Spring|Knight|Compass|Crossroads|Skater|Ferries|North star|Warp',
 'Step horizontally or vertically|Diagonal steps only|Jump two squares straight|Jump in an L shape|Any adjacent tile|Diagonal or straight jumps of two|Slide until a wall|Step sideways or jump two rows|Step vertically or jump two columns|Step straight and wrap across edges'],
 ['Firefly','Reflex','Tap the mint star before the ring runs out. Use a mouse or touch.',
 'Blink|Drifter|Lift|Kite|Petal|Spiral|Orbitals|Blinkstep|Decoy|Skip',
 'Stationary targets|Side to side|Rising targets|A figure of eight|A four-petal path|An expanding spiral|A circular path|Teleports once|Avoid the coral decoys|Bounces between the walls'],
 ['Cloud lift','Flight','Hold or press Space to rise. Release to fall. Stay inside the mint band for 0.45 seconds.',
 'Float|Feather|Jet|Breeze|Wave|Echo|Magnet|Ice|Reverse|Gyro',
 'Steady lift|Slow fall|Strong thrust|Variable gravity|Moving landing zone|Delayed thrust|Attraction toward the band|Low friction|Hold to sink and release to rise|A band that changes width'],
 ['Glow grid','Puzzle','Turn every light off. Each tap flips a group of tiles. Tap Undo to take back a move.',
 'Plus|Corners|Row|Column|Cross|Box|Elbow|Domino|Spokes|Spark',
 'Centre and four neighbours|Centre and diagonal neighbours|Whole row|Whole column|Row and column|Surrounding 3 × 3 square|Centre, right and below|Centre and right|Both diagonals|Centre and tiles two steps away'],
 ['Letter press','Words','Apply the rule to the word. Tap your answer or use 1–4.',
 'Backtrack|Carousel|Pair swap|Vowels|Skeleton|Alphabet|Odd beat|Even beat|Bookends|Cipher',
 'Reverse the letters|Move the first letter to the end|Swap each pair of letters|Keep only vowels|Remove vowels|Sort A to Z|Keep positions 1, 3, 5…|Keep positions 2, 4, 6…|Swap the first and last letters|Shift each letter one step forward, Z becomes A'],
 ['Bank shot','Physics','Aim from the white puck. Tap to launch, or use ← → and Space. Reach the mint pocket.',
 'Line drive|One rail|Gravity|Gust|Springboard|Bumper|Split gate|Vortex|Slipstream|Pink wall',
 'Direct shot or use a wall|Bounce off a side first|Downward pull|Aim against the sideways wind|Bounce off the top first|Avoid the central obstacle|Shoot through the middle opening|The pocket pulls the puck in|Lead a moving pocket|Bounce off the highlighted side first']
].map(([name,genre,help,names,hints])=>({name,genre,help,names:names.split('|'),hints:hints.split('|')}));
export const missions=[
 ['Dash','Get 7 hits in 60 seconds.',60],
 ['Clean run','Get 4 hits without a single mistake.',90],
 ['Chain','Land 5 consecutive hits. A miss resets the chain.',90],
 ['Vault','Bank 9 points. Chain hits for bigger deposits. A miss wipes unbanked points.',90],
 ['Lifeline','Reach 8 hits. Each hit adds 6 seconds. A miss costs 3 seconds.',18],
 ['Rival','Beat a rival to 6 hits. They score every 10 seconds and on your misses.',60],
 ['Tug','Push the meter from 4 to 8. A miss pulls it back 2. Zero ends the game.',100],
 ['Fuel','Keep your energy above zero for 40 seconds. Hits refill it. Mistakes drain it.',40],
 ['Exact','Reach exactly 11. Choose +2 or +3 before each hit. Overshooting resets the total.',100],
 ['Jackpot','Reach 12. A hit earns 1 or doubles your total. A missed double resets your score.',90]
];
export const catalog=Array.from({length:1000},(_,i)=>{
 const f=i%10,r=floor(i/10)%10,m=floor(i/100),family=families[f];
 return {id:i+1,f,r,m,title:family.names[r]+' · '+missions[m][0],family,rule:family.hints[r],goal:missions[m][1]};
});
export function optionsFor(answer,rand,others){
 let set=new Set([answer]);
 for(const x of others){if(set.size===4)break;set.add(x)}
 return shuffle([...set],rand);
}
const words='ORCHID BREEZE PLANET ANCHOR CANDLE SILVER ROCKET FOREST MANGO STREAM COBALT SPARK FROST COMET TULIP GARDEN LAGOON NECTAR HARBOR MARBLE SUNSET PEACH FALCON HONEY VIOLET RIPPLE MEADOW COPPER STONE OLIVE ROAST TIDE'.split(' ');
function transform(w,r){
 const a=[...w];
 return [()=>a.reverse().join(''),()=>w.slice(1)+w[0],()=>w.replace(/(.)(.)/g,'$2$1'),()=>w.replace(/[^AEIOU]/g,''),()=>w.replace(/[AEIOU]/g,''),()=>a.sort().join(''),()=>a.filter((_,i)=>!(i%2)).join(''),()=>a.filter((_,i)=>i%2).join(''),()=>w.at(-1)+w.slice(1,-1)+w[0],()=>a.map(c=>String.fromCharCode(65+(c.charCodeAt(0)-64)%26)).join('')][r]();
}
export function mask(i,r){
 let bits=0;
 for(let j=0;j<16;j++){
  const dx=j%4-i%4,dy=floor(j/4)-floor(i/4),x=abs(dx),y=abs(dy);
  if([x+y<=1,x===y&&x<=1,!dy,!dx,!dx||!dy,max(x,y)<=1,dx>=0&&dy>=0&&x+y<=1,!dy&&dx>=0&&dx<=1,x===y,(!x||!y)&&(x+y===2||i===j)][r])bits|=1<<j;
 }
 return bits;
}
const dirs=[[-1,0],[1,0],[0,-1],[0,1]],diags=[[-1,-1],[1,-1],[-1,1],[1,1]];
export function moves(pos,r,walls){
 const twice=dirs.map(([x,y])=>[2*x,2*y]);
 const knight=diags.flatMap(([x,y])=>[[2*x,y],[x,2*y]]);
 const steps=[dirs,diags,twice,knight,[...dirs,...diags],[...twice,...diags],dirs,[...dirs.slice(0,2),...twice.slice(2)],[...dirs.slice(2),...twice.slice(0,2)],dirs][r];
 const out=[];
 for(const [dx,dy] of steps){
  let x=pos%6,y=floor(pos/6),last=pos;
  do{
   x+=dx;y+=dy;
   if(r===9){x=(x+6)%6;y=(y+6)%6}
   if(x<0||x>=6||y<0||y>=6||walls.has(y*6+x))break;
   last=y*6+x;
  }while(r===6);
  if(last!==pos)out.push({to:last,dx,dy});
 }
 return out;
}
export function board(r,rand){
 for(let attempt=0;attempt<30;attempt++){
  const tiles=shuffle(Array.from({length:36},(_,i)=>i),rand);
  const pos=tiles.pop(),walls=new Set(tiles.slice(0,attempt===29?0:6));
  const paths=new Map([[pos,[]]]);
  for(const [at,path] of paths){
   if(path.length>=5)continue;
   for(const {to} of moves(at,r,walls))if(!paths.has(to))paths.set(to,[...path,to]);
  }
  const choices=[...paths.keys()].filter(k=>paths.get(k).length>=2);
  if(choices.length){
   const goal=choices[floor(rand()*choices.length)],solution=paths.get(goal);
   return {pos,walls,goal,solution,left:solution.length};
  }
 }
}
export function game(item,seed,notify=()=>{}){
 const {f,r,m}=item;
 let state=seed>>>0;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const int=n=>floor(rand()*n);
 const s={item,t:0,age:0,time:missions[m][2],score:0,points:m===6?4:0,hits:0,errors:0,streak:0,bank:0,rival:0,energy:12,stake:2,double:false,held:false,dir:0,ended:false,feedback:0};
 function end(win){if(!s.ended){s.ended=true;s.win=win;s.held=false;notify(win?'win':'loss')}}
 function check(){
  const goals=[7,4,5,9,8,6,8,Infinity,11,12];
  if(s.points>=goals[m])end(true);
  else if(s.time<=0||m===7&&s.energy<=0||m===5&&s.rival>=6||m===6&&s.points<=0||m===1&&s.errors)end(m===7&&s.time<=0&&s.energy>0);
 }
 function settle(hit){
  if(s.ended)return;
  if(hit){s.hits++;s.streak++;s.score+=100+min(10,s.streak)*10}
  else{s.errors++;s.streak=0;s.score=max(0,s.score-30)}
  s.last=hit;s.feedback=.32;notify(hit?'hit':'miss');
  switch(m){
   case 2:s.points=s.streak;break;
   case 3:s.bank=hit?s.bank+min(4,s.streak):0;break;
   case 4:s.points=s.hits;s.time+=hit?6:-3;break;
   case 5:s.points=s.hits;if(!hit)s.rival++;break;
   case 6:s.points+=hit?1:-2;break;
   case 7:s.energy=clamp(s.energy+(hit?7:-3),0,15);s.points=s.hits;break;
   case 8:if(hit){s.points+=s.stake;if(s.points>11)s.points=0}break;
   case 9:if(s.double){s.points=hit?s.points*2:0;s.double=false}else if(hit)s.points++;break;
   default:s.points=s.hits;
  }
  check();if(!s.ended)reset();
 }
 function reset(){
  s.age=0;const q=s.q={};
  if(f===0){
   q.x=240;q.a=85+int(310);q.side=rand()<.5?-1:1;q.y=0;
  }else if(f===1){
   q.start=rand()*TAU;q.base=q.start+PI;q.width=.49;
  }else if(f===2){
   const path=shuffle([0,1,2,3,4,5,6,7,8],rand).slice(0,3+(s.hits>3?1:0));
   q.path=path;q.seen=0;q.answers=path.map(i=>{
    const x=i%3,y=floor(i/3);
    return [i,i,3*y+2-x,3*(2-y)+x,8-i,3*x+2-y,3*(2-x)+y,3*x+y,3*y+(x+1)%3,3*((y+1)%3)+x][r];
   });if(r===1)q.answers.reverse();
  }else if(f===3){
   let a=3+int(10),b=2+int(8);if(a<b)[a,b]=[b,a];
   [q.prompt,q.answer]=[[a+' + '+b,a+b],[a+' − '+b,a-b],[a+' × '+b,a*b],[a*b+' ÷ '+b,a],[a+' mod '+b,a%b],[a+'²',a*a],[b+' + ? = '+(a+b),a],['Avg ('+a+', '+(a+2*b)+')',a+b],['2 ^ '+b,2**b],['('+a+' + '+b+') × 2',(a+b)*2]][r];
   const others=shuffle([-3,-2,-1,1,2,3,4,5,6],rand).map(v=>q.answer+v).filter(x=>x>=0);
   q.opts=optionsFor(q.answer,rand,others);
  }else if(f===4)s.q=board(r,rand);
  else if(f===5){q.a=100+int(280);q.b=130+int(230);q.duration=2.15-min(.75,s.hits*.06)}
  else if(f===6){q.y=240;q.v=0;q.base=105+int(95)+(int(2)?170:0);q.fill=0;q.force=0}
  else if(f===7){
   q.undo=[];q.solution=shuffle(Array.from({length:16},(_,i)=>i),rand).slice(0,2+(s.hits>=4?1:0));
   q.bits=q.solution.reduce((v,i)=>v^mask(i,r),0);
   if(!q.bits){q.solution=[int(16)];q.bits=mask(q.solution[0],r)}
   q.left=q.solution.length+2;
  }else if(f===8){
   q.prompt=words[int(words.length)];q.answer=transform(q.prompt,r);
   q.opts=optionsFor(q.answer,rand,shuffle([...words],rand).map(w=>transform(w,r)));
  }else{
   q.x=240;q.y=398;q.angle=-PI/2;q.base=105+int(270);q.gx=q.base;q.gy=r===4?215:100;q.rail=false;q.top=false;q.rolling=false;q.side=int(2);
  }
  update(0);
 }
 function update(dt){
  const q=s.q,t=s.age;
  if(f===0){
   const u=t/(2.6-min(.85,s.hits*.08));
   q.x=clamp(q.x+s.dir*dt*385,25,455);
   const a=q.a,d=q.side;
   const x=[a,a+65*sin(6*u),a+d*u*140,a,a,240+200*sin(4*u+d),a,a,a+95*d*max(0,(u-.55)*2),a+65*sin(9*u)][r];
   q.tx=clamp(x,36,444);q.bad=(q.tx+170)%410+35;
   q.y=36+376*([u,u,u,u*u,u+.07*sin(u*PI*4),u,u,u,u,u][r]);
   if(q.y>=412)settle(abs(q.x-q.tx)<55);
  }else if(f===1){
   q.angle=q.start+(r===2?2*t+.72*sin(t*3):t*(r===1||r===9&&s.hits%2?-1:1)*(1.85+min(.6,s.hits*.07)));
   q.gate=q.base+[0,0,0,-.85*t,.85*t,0,1.2*sin(t*2),0,0,0][r];
   q.width=r===5?.48+.24*sin(t*3):.48;
   q.aligned=cos(q.angle-q.gate)>cos(q.width)||r===8&&cos(q.angle-q.gate)<-cos(q.width);
  }else if(f===5){
   const a=q.a,b=q.b;
   [q.x,q.y]=[[a,b],[240+141*sin(t*3),b],[a,390-280*t/q.duration],[240+140*sin(t*3),245+110*sin(6*t)],[240+145*cos(t*4)*cos(t*2),250+145*sin(t*4)*cos(t*2)],[240+t*68*cos(5*t),240+t*68*sin(5*t)],[240+132*cos(t*3),250+132*sin(t*3)],[t<.85?a:480-a,t<.85?b:480-b],[a,b],[55+abs((t*360+a)%740-370),85+abs((t*250+b)%630-315)]][r];
   if(t>=q.duration)settle(false);
  }else if(f===6){
   q.target=q.base+(r===4?35*sin(t*2):0);q.radius=r===9?45+16*sin(3*t):43;
   q.force+=(Number(s.held)-q.force)*min(1,dt*6);
   const g=r===3?410+185*sin(3*t):r===1?260:415;
   const thrust=r===2?1120:r===1?540:830;
   const force=r===8?Number(!s.held):r===5?q.force:Number(s.held);
   q.v=clamp(q.v+(g-force*thrust+(r===6?(q.target-q.y)*2:0))*dt,-290,290)*Math.exp(-dt*(r===7?.4:2.2));
   q.y+=dt*q.v;
   q.fill=abs(q.target-q.y)<=q.radius?q.fill+dt:0;
   if(q.fill>=.45)settle(true);else if(q.y>455||q.y<25)settle(false);
  }else if(f===9){
   q.gx=q.base+(r===8?58*sin(2.7*t):0);
   if(!q.rolling){q.angle=clamp(q.angle+dt*s.dir*2.3,-PI+.06,-.06);return}
   q.flight+=dt;
   if(r===2)q.vy+=245*dt;
   if(r===3)q.vx+=210*dt;
   if(r===7){q.vx+=(q.gx-q.x)*dt*1.8;q.vy+=(q.gy-q.y)*dt*1.8}
   q.x+=q.vx*dt;q.y+=q.vy*dt;
   if(q.x<22||q.x>458){q.rail=true;if((q.x<22?0:1)===q.side)q.pink=true;q.x=clamp(q.x,22,458);q.vx*=-1}
   if(q.y<22){q.top=true;q.y=22;q.vy=abs(q.vy)}
   if(r===5&&hypot(q.x-240,q.y-240)<54||r===6&&abs(q.y-240)<13&&abs(q.x-240)>55||q.y>470||q.flight>4)return settle(false);
   if(hypot(q.x-q.gx,q.y-q.gy)<38&&(r!==1||q.rail)&&(r!==4||q.top)&&(r!==9||q.pink))settle(true);
  }
 }
 s.step=dt=>{
  while(dt>0&&!s.ended){
   const d=min(dt,1/90);dt-=d;s.t+=d;s.age+=d;s.time-=d;s.feedback=max(0,s.feedback-d);
   if(m===5&&floor(s.t/10)>floor((s.t-d)/10))s.rival++;
   if(m===7)s.energy-=d;
   check();if(!s.ended)update(d);
  }
 };
 s.action=()=>{
  if(s.ended)return;
  if(m===3){s.points+=s.bank;s.bank=0;s.streak=0}
  if(m===8)s.stake=5-s.stake;
  if(m===9&&s.points>0)s.double=!s.double;
  check();
 };
 s.undo=()=>{if(f===7&&s.q.undo.length){s.q.bits=s.q.undo.pop();s.q.left++}};
 s.tap=(x,y)=>{
  if(s.ended)return;
  const q=s.q;
  if(f===0)q.x=clamp(r===7?y:x,25,455);
  if(f===1&&s.age>.12)settle(q.aligned);
  if(f===2&&s.age>=q.path.length*.64){
   const i=floor((y-72)/123),j=floor((x-55)/123);
   if(min(i,j)<0||max(i,j)>2)return;
   if(i*3+j!==q.answers[q.seen])settle(false);else if(++q.seen===q.path.length)settle(true);
  }
  if(f===3||f===8){
   if(x<22||x>458||y<180||y>434)return;
   settle(q.opts[Number(x>=240)+2*Number(y>=307)]===q.answer);
  }
  if(f===4||f===7){
   const n=f===4?6:4,w=384/n,a=floor((x-48)/w),b=floor((y-64)/w);
   if(min(a,b)<0||max(a,b)>=n)return;
   const i=b*n+a;
   if(f===4){
    if(!moves(q.pos,r,q.walls).some(v=>v.to===i))return;
    q.pos=i;q.left--;if(i===q.goal||!q.left)settle(i===q.goal);
   }else{
    q.undo.push(q.bits);q.bits^=mask(i,r);q.left--;if(!q.bits||!q.left)settle(!q.bits);
   }
  }
  if(f===5)settle(hypot(x-q.x,y-q.y)<43);
  if(f===6)s.held=true;
  if(f===9&&!q.rolling){
   if(y<397)q.angle=Math.atan2(y-q.y,x-q.x);
   q.rolling=true;q.flight=0;q.vx=cos(q.angle)*475;q.vy=sin(q.angle)*475;
  }
 };
 reset();return s;
}
