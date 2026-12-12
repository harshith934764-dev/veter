const chromium=require('@sparticuz/chromium'), puppeteer=require('puppeteer-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true})
 try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 p.on('dialog',d=>d.dismiss())
 const ev=src=>p.evaluate(src)
 const url=pathToFileURL('ipl27/index.html').href
 await p.goto(url)
 for(const width of [1280,390,820]){
  await p.setViewport({width,height:850})
  for(const id of await ev('modes')){
   await ev("document.querySelectorAll('nav button')[modes.indexOf("+JSON.stringify(id)+")].click()")
   assert.equal(await ev('page'),id)
   assert(await ev('document.body.scrollWidth<=innerWidth+1'),id+' overflow '+width)
  }
 }
 await ev("show('Home')")
 await p.click('.hero .cta')
 await p.click('main .cta')
 await ev('toss(true)')
 await p.click('#act')
 await new Promise(r=>setTimeout(r,600))
 await p.keyboard.press('Space')
 await p.waitForFunction("!flight||document.querySelector('.banner button')",{timeout:15000})
 await ev("if(document.querySelector('.banner button'))finishRun(false)")
 assert.equal(await ev('s.m.i.log.length'),1)
 await p.reload()
 await p.click('.hero .cta')
 assert.equal(await ev('s.m.i.log.length'),1)
 await ev("s.m=null;start('Super Over');toss(true);for(let i=0;i<6;i++)commit({runs:1},'',true);commit({runs:6},'',true);commit({extra:'WD'},'',true);show('Live')")
 assert.equal(await ev('s.history.length'),1)
 await ev("season();while(s.league.champ===undefined)simSeason();show('Points Table')")
 assert.equal(await ev('s.league.n'),49)
 await ev("openAuction();bid(true);while(s.auction.lots.length)bid(false);show('Career');createPro();careerMatch()")
 assert.equal(await ev('s.m.squads[0][0].id'),999)
 assert.deepEqual(errors,[])
 console.log('Browser checks passed',await ev('renderer?"WebGL":"Canvas"'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
