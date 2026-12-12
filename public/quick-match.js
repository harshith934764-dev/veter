'use strict';
const el = id => document.getElementById(id);
const football = location.hash === '#football';
const sport = football ? 'football' : 'cricket';
const total = football ? 5 : 6;
const target = football ? 3 : 18;
const unit = football ? 'goals' : 'runs';
const button = el('action');
const other = football ? 'cricket' : 'football';
el('switch').href = '/match.html#' + other;
el('switch').textContent = football ? 'Cricket →' : 'Football →';
document.querySelector('h1').textContent = football ? 'Corner Kings' : 'Six Chase';
el('how').textContent = football
  ? 'Shoot when the green target is inside the posts and clear of the keeper.'
  : 'Swing when the ball reaches the green strip. The centre line scores six.';
el('target').textContent = 'Target ' + target;
el(football ? 'pitch' : 'goal').style.display = 'none';
el('ball').setAttribute('href', football ? '/kick.svg' : '/seam.svg');
const move = (id,x,y,scale=1) => el(id).setAttribute('transform','translate('+x+' '+y+') scale('+scale+')');
let score=0, attempts=0, best=0, phase='ready', start=0, x=0, keeper=0, y=0, speed=0;
try { best=Number(localStorage.getItem('veter-'+sport))||0; } catch {}
function update(){
  el('score').textContent=score+' '+unit;
  el('round').textContent=(football?'Kicks ':'Balls ')+attempts+' / '+total;
  el('best').textContent='Best · '+best;
}
function place(t){
  if(football){
    x=360+296*Math.sin(t*speed);
    keeper=360+180*Math.sin(t*.0027+attempts*1.7);
    move('keeper',keeper,0);
    move('aim',x,104);
    move('ball',360,308);
  }else{
    y=90+230*t*speed;
    move('ball',360,y,.32+(y-90)/420);
    el('bat').setAttribute('transform','rotate(-40 482 300)');
  }
}
function frame(now){
  if(phase!=='playing') return;
  place(Math.max(0,now-start));
  if(!football && y>318) finish();
  else requestAnimationFrame(frame);
}
function finish(){
  phase='flight';
  button.disabled=true;
  const distance=Math.abs(y-257);
  const points=football ? Number(x>123 && x<597 && Math.abs(x-keeper)>76)
    : distance<=10?6:distance<=21?4:distance<=38?2:0;
  const result=football ? points?'Goal!':x<=123||x>=597?'Wide!':'Saved!'
    : points?'+'+points+' runs':y<257?'Too early!':'Too late!';
  attempts++;
  score+=points;
  if(score>best){
    best=score;
    try {localStorage.setItem('veter-'+sport,best);} catch {}
  }
  update();
  el('message').textContent=result;
  if(!football) el('bat').setAttribute('transform','rotate(-74 482 300)');
  const then=performance.now();
  function fly(now){
    const t=Math.min(1,Math.max(0,(now-then)/440));
    if(football) move('ball',360+(x-360)*t,308-204*t-40*Math.sin(Math.PI*t),1-.48*t);
    else if(points) move('ball',360+250*t,y*(1-t)-40*Math.sin(Math.PI*t),.74-.55*t);
    if(t<1){requestAnimationFrame(fly);return;}
    const end=attempts===total;
    phase=end?'done':'ready';
    button.disabled=false;
    button.textContent=end?'Play again':football?'Next kick':'Next ball';
    if(end) el('message').textContent=result+(score>=target?' You won!':' Match over.')+' '+score+' '+unit+'.';
  }
  requestAnimationFrame(fly);
}
function act(){
  if(phase==='flight') return;
  if(phase==='playing'){finish();return;}
  if(phase==='done'){score=attempts=0;update();}
  start=performance.now();
  speed=football ? 0.0023+attempts*.00024:1/(1600-Math.random()*420-attempts*65);
  phase='playing';
  button.textContent=football?'Shoot!':'Swing!';
  el('message').textContent=football?'Find the gap':'Watch the ball';
  frame(start);
}
button.onclick=act;
document.addEventListener('keydown',e=>{
  if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat) act();
  }
});
window.addEventListener('hashchange',()=>location.reload());
el('message').textContent='Score '+target+' '+unit+' to win.';
update();
place(0);
