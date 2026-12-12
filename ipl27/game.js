const $=s=>document.querySelector(s), main=$('main'),rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)]
const teams=[
 ['SRH','Sunrisers Hyderabad','#ff762f','Rajiv Gandhi International'],
 ['RCB','Royal Challengers Bengaluru','#ef3d55','M. Chinnaswamy'],
 ['CSK','Chennai Super Kings','#ffce20','M. A. Chidambaram'],
 ['MI','Mumbai Indians','#3287ff','Wankhede'],
 ['KKR','Kolkata Knight Riders','#9861fc','Eden Gardens'],
 ['RR','Rajasthan Royals','#ff62aa','Sawai Mansingh'],
 ['DC','Delhi Capitals','#659cff','Arun Jaitley'],
 ['PBKS','Punjab Kings','#df293b','Mullanpur'],
 ['GT','Gujarat Titans','#27bbca','Narendra Modi'],
 ['LSG','Lucknow Super Giants','#63b5ff','Ekana']]
const names=teams.map(t=>t[0]), venues=teams.map(t=>t[3]),shots=['Straight drive','Cover drive','Pull','Hook','Sweep','Reverse sweep','Loft','Defend','Cut','Helicopter'],balls=['Fast','Medium','Off spin','Leg spin','Yorker','Bouncer','Slower ball','Inswing','Outswing','Full length','Good length']
const modes=['Home','Quick Match','Super Over','Practice','Tournament','Fixtures','Points Table','Team Management','Player Selection','Mega Auction','Career','Statistics','Leaderboard','Achievements','History','Settings']
function player(t,j){
 let foreign=[3,6,8,11,14].includes(j),role=['Keeper','Batter','Batter','Batter','Batter','All-rounder','All-rounder','Bowler','Bowler','Bowler','Bowler','Keeper','Bowler','Batter','All-rounder'][j]
 let seed=t*17+j,rate=n=>61+(seed*n+7)%36
 return {id:t*100+j,name:(foreign?['Leo','Max','Sam','Finn','Will']:['Arun','Ravi','Kiran','Sai','Nikhil','Rohan','Adi','Ishaan','Aman','Vijay','Dev'])[seed%(foreign?5:11)]+' '+(foreign?['Hart','Banks','Blake','Wood','Wells','Cole','Kent'][seed%7]:['Rao','Shah','Verma','Das','Nair','Gill','Patel','Kumar','Roy','Singh','Reddy','Yadav','Garg'][seed%13]),country:foreign?['England','Australia','New Zealand'][seed%3]:'India',role,age:19+seed%17,bat:rate(13)-(role==='Bowler'?32:0),bowl:rate(7)-(['Keeper','Batter'].includes(role)?40:0),power:rate(17),field:rate(11),speed:rate(5),form:rate(3),fit:100}
}
const key='veter.ipl27.v1'
let s={me:0,opp:1,venue:0,length:1,diff:1,pitch:0,day:1,weather:0,control:0,lang:0,voice:0,volume:25,quality:1,history:[],cups:[],stats:{},teams:teams.map((_,t)=>({players:Array.from({length:15},(_,j)=>player(t,j)),c:t*100+1,v:t*100+2,k:t*100,impact:t*100+12}))}
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{}
let page,anim,timer,move,flight,ctx,shot=0,delivery=0,line=1,field=0,lastReplay,drag
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{$('footer').textContent='Storage unavailable. Progress is temporary.'}}
const btn=(label,fn,cl='',disabled=false)=>'<button class="'+cl+'" onclick="'+fn+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const go=(label,id=label,cl='')=>btn(label,"show('"+id+"')",cl)
const select=(label,items,val,fn)=>'<label>'+label+'<select onchange="let n=+this.value;'+fn+'">'+items.map((x,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const opt=(label,k,items,more='')=>select(label,items,s[k],'s.'+k+'=n;'+more+';save()')
const table=(head,rows)=>'<section><table><tr>'+head.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></section>'
const tile=(t,b,d,fn,c='#abed57')=>btn('<small>'+t+'</small><b>'+b+'</b>'+d,fn,'card').replace('class="card"','class="card" style="--accent:'+c+'"')
const link=(t,b,d,id=b,c)=>tile(t,b,d,"show('"+id+"')",c)
const team=t=>s.teams[t].players,xi=t=>team(t).slice(0,11),score=i=>names[i.team]+' '+i.r+'/'+i.w+' · '+overs(i.b)
function ratings(j){
 const a=xi(j),mean=(k,n)=>Math.round(a.map(p=>p[k]).sort((a,b)=>b-a).slice(0,n).reduce((x,y)=>x+y,0)/n)
 let b=mean('bat',7),w=mean('bowl',5)
 return '<p>Bat '+b+' · Bowl '+w+' · OVR '+Math.round((b+w)/2)+'</p><small>C · '+a.find(p=>p.id===s.teams[j].c).name+'</small>'
}
function choose(n){s.me=n;s.venue=n;if(s.opp===n)s.opp=(n+1)%10;show(page)}
$('#menu').onclick=()=>document.body.classList.toggle('hide')
$('#theme').onclick=()=>{s.light=!s.light;document.body.classList.toggle('light',s.light);save()}
$('#full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{$('#full').textContent='Use browser fullscreen'}}
function show(id){
 if(id!=='Live'&&s.m?.watching&&!s.m.finished)s.m.paused=true
 stopScene();cancelAnimationFrame(anim);clearTimeout(timer);flight=null;page=id;save()
 document.body.classList.toggle('light',!!s.light)
 if(innerWidth<=780)document.body.classList.remove('hide')
 $('nav').innerHTML=modes.map(x=>go(x,x,x===id?'active':'')).join('')+'<a style="display:block" href="https://theveter.in/play.html">↗ Exit Game</a>'
 main.innerHTML='<h2>'+id+'</h2>'
 if(id==='Home'){
 main.innerHTML='<div class="hero"><small>● &nbsp; Season 01 &nbsp; / &nbsp; Fan edition</small><h1>VETER<br>IPL <em>2027</em></h1><p>Own the Pitch. Rule the League.</p><div class="row">'+(s.m&&!s.m.finished?go('Resume match →','Live','cta'):'')+go('Play Now →','Quick Match',s.m&&!s.m.finished?'':'cta')+btn('▶ Autoplay',"watchMatch('Quick Match')")+go('Practice','Practice')+go('Pick XI','Player Selection')+'</div></div><div class="grid">'+link('01 / Exhibition','Quick Match','1–20 overs &nbsp; ↗')+link('02 / Sudden death','Super Over','Six balls. Two wickets.','Super Over','#ff8151')+link('03 / League','Tournament','Chase the title','Tournament','#77adff')+link('04 / Franchise','Mega Auction','Build your squad','Mega Auction','#db89ff')+'</div><h3>Your franchise &nbsp; · &nbsp; '+teams[s.me][1]+'</h3><div class="grid">'+teams.map(([n,title,c,v],i)=>tile(i===s.me?'✓ Selected':v,n,title+ratings(i),"choose("+i+")",c)).join('')+'</div>'
 stadium($('.hero'),true,false,[teams[s.me][2],teams[s.opp][2]],s.venue,s.quality)
 }else if(['Quick Match','Super Over','Practice'].includes(id))setup(id)
 else if(id==='Live'&&s.m)live()
 else club(id)
}
function setup(mode){
 main.innerHTML+='<section><div class="grid">'+select('Your franchise',names,s.me,'choose(n)')+opt('Opponent','opp',names,'show(page)')+opt('Ground','venue',venues)+(mode==='Super Over'?'<article>1 over · 2 wickets</article>':select('Overs',[1,2,5,10,20],[1,2,5,10,20].indexOf(s.length),'s.length=[1,2,5,10,20][n];save()'))+opt('Difficulty','diff',['Easy','Medium','Hard','Expert','Legendary'])+opt('Pitch','pitch',['Balanced','Flat','Green','Dusty'])+opt('Conditions','day',['Day','Night'])+opt('Weather','weather',['Clear','Cloudy','Showers'])+(mode==='Practice'?'':opt('Control','control',['Bat & bowl','Bat only','Bowl only']))+'</div><p>'+xi(s.me).map(p=>p.name).join(' · ')+'</p><div class="row">'+go('Edit XI','Player Selection')+(mode==='Practice'?btn('Batting practice','drill(true)','cta',s.me===s.opp)+btn('Bowling practice','drill(false)','',s.me===s.opp):btn('Toss coin →','start(page)','cta',s.me===s.opp))+btn('▶ Autoplay','watchMatch(page)','',s.me===s.opp)+'</div>'+(s.me===s.opp?'Choose different teams.':'')+'</section>'
}
function drill(batting){
 const previous=s.control
 s.control=batting?1:2
 try{start('Practice')}finally{s.control=previous;save()}
}
function start(mode,me=s.me,opp=s.opp,len=s.length,venue=s.venue){
 if(s.m&&!s.m.finished&&!confirm('Replace your saved match?'))return
 let practice=mode==='Practice',superOver=mode==='Super Over'
 s.m={mode,me,opp,venue,len:superOver?1:len,superOver,base:len,practice,squads:structuredClone([team(me),team(opp)]),reserve:s.teams[me].impact,coin:rand(2),review:1,done:[],summary:[],note:'',toss:true}
 lastReplay=null
 if(practice)return toss(s.control!==2)
 show('Live')
}
function toss(bat){
 let m=s.m;m.toss=false;m.rain=false;m.i=innings(bat?m.me:m.opp,m.len*6,m.superOver?2:10)
 m.note=names[m.i.team]+' batting first';show('Live')
}
const squad=t=>s.m.squads[t===s.m.me?0:1]
const bowling=()=>s.m.i.team===s.m.me?s.m.opp:s.m.me
function armIndex(i){
 const over=Math.floor(i.b/6)
 return i.order?.[over]??(10-over%5)
}
function plan(i){
 if(i.order)return
 i.order=Array.from({length:i.limit/6},(_,j)=>10-j%5)
}
function changeArm(slot){
 let i=s.m.i,k=i.b/6
 if(flight||i.b%6)return
 let prev=i.order[k],next=i.order.indexOf(slot,k+1)
 if(i.order[k-1]===slot)return alert('Pick a different bowler this over.')
 let order=i.order.slice();order[k]=slot
 if(next>=0)order[next]=prev
 if(order.some((v,j)=>order[j-1]===v||order.filter(x=>x===v).length>Math.ceil(order.length/5)))return alert('This conflicts with the bowling rotation.')
 i.order=order;show('Live')
}
function substitute(slot){
 let m=s.m,a=squad(m.me),reserve=a.findIndex(p=>p.id===m.reserve)
 if(flight||m.used||reserve<11||m.i.b||m.i.log.length)return
 let swapped=a.slice();[swapped[slot],swapped[reserve]]=[swapped[reserve],swapped[slot]]
 if(!valid(swapped.slice(0,11))||a[reserve].country!=='India'&&a.slice(0,11).filter(x=>x.country!=='India').length===4)return alert('Invalid overseas, bowling or keeper combination.')
 m.squads[0]=swapped;m.used=true;show('Live')
}
function tactics(m,i,bat){
 const a=squad(m.me),reserve=a.find(p=>p.id===m.reserve)
 let extra=''
 if(!bat&&i.b%6===0)plan(i)
 if(!bat&&i.b%6===0&&i.log.at(-1)!=='WD'&&!i.log.at(-1)?.startsWith('NB'))extra+=select('Bowler',a.slice(0,11).map(x=>x.name),armIndex(i),'changeArm(n)')
 if(!m.used&&reserve&&!i.log.length&&!m.done.length)extra+=select('Impact · '+reserve.name,['Replace…',...a.slice(0,11).map(p=>p.name)],0,'if(n)substitute(n-1)')
 return extra
}
function report(m,i,rem,need,rate,arm,fig){
 let pressure=m.target?Math.min(99,Math.max(1,Math.round(100/(1+Math.exp((need/rem-1.45+(i.w/i.cap)*.75)*2))))):null
 return '<p>CRR '+(i.b?rate.toFixed(2):'—')+' · '+rem+' balls left · '+(pressure===null?'First innings':'Chase estimate '+pressure+'%')+' · '+arm.name+' stamina '+Math.max(50,100-fig.b*2)+'%</p>'
}
function watchMatch(mode){
 const previous=s.m
 if(s.opp===s.me)s.opp=(s.me+1)%10
 start(mode)
 if(s.m!==previous)setWatch(true)
}
function setWatch(enabled,paused=false){
 const m=s.m
 if(!m||m.finished||flight&&!m.watching)return
 m.watching=enabled
 m.paused=paused
 if(enabled&&!paused){
  try{ctx??=new AudioContext();ctx.resume()}catch{}
 }
 if(!enabled){delete m.pending;s.control=0}
 show('Live')
}
function watchControls(m){
 return '<div class="row watch">'+btn(m.paused?'▶ Resume':'Ⅱ Pause','setWatch(true,'+!m.paused+')','cta')+
 select('Speed',['1×','2×','4×','8×'],s.speed||0,'s.speed=n;save()')+
 btn('Take control','setWatch(false)')+btn('Camera','angle=(angle+1)%3')+go('Save & exit','Home')+'</div>'
}
function watchBall(m){
 const i=m.i
 if(m.paused||m.finished||!m.watching||page!=='Live')return
 flight={lock:true}
 timer=setTimeout(()=>{
  const e=m.pending??=aiEvent(i,squad(i.team),squad(bowling()),m.venue)
  if(i.free&&e.out&&e.out!=='Run out')delete e.out
  const r={dir:Math.random()*1.8-.9,power:(e.runs||0)*11,bat:false,
   label:e.out||e.extra||(e.runs===6?'SIX':e.runs===4?'FOUR':String(e.runs||0))}
  lastReplay=r
  animateShot(r,2**(s.speed||0),()=>{
   delete m.pending
   commit(e,'Autoplay')
   if(m.finished||m.i!==i||m.pause>Date.now())return show('Live')
   save()
   live(true)
  })
 },900/2**(s.speed||0))
}
function live(reuse=false){
 const m=s.m,i=m.i
 if(m.pause>Date.now()){
  main.innerHTML='<section><h2>Rain delay</h2><p>Play resumes shortly. No overs lost.</p></section>'
  timer=setTimeout(()=>show('Live'),m.pause-Date.now()+50);return
 }
 if(m.toss&&m.watching){
  main.innerHTML='<section><span class="coin">◉</span><h2>'+names[m.coin?m.opp:m.me]+' won the toss</h2>'+watchControls(m)+'</section>'
  if(!m.paused)timer=setTimeout(()=>toss(!!rand(2)),1500)
  return
 }
 if(m.toss){
 main.innerHTML='<section><small>'+names[m.me]+' vs '+names[m.opp]+'</small><br><span class="coin">◉</span><h2>'+names[m.coin?m.opp:m.me]+' won the toss</h2>'+(m.coin?btn('Continue','toss('+!!rand(2)+')','cta'):btn('Bat first','toss(true)','cta')+' '+btn('Bowl first','toss(false)'))+btn('▶ Autoplay','setWatch(true)')+'</section>';return
 }
 if(m.finished){main.innerHTML='<section><h2>'+(m.practice?'Practice complete':'🏆 '+names[m.win]+' won')+'</h2>'+(m.star?'<p>Player of the match · '+m.star+'</p>':'')+m.done.map(a=>'<p>'+score(a)+'</p>').join('')+go('Continue',m.mode==='Tournament'?'Tournament':'Home','cta')+'</section>'+card(m);return}
 let bat=i.team===m.me,rem=i.limit-i.b,need=m.target-i.r,rate=i.b?i.r*6/i.b:0,arm=squad(bowling())[armIndex(i)],fig=i.bowl[armIndex(i)]
 if(m.watching){
  if(!reuse){
   main.innerHTML='<div id="matchTitle"></div><div class="ground"><div class="hud"></div><div class="banner"></div></div>'+watchControls(m)+'<div id="feed"></div><details><summary>Full scorecard</summary><div id="scores"></div></details>'
   move=stadium($('.ground'),false,!s.day,[teams[i.team][2],teams[bowling()][2]],m.venue,s.quality)
  }
  $('#matchTitle').innerHTML='<small>'+(m.paused?'Paused':'Autoplay')+' · '+(m.superOver?'Super Over':m.mode)+' · '+venues[m.venue]+'</small><h3>'+score(i)+' / '+m.len+' ov</h3>'
  $('.hud').innerHTML=(m.target?'Need '+need+' off '+rem+' · RRR '+(need*6/rem).toFixed(2):'CRR '+(i.b?rate.toFixed(2):'—')+' · '+rem+' balls left')+'<br><small>'+i.log.slice(-6).join(' · ')+(i.free?' FREE HIT':'')+'</small>'
  $('.banner').textContent=''
  move(0)
  $('#feed').innerHTML='<section><strong>'+m.note+'</strong><p>'+[i.on,i.off].map((k,j)=>squad(i.team)[k].name+(j?'':' *')+' '+i.bat[k].r+' ('+i.bat[k].b+')').join(' · ')+'</p>'+arm.name+' '+fig.w+'/'+fig.r+' · Partnership '+i.pair+report(m,i,rem,need,rate,arm,fig)+'</section>'
  $('#scores').innerHTML=card(m)
  watchBall(m)
  return
 }
 let auto=!m.practice&&(bat?s.control===2:s.control===1)
 main.innerHTML='<div class="row"><h3>'+score(i)+' / '+m.len+' ov</h3><small>'+venues[m.venue]+' · '+(m.superOver?'Super Over':i.b<Math.ceil(m.len*.3)*6?'Powerplay':m.mode)+'</small></div><div class="ground"><div class="hud">'+(m.target?'Target '+m.target+' · Need '+need+' off '+rem+' · RRR '+(need*6/rem).toFixed(2):'CRR '+(i.b?rate.toFixed(2):'—')+' · Projected '+(i.b?Math.round(rate*m.len):'—'))+'<br><small>'+i.log.slice(-6).join('  ·  ')+' '+(i.free?'FREE HIT':'')+'</small></div><div class="banner"></div></div>'+(auto?'':'<div class="track"><div></div></div>')+'<small id="note" aria-live="polite">'+m.note+'</small>'+(auto?btn('Simulate over','simulate()','cta'):gamePad(bat))+'<div class="row tools">'+tactics(m,i,bat)+btn('▶ Autoplay','setWatch(true)')+btn('Camera','angle=(angle+1)%3')+(lastReplay?btn('Replay','replay()'):'')+go('Save & exit','Home')+'</div><section>'+[i.on,i.off].map((k,j)=>squad(i.team)[k].name+(j?'':' *')+' '+i.bat[k].r+' ('+i.bat[k].b+')').join(' &nbsp; · &nbsp; ')+'<br>'+arm.name+' '+fig.w+'/'+fig.r+' ('+overs(fig.b)+') · Partnership '+i.pair+' · Extras '+i.x+report(m,i,rem,need,rate,arm,fig)+'</section><details><summary>Full scorecard</summary>'+card(m)+'</details>'
 move=stadium($('.ground'),false,!s.day,[teams[i.team][2],teams[bowling()][2]],m.venue,s.quality)
 $('.ground').onclick=e=>!e.target.closest('button')&&$('#act')&&action()
}
function card(m){
 return [...m.done,...(m.finished?[]:[m.i])].map(i=>'<h3>'+score(i)+'</h3>'+table('Batter|Runs|Balls|Dismissal',i.bat.map((a,k)=>[squad(i.team)[k].name,a.r,a.b,a.out]))+table('Bowler|Overs|Runs|Wickets',i.bowl.map((a,k)=>[squad(i.team===m.me?m.opp:m.me)[k].name,overs(a.b),a.r,a.w]).filter(r=>r[1]!=='0.0'||r[2]))+'Fall of wickets '+i.fall.join(', ')).join('')
}
const shotKeys=[9,0,1,2,7,8,3,4,5]
const arrows=['↖','↑','↗','←','◆','→','↙','↓','↘']
function padKey(group,k,label,selected,title){
 return '<button type="button" data-pad="'+group+'" aria-label="'+title+'" aria-pressed="'+(selected===k)+'" onclick="pickKey(this,'+k+')">'+label+'</button>'
}
function pickKey(el,k){
 const group=el.dataset.pad
 if(flight&&(flight.lock||group!=='shot'))return
 if(group==='shot')shot=k
 else if(group==='delivery')delivery=k
 else if(group==='line')line=k
 else field=k
 for(const b of document.querySelectorAll('[data-pad="'+group+'"]'))b.setAttribute('aria-pressed',String(b===el))
 $('#choice').textContent=group==='shot'?shots[shot]:balls[delivery]+' · '+['Leg','Middle','Off'][line]
 // A shot button doubles as a timed swing while the ball is in flight.
 if(flight)action()
}
function gamePad(batting){
 const target=(group,title,list,value)=>'<div class="target"><small>'+title+'</small>'+list.map((v,k)=>padKey(group,k,v,value,title+' '+v)).join('')+'</div>'
 let keys=batting?'<div class="compass">'+shotKeys.map((k,j)=>padKey('shot',k,'<b>'+arrows[j]+'</b>'+['Helicopter','Straight','Cover','Pull','Defend','Cut','Hook','Sweep','Reverse'][j],shot,shots[k])).join('')+'</div>':
 '<div class="delivery">'+balls.map((v,k)=>padKey('delivery',k,v,delivery,v)).join('')+'</div>'
 const icon=batting?'<path d="M5 25 17 13l4 4L9 29H5zM19 15 29 5"/><circle cx="8" cy="8" r="3"/>':'<circle cx="16" cy="16" r="12"/><path d="M8 7q12 0 17 17M6 10q12 0 16 17"/>'
 return '<div class="console '+(batting?'batting':'bowling')+'"><div class="padhead"><strong>'+(batting?'Batting':'Bowling')+'</strong><span id="choice">'+(batting?shots[shot]:balls[delivery]+' · '+['Leg','Middle','Off'][line])+'</span></div>'+
 '<div class="deck">'+keys+'<div class="trigger"><button id="act" onclick="action()"><svg viewBox="0 0 32 32" aria-hidden="true">'+icon+'</svg><span id="verb">'+(batting?'Face ball':'Run up')+'</span></button>'+
 (batting?padKey('shot',6,'↑ Loft',shot,'Loft'):'')+'</div></div>'+
 (batting?'':'<div class="targets">'+target('line','Line',['Leg','Middle','Off'],line)+target('field','Field',['Even','Leg','Off'],field)+'</div>')+
 '<div id="cue">'+(batting?'Choose a shot, then tap Face ball. Tap Swing or a shot in the green zone.':'Choose a ball and line. Tap Run up, then Release in the green zone.')+'</div></div>'
}
function action(){
 if(flight){
  if(!flight.lock)resolveBall((performance.now()-flight.start)/flight.duration)
  return
 }
 try{ctx??=new AudioContext();ctx.resume()}catch{}
 let bat=s.m.me===s.m.i.team
 flight={start:performance.now(),duration:1500-130*s.diff,type:bat?rand(11):delivery}
 $('#verb').textContent=bat?'Swing!':'Release!'
 $('#act').classList.add('ready')
 $('#cue').textContent=bat?'Tap a shot or Swing as the marker crosses green.':'Tap Release as the marker crosses green.'
 if(!bat)for(const el of document.querySelectorAll('[data-pad]'))el.disabled=true
 $('#note').textContent=bat?balls[flight.type]:'Aim for green'
 function tick(t){
  let p=Math.max(0,(t-flight.start)/flight.duration)
  $('.track div').style.left=Math.min(100,100*p)+'%'
  move(bat?Math.min(1,2*p):p*.35)
  if(p>=1)resolveBall(1);else anim=requestAnimationFrame(tick)
 }
 anim=requestAnimationFrame(tick)
}
document.onkeydown=e=>{
 if(e.code==='Space'&&$('#act')&&!e.repeat&&e.target.tagName!=='SELECT'){e.preventDefault();action()}
}
function outcome(i,bat,arm,timing,type,stroke,side,venue,ai=false){
 let err=Math.abs(timing-.5),spin=[2,3].includes(type)
 if(rand(45)===0)return {extra:rand(4)?'WD':'NB'}
 let fatigue=i.bowl[armIndex(i)].b/500
 let advantage=(bat.bat-arm.bowl)/300+fatigue+(i.b<Math.ceil(i.limit*.3/6)*6?.045:0)+(s.weather===1&&!spin?-.04:0)+(s.pitch===1?.08:s.pitch===2&&!spin||s.pitch===3&&spin?-.08:0)
 let good=type===5?[2,3,8]:spin?[4,5]:[0,1,9]
 let boost=good.includes(stroke)?.09:0
 let defend=stroke===7,loft=[3,6,9].includes(stroke)
 let quality=1-err*2.8+advantage+boost+Math.random()*.32-.18-venue*.006
 if(side&&side===([2,3,4,9].includes(stroke)?1:2))quality-=.14
 if(quality<.48&&Math.random()<(defend?.08:loft?.57:.31))return {out:pick(['Caught','Bowled','LBW',spin?'Stumped':'Caught','Bowled','Caught','Hit wicket'])}
 return {runs:defend?Number(quality>.92):quality>.96&&loft&&bat.power+rand(40)>82?6:quality>.84?4:quality>.8?3:quality>.65?2:quality>.42?1:0}
}
function resolveBall(p){
 cancelAnimationFrame(anim);flight.lock=true
 $('#act').disabled=true
 $('#verb').textContent='In play'
 $('#cue').textContent='Delivery in progress'
 let m=s.m,i=m.i,bat=i.team===m.me,type=flight.type,stroke=bat?shot:rand(10),err=Math.abs(.5-p)
 const lineMatch=line===0?[2,3,4,9].includes(stroke):line===2?[1,5,8].includes(stroke):[0,6,7].includes(stroke)
 let timing=bat?p:.5+Math.max(0,.27-err*.55+Math.random()*.22-.042*s.diff+(lineMatch?-.045:.04))
 let e=outcome(i,squad(i.team)[i.on],squad(bowling())[armIndex(i)],timing,type,stroke,bat?rand(3):field,m.venue)
 if(!bat&&err>.35)e={extra:rand(3)?'WD':'NB'}
 if((i.free||e.extra)&&e.out)e={}
 let label=err<.045?'Perfect':err<.135?'Good':p<.5?'Early':'Late'
 $('#note').textContent=label+' · '+balls[type]+' · '+shots[stroke]
 let dir=[0,.7,-1,-.85,-.6,.9,.2,0,1,-.5][stroke]
 lastReplay={dir,power:(e.runs||0)*11,label:e.out||e.extra||(e.runs===6?'SIX':e.runs===4?'FOUR':String(e.runs||0)),bat,aim:bat?0:line-1}
 animateShot(lastReplay,1,()=>{
  if(bat&&e.out==='LBW'&&m.review&&confirm('LBW · Use your review?')){
   if(rand(3)===0){e={};label='Overturned'}else{m.review--;label='Umpire upheld'}
  }
  if(bat&&[1,2].includes(e.runs)&&(!m.target||i.r+e.runs<m.target)){
   $('#cue').textContent='Stop or risk an extra run on the pitch.'
   $('.banner').innerHTML=btn('Stop at '+e.runs,'finishRun(false)')+' '+btn('Run +1','finishRun(true)','cta')
   $('.banner').style.pointerEvents='auto'
   window.finishRun=risk=>{if(risk){if(rand(4)===0)e={out:'Run out'};else e.runs++}commit(e,label+' · '+(bat?shots[stroke]:balls[type]));show('Live')}
  }else{commit(e,label+' · '+(bat?shots[stroke]:balls[type]));show('Live')}
 })
}
function animateShot(r,speed,end){
 const t0=performance.now()
 function tick(t){
  let f=(t-t0)*speed/760
  if(!r.bat&&f<.6)move(f/.6,0,0,0,r.aim)
  else {move(1,Math.min(1,f-(r.bat?0:.6)),r.dir,r.power);$('.banner').textContent=r.label}
  if(f<(r.bat?1:1.6))anim=requestAnimationFrame(tick);else end()
 }
 anim=requestAnimationFrame(tick)
}
function replay(){if(flight)return;flight={lock:true};animateShot(lastReplay,.42,()=>show('Live'))}
function announce(i,e){
 const lines=[['Dot ball','Runs added','Four!','Six!','Wicket!','Extra'],['कोई रन नहीं','रन मिले','चौका','छक्का','विकेट','अतिरिक्त रन'],['పరుగు లేదు','పరుగులు','ఫోర్','సిక్స్','వికెట్','అదనపు పరుగు']]
 let msg=lines[s.lang][e.out?4:e.extra?5:e.runs===6?3:e.runs===4?2:e.runs?1:0]+' · '+i.r+'/'+i.w
 if(s.voice&&window.speechSynthesis){let u=new SpeechSynthesisUtterance(msg);u.lang=['en-IN','hi-IN','te-IN'][s.lang];u.volume=s.volume/100;speechSynthesis.cancel();speechSynthesis.speak(u)}
 if(ctx&&s.volume){let a=ctx.createOscillator(),g=ctx.createGain();a.frequency.value=e.out?110:e.runs>=4?710:320;g.gain.value=s.volume/550;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.23);a.connect(g).connect(ctx.destination);a.start();a.stop(ctx.currentTime+.25)}
 return msg
}
function commit(e,label,auto=false){
 let m=s.m,i=m.i
 play(i,e,armIndex(i));m.note=label+' · '+(auto?'Simulated':announce(i,e))+' · '+i.log.at(-1)
 if(!ended(i,m.target)){
  if(!auto&&s.weather===2&&!m.rain&&i.b>=i.limit/2){m.rain=true;m.note='Rain delay · Play resumes shortly';m.pause=Date.now()+3500}
  return
 }
 m.done.push(i)
 if(!m.practice&&!m.target){m.target=i.r+1;m.i=innings(bowling(),m.len*6,i.cap);m.note='Chase · '+m.target+' to win';return}
 m.win=m.practice?null:result(m.done.at(-2),i)
 if(!m.practice&&m.win===null){
  m.len=1;m.superOver=true;delete m.target;m.i=innings(i.team,6,2);m.note='Tied · Super Over';return
 }
 m.finished=true
 if(!m.practice){
  let [first,second]=m.done
  m.star=[first,second].flatMap((inn,j)=>squad(inn.team).slice(0,11).map((p,k)=>({name:p.name,points:inn.bat[k].r+20*m.done[1-j].bowl[k].w}))).sort((a,b)=>b.points-a.points)[0].name
  record(m)
 }
 save()
}
function simulate(){
 let m=s.m,i=m.i,end=Math.floor(i.b/6)*6+6
 while(!m.finished&&m.i===i&&i.b<end)commit(aiEvent(i,squad(i.team),squad(bowling()),m.venue),'AI',true)
 show('Live')
}
function aiEvent(i,a,b,v){return outcome(i,a[i.on],b[armIndex(i)],.5+Math.random()*.36,rand(11),rand(10),rand(3),v,true)}
