// Reuse one WebGL context across screens.
let renderer,frame,scene,cam,ball,bat,thrower,angle=0,homeView
function stopScene(){
 cancelAnimationFrame(frame)
 scene?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 scene=null
}
function stadium(host,home,day,colors,venue,quality){
 homeView=home
 if(!window.THREE)return flat(host)
 if(!renderer&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true})
  if(!context)return flat(host)
  try{renderer=new THREE.WebGLRenderer({canvas,context})}catch{return flat(host)}
 }
 const T=THREE
 try{renderer??=new T.WebGLRenderer({antialias:true})}catch{return flat(host)}
 host.prepend(renderer.domElement)
 renderer.setPixelRatio([.7,1,1.4,2][quality])
 scene=new T.Scene();cam=new T.PerspectiveCamera(53,1,.1,350)
 scene.background=new T.Color(day?0x80c7ef:0x101e43)
 scene.fog=new T.FogExp2(day?0xbce2ff:0x263766,.006)
 const sun=new T.DirectionalLight(0xffefda,1);sun.position.set(4,10,5)
 scene.add(sun,new T.HemisphereLight(0xffffff,0x99aacc,.83))
 function mesh(geo,c,x,y,z,parent=scene,lit=true){
  const o=new T.Mesh(geo,lit?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c}))
  o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(w,h,d,...p)=>mesh(new T.BoxGeometry(w,h,d),...p)
 const globe=(r,...p)=>mesh(new T.SphereGeometry(r,12,8),...p)
 const radius=63+venue
 for(let n=12;n>0;n--)mesh(new T.CircleGeometry(radius*n/12,80),n%2?0x35834b:0x31804b,0,-n*.003,0).rotation.x=-Math.PI/2
 mesh(new T.RingGeometry(radius-.4,radius,80),0xffffff,0,.02,0).rotation.x=-Math.PI/2
 box(3.4,.05,24,0xc9a774,0,0,0)
 for(const sign of [-1,1]){
  box(4,.015,.07,0xffffff,0,.03,sign*8.85)
  for(let k=-1;k<=1;k++)box(.05,.77,.05,0xffecca,k*.115,.42,sign*10)
  box(.32,.045,.05,0xffffff,0,.82,sign*10)
 }
 let lights=[]
 for(let n=0;n<40;n++){
  let g=new T.Group();scene.add(g);g.rotation.y=n*Math.PI/20
  for(let j=0;j<3;j++){
   box(15,5,5,0x27375a,0,2+j*5,radius+5+j*4,g)
   box(15,.56,1,j===2?colors[0]:0x789af9,0,1+j*5,radius+2+j*4,g,false)
  }
  if(n%5===2){
   box(.8,27,.8,0x617391,0,13,radius+14,g)
   for(let j=0;j<3;j++)lights.push(box(11,.9,.8,0xffffff,0,25+j*1.25,radius+12,g,false))
  }
 }
 let pts=[],rgb=[]
 for(let n=0;n<7000*(quality+1);n++){
  let a=Math.random()*6.28,y=Math.random()*14,r=radius+1+4*Math.floor(y/5)
  pts.push(r*Math.sin(a),y+1,r*Math.cos(a));rgb.push(...new T.Color([...colors,0xffffff,0xb7c7ee][n%4]).toArray())
 }
 let cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.Float32BufferAttribute(pts,3));cloud.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 scene.add(new T.Points(cloud,new T.PointsMaterial({size:.44,vertexColors:true})))
 function player(x,z,c){
  let g=new T.Group();scene.add(g);g.position.set(x,0,z)
  for(let d of [-1,1]){
   box(.17,.84,.22,c,d*.14,.46,0,g);box(.2,.12,.34,0xffffff,d*.14,.08,0,g)
   box(.13,.57,.16,c,d*.31,1.23,0,g).rotation.z=d*.23
  }
  box(.49,.66,.31,c,0,1.16,0,g);globe(.195,0xb87849,0,1.68,0,g);globe(.21,c,0,1.77,0,g)
  let shadow=mesh(new T.CircleGeometry(.43,16),0x29422f,0,.04,0,g);shadow.rotation.x=-Math.PI/2;shadow.scale.y=.45
  return g
 }
 let hitter=player(-.47,9,colors[0]),runner=player(1.6,-8,colors[0]);thrower=player(-.6,-11,colors[1])
 player(0,13,colors[1]);player(0,-13,0xeeeeee);player(-20,9,0xeeeeee)
 for(let n=0;n<9;n++){let a=n*.698+.4,r=n%3?25:52;player(r*Math.sin(a),r*Math.cos(a),colors[1])}
 bat=new T.Group();bat.position.set(.33,1.2,-.21);hitter.add(bat);box(.06,.38,.06,0x121629,0,-.16,0,bat);box(.16,.77,.1,0xffdd94,0,-.72,0,bat)
 ball=globe(.135,0xffffff,0,1,-9,scene,false)
 function draw(t){
  let w=host.clientWidth,h=host.clientHeight
  if(!w||!h){frame=requestAnimationFrame(draw);return}
  if(cam.aspect!==w/h||!cam.userData.ready){cam.userData.ready=true;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  if(home){cam.position.set(25*Math.cos(t*.00008),10,32);cam.lookAt(-14,6,-13)}
  else{cam.position.set(...[[0,3.3,15],[4,3,14],[0,5,-18]][angle]);cam.lookAt(0,1,angle===2?4:3)}
  for(let l of lights)l.material.color.setScalar(.85+.15*Math.sin(t*.002))
  renderer.render(scene,cam);frame=requestAnimationFrame(draw)
 }
 draw(performance.now());return (t,f=0,dir=0,power=0,aim=0)=>{
  let run=power>0&&power<40?f:0
  hitter.position.z=9-17*run;runner.position.z=-8+17*run
  hitter.position.y=runner.position.y=run?.12*Math.abs(Math.sin(run*23)):0
  thrower.position.z=-15+5*Math.min(1,t*2)
  thrower.rotation.x=-.28*Math.sin(t*3.14)
  bat.rotation.x=f?Math.sin(f*Math.PI)*1.9:-.55
  ball.position.set(f?dir*f*power:t*(.05+aim*.52),f?.5+power*.7*f*(1-f):.3+Math.abs(t-.72)*2.4,f?9-power*f:-9+18*t)
 }
}
function flat(host){
 const c=document.createElement('canvas');host.prepend(c);c.width=960;c.height=480
 const g=c.getContext('2d')
 const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function player(x,y,size,col){
  g.save();g.translate(x,y);g.scale(size,size)
  g.fillStyle='#10233755';g.beginPath();g.ellipse(4,0,17,4,0,0,7);g.fill()
  g.fillStyle='#112948';g.fillRect(-8,-22,6,22);g.fillRect(2,-22,6,22)
  g.fillStyle=col;g.fillRect(-10,-42,20,22);dot(0,-48,8,'#cd895f');dot(0,-52,8,col)
  g.restore()
 }
 function paint(t,f=0,d=0,power=0,aim=0){
  const sky=g.createLinearGradient(0,0,0,130)
  sky.addColorStop(0,'#071426');sky.addColorStop(1,'#426298')
  g.fillStyle=sky;g.fillRect(0,0,960,480)
  g.fillStyle='#172a43';g.fillRect(0,65,960,70)
  for(let j=0;j<6;j++)for(let x=0;x<960;x+=7)dot(x+j%2*3,72+j*8,2,['#ffc655','#ceddef','#6475a5','#37bdbb'][(x*j+x+j)%4])
  for(const x of [130,830]){
   g.fillStyle='#8895ac';g.fillRect(x,32,5,64)
   for(let y=0;y<3;y++)for(let k=-5;k<=5;k++)dot(x+k*7,20+y*7,3,'#efffff')
  }
  g.fillStyle='#475de3';g.fillRect(0,118,960,18);g.fillStyle='white';g.font='bold 13px Arial';g.textAlign='center'
  for(let x=0;x<960;x+=120)g.fillText('VETER',x+60,132)
  for(let j=0;j<10;j++){g.fillStyle=j%2?'#227a51':'#258654';g.fillRect(0,136+j*35,960,35)}
  g.fillStyle='#d3ae7b';g.beginPath();g.moveTo(435,165);g.lineTo(525,165);g.lineTo(600,480);g.lineTo(360,480);g.fill()
  g.fillStyle='white';g.fillRect(410,191,140,2);g.fillRect(350,403,260,3)
  for(let k=-1;k<=1;k++){g.fillRect(480+k*6,390,3,39);g.fillRect(480+k*3,158,2,20)}
  for(const [x,y] of [[140,290],[790,280],[255,166],[695,168],[62,195],[874,195]])player(x,y,y/300,'#38b3ff')
  player(424,152+t*28,.72,'#38b3ff');player(560,193,.75,'#ff8239')
  player(435,412,1.65,'#ff8239')
  g.save();g.translate(453,360);g.rotate(-.6+Math.sin(f*Math.PI)*2.2);g.fillStyle='#ffdf94';g.fillRect(-5,0,11,56);g.restore()
  const x=480+aim*t*55+d*f*360,y=148+t*260-f*260
  dot(x,y,4+5*t,'#13283d66');dot(x,y-Math.abs(.74-t)*55-power*f*(1-f)*6,5+5*t,'white')
 }
 paint(0);return paint
}
