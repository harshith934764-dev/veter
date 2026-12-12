// Exercise game state independently of the GPU and browser layout.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
let snapshot
function boot(width){
 const elements={},queue=new Map()
 let clock=0,id=0
 function schedule(cb,ms){queue.set(++id,()=>cb(clock+=ms));return id}
 function step(){const [k,f]=queue.entries().next().value;queue.delete(k);f()}
 const sandbox={innerWidth:width,structuredClone,alert:m=>{throw Error(m)},confirm:()=>true,assert,console,performance:{now:()=>clock},step,queued:()=>queue.size,setTimeout:schedule,requestAnimationFrame:cb=>schedule(cb,200),clearTimeout:k=>queue.delete(k),cancelAnimationFrame:k=>queue.delete(k),stopScene(){},stadium(){return ()=>{}},document:{querySelectorAll(){return []},querySelector(k){return elements[k]??={classList:{add(){}},style:{},value:k==='#pro'?'Amit':18}},body:{classList:{toggle(){},remove(){}}}},localStorage:{setItem(k,v){snapshot=v},getItem(){return snapshot||null}}}
 vm.createContext(sandbox)
 for(let file of ['rules','game','club'])vm.runInContext(fs.readFileSync('ipl27/'+file+'.js','utf8'),sandbox)
 return code=>vm.runInContext(code,sandbox)
}
boot(1280)(`
for(let id of modes){show(id);assert(main.innerHTML.length>20)}
start('Quick Match');toss(true);commit({runs:4},'Good');show('Live')
`)
boot(390)(`
assert.equal(s.m.i.r,4);show('Live')
start('Super Over');toss(true)
for(let n=0;n<12;n++)commit({runs:1},'',true)
assert(!s.m.finished);assert.equal(s.m.i.team,s.opp)
assert.equal(s.m.done.length,2)
commit({out:'Caught'},'',true);assert.equal(s.m.done.length,2);commit({out:'Bowled'},'',true);commit({runs:1},'',true)
assert.equal(s.m.win,s.me)
show('Live');show('Player Selection')
for(let j=0;j<10;j++){choose(j);best();assert(valid(xi(j)))}
s.double=1;s.length=20;season()
while(s.league.champ===undefined)simSeason()
assert.equal(s.league.n,94);assert(s.league.table.every(x=>x.p===18))
show('Fixtures');show('Points Table')
openAuction();bid(true);while(s.auction.lots.length)bid(false)
assert(s.auction.cash.every(x=>x>=0));show('Career');createPro();careerMatch()
assert.equal(s.m.squads[0][0].id,999)
toss(true);while(!s.m.finished)simulate()
for(let id of modes)show(id)
console.log('Game state checks passed')
`)
boot(390)(`
s.length=2;watchMatch('Quick Match')
assert(s.m.toss);step();step()
assert(s.m.pending);setWatch(true,true)
assert.equal(queued(),0);assert.equal(s.m.i.log.length,0)
setWatch(true);step();show('Home');assert.equal(queued(),0)
`)
boot(1280)(`
show('Live');assert(s.m.paused)
setWatch(true);while(!s.m.i.log.length)step()
assert.equal(s.m.i.log.length,1);setWatch(false)
assert.equal(queued(),0);assert(!s.m.watching)
const baseline=s.history.length
setWatch(true)
for(let n=0;!s.m.finished&&n<2000;n++)step()
assert(s.m.finished);assert.equal(s.history.length,baseline+1);assert.equal(queued(),0)
for(const speed of [0,1,2,3]){
 s.speed=speed;watchMatch('Super Over')
 for(let n=0;!s.m.finished&&n<2000;n++)step()
 assert(s.m.finished);assert.equal(queued(),0)
}
console.log('Autoplay, interruption, speed and resume checks passed')
`)
boot(390)(`
s.m=null;s.diff=1
drill(true)
assert.equal(s.m.i.team,s.me)
assert.equal((main.innerHTML.match(/data-pad="shot"/g)||[]).length,10)
action();step();step();step()
pickKey({dataset:{pad:'shot'}},6)
assert.equal(shot,6);assert(flight.lock)
drill(false)
assert.equal(s.m.i.team,s.opp)
assert.equal((main.innerHTML.match(/data-pad="delivery"/g)||[]).length,11)
pickKey({dataset:{pad:'delivery'}},4)
pickKey({dataset:{pad:'field'}},2)
pickKey({dataset:{pad:'line'}},2)
action()
assert.equal(flight.type,4);assert.equal(field,2);assert.equal(line,2)
step();step();step();action()
while(queued())step()
assert.equal(s.m.i.log.length,1)
console.log('Touch shot and bowling checks passed')
`)
boot(390)(`
s.m=null;drill(false);delivery=4;action();action()
while(queued())step()
assert.equal(s.m.i.b,0)
assert.equal(s.m.i.r,1)
assert(s.m.note.includes('Yorker'))
assert(main.innerHTML.includes('CRR —'))
console.log('Early release and extras display passed')
`)
