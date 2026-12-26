const $=s=>document.querySelector(s);
const NAMES=['','Grass','Dirt','Stone','Sand','Log','Leaves','Water','Planks','Brick','Glass','Snow','Soil','Crop','Forge','Ore'];
Object.assign(NAMES,{100:'Stick',101:'Wood pick',102:'Stone pick',103:'Blade',104:'Meat',105:'Bread'});
const RECIPES=[[8,4,{5:1}],[100,4,{8:2}],[101,1,{8:3,100:2}],[102,1,{3:3,100:2}],[103,1,{3:2,100:1}],[9,2,{3:2,2:2}],[10,1,{4:1,5:1}],[14,1,{9:4,15:2}],[105,1,{13:3}]];
// tiles: 0-14 = block ids 1-15, 15 = grass side
const COLORS=['#5da83c','#8a5c36','#85868c','#ddcc86','#6e4a2a','#2f7a35','#3670d6','#b98a50','#a5503f','#bfe6ee','#eef4fa','#5a3a22','#d5c13f','#4a4550','#85868c','#8a5c36'];
const cv=document.createElement('canvas');cv.width=256;cv.height=16;const c=cv.getContext('2d');
COLORS.forEach((col,i)=>{const o=i*16;c.fillStyle=col;c.fillRect(o,0,16,16);for(let x=0;x<16;x++)for(let y=0;y<16;y++){c.fillStyle=hash(x,y,i)<.5?'rgba(0,0,0,':'rgba(255,255,255,';c.fillStyle+=hash(y,x,i+40)*.18+')';c.fillRect(o+x,y,1,1)}
 if(i==15){c.fillStyle='#5da83c';for(let x=0;x<16;x++)c.fillRect(o+x,0,1,3+(hash(x,1,2)*3|0))}
 if(i==14){c.fillStyle='#f0a35a';for(let k=0;k<9;k++)c.fillRect(o+(hash(k,0,0)*14|0),hash(0,k,0)*14|0,2,2)}
 if(i==13){c.fillStyle='#ff8a2a';c.fillRect(o+4,7,8,6)}
 if(i==8){c.fillStyle='#d9b7a0';for(let y=3;y<16;y+=4)c.fillRect(o,y,16,1)}});
const tex=new THREE.CanvasTexture(cv);tex.magFilter=tex.minFilter=THREE.NearestFilter;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.1,90);scene.fog=new THREE.Fog(0x8fc4ef,30,64);scene.background=new THREE.Color();cam.rotation.order='YXZ';
const ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});document.body.prepend(ren.domElement);
const resize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=resize;resize();
const mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true}),wmat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,opacity:.65,side:THREE.DoubleSide});
const FACES=[[[1,0,0],[[1,0,1],[1,0,0],[1,1,1],[1,1,0]],.8],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,0],[0,1,1]],.8],[[0,1,0],[[0,1,1],[1,1,1],[0,1,0],[1,1,0]],1],[[0,-1,0],[[0,0,0],[1,0,0],[0,0,1],[1,0,1]],.5],[[0,0,1],[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],.65],[[0,0,-1],[[1,0,0],[0,0,0],[1,1,0],[0,1,0]],.65]];
const chunks={};
function build(cx,cz){const key=cx+','+cz;if(chunks[key])for(const m of chunks[key].children)m.geometry.dispose(),0;if(chunks[key])scene.remove(chunks[key]);
 const G=new THREE.Group(),sets=[[[],[],[],[]],[[],[],[],[]]];
 for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++)for(let y=0;y<H;y++){const b=getB(x,y,z);if(!b)continue;
  const[P,U,C,I]=sets[b==7?1:0];
  FACES.forEach(([n,vs,s],f)=>{const nb=getB(x+n[0],y+n[1],z+n[2]);if(!(nb==0||(nb!=b&&(nb==7||nb==10||nb==13))))return;
   let t=b-1;if(b==1)t=f==2?0:f==3?1:15;const i=P.length/3;
   vs.forEach((v,k)=>{P.push(x+v[0],y+v[1]*(b==13?.6:1),z+v[2]);U.push((t+(k%2?.99:.01))/16,k>1?1:0);C.push(s,s,s)});I.push(i,i+1,i+2,i+2,i+1,i+3)})}
 sets.forEach(([P,U,C,I],j)=>{if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);G.add(new THREE.Mesh(g,j?wmat:mat))});
 chunks[key]=G;scene.add(G)}
function edit(x,y,z,v){setB(x,y,z,v);const s=new Set();for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const i=(x+a)>>4,k=(z+b)>>4;if(i>=0&&k>=0&&i<8&&k<8)s.add(i+','+k)}s.forEach(q=>build(...q.split(',').map(Number)))}

const P={x:64.5,y:20,z:70.5,vy:0,yaw:0,pitch:-.2,hp:20,food:20,xp:0,mode:'survival',third:false};
const inv={},hot=[0,0,0,0,0,0,0,0,0],keys={},input={jx:0,jy:0};let sel=0,playing=false,mobs=[],time=60,dig=0,digKey='',tick=0,spawnT=0;
const avatar=makeMob('townsfolk',0,0,0).o;scene.add(avatar);
const say=t=>{$('#msg').textContent=t;clearTimeout(say.h);say.h=setTimeout(()=>$('#msg').textContent='',2500)};
function give(id,n=1){inv[id]=(inv[id]||0)+n;if(inv[id]<=0){delete inv[id];const i=hot.indexOf(id);if(i>=0)hot[i]=0}else if(!hot.includes(id)){const i=hot.indexOf(0);if(i>=0)hot[i]=id}drawBar()}
function drawBar(){$('#bar').innerHTML=hot.map((id,i)=>`<button class="slot${i==sel?' sel':''}" data-s="${i}" style="${id&&id<16?'border-bottom:8px solid '+COLORS[id-1]:''}">${id?NAMES[id]+(P.mode=='creative'?'':' '+inv[id]):''}</button>`).join('')}
function drawBag(){const ids=P.mode=='creative'?NAMES.map((_,i)=>i).filter(i=>NAMES[i]):Object.keys(inv).map(Number);
 $('#bag').innerHTML=`<h3>Bag (tap to put in selected slot)</h3>${ids.map(i=>`<button data-i="${i}">${NAMES[i]} ${inv[i]||''}</button>`).join('')||'empty'}<h3>Craft</h3>${RECIPES.map(([id,n,need],r)=>`<button data-r="${r}">${n}× ${NAMES[id]} ← ${Object.entries(need).map(([i,q])=>q+' '+NAMES[i]).join(', ')}</button>`).join('')}<p><button data-a="eat">Eat</button><button data-a="mode">Mode: ${P.mode}</button><button data-a="bag">Close</button></p>`}
function craft(r){const[id,n,need]=RECIPES[r];if(!Object.entries(need).every(([i,q])=>(inv[i]||0)>=q))return say('Missing materials');for(const[i,q]of Object.entries(need))give(+i,-q);give(id,n);P.xp++;drawBag()}
function respawn(){Object.assign(P,{x:64.5,y:20,z:70.5,vy:0,hp:20,food:20})}
function hurt(n){if(P.mode=='creative')return;P.hp-=n;say('Ouch!');if(P.hp<=0){P.xp=0;respawn();say('You fainted and woke in the village')}}
function eat(){const id=inv[105]?105:inv[104]?104:0;if(!id)return say('No food');if(P.food>=20)return say('Not hungry');give(id,-1);P.food=Math.min(20,P.food+6);say('Tasty')}
const tall=()=>input.crouch||keys.KeyC?1.4:1.75;
function hits(x,y,z){for(let i=Math.floor(x-.3);i<=Math.floor(x+.3);i++)for(let j=Math.floor(y);j<=Math.floor(y+tall());j++)for(let k=Math.floor(z-.3);k<=Math.floor(z+.3);k++)if(solid(i,j,k))return true;return false}
const look=()=>new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(P.pitch,P.yaw,0,'YXZ'));
const eye=()=>new THREE.Vector3(P.x,P.y+tall()-.15,P.z);
function ray(){const o=eye(),d=look();let prev=null;for(let t=0;t<6;t+=.05){const p=o.clone().addScaledVector(d,t);for(const m of mobs)if(Math.hypot(p.x-m.o.position.x,p.z-m.o.position.z)<.6&&p.y>m.o.position.y&&p.y<m.o.position.y+1.8)return{mob:m};const c=[p.x,p.y,p.z].map(Math.floor),b=getB(...c);if(b&&b!=7)return inside(...c)?{c,b,prev}:null;prev=c}}
function attack(m){if(m.kind=='townsfolk')return say(['Fresh bread needs three crops.','The forge house is the brick one.','Stay near lamps... well, we have none. Stay inside at night.'][Math.random()*3|0]);
 m.hp-=hot[sel]==103?6:2;m.a+=3.14;if(m.hp<=0){scene.remove(m.o);mobs.splice(mobs.indexOf(m),1);P.xp+=3;if(m.kind=='woolback')give(104,2)}}
function digging(dt){const h=ray();if(!input.brk||!h||!h.c){dig=0;return}
 const k=h.c.join(),tool=hot[sel],hard={3:4,9:4,14:4,15:5,5:2,8:2,6:.3,13:.1}[h.b]||.6;if(k!=digKey){digKey=k;dig=0}
 dig+=dt*([3,9,14,15].includes(h.b)?(tool==102?8:tool==101?4:1):1);say('Breaking '+Math.min(99,dig/hard*100|0)+'%');
 if(P.mode=='creative'||dig>=hard){edit(...h.c,0);dig=0;say('');if(P.mode=='survival'){give(h.b);if(h.b==15)P.xp+=2}if(P.mode=='creative')input.brk=false}}
function place(){const h=ray(),id=hot[sel];if(id==104||id==105)return eat();if(!h||!h.prev||!id||id>15)return;const[x,y,z]=h.prev;if(!inside(x,y,z))return;
 const old=getB(x,y,z);edit(x,y,z,id);if(id!=7&&hits(P.x,P.y,P.z))return edit(x,y,z,old);if(P.mode=='survival')give(id,-1)}
function act(a){if(a=='view')P.third=!P.third;if(a=='bag'){const b=$('#bag');b.hidden=!b.hidden;drawBag();input.brk=false;document.exitPointerLock&&document.exitPointerLock()}if(a=='place')place();if(a=='eat')eat();if(a=='mode'){P.mode=P.mode=='survival'?'creative':'survival';drawBag();drawBar()}
 if(a=='brk'){const h=ray();if(h&&h.mob)attack(h.mob);else input.brk=true}}
function start(mode){P.mode=mode;generate(Math.random()*1e9);for(let i=0;i<8;i++)for(let k=0;k<8;k++)build(i,k);
 mobs=villageSpawns.map(p=>makeMob('townsfolk',...p));for(let i=0;i<10;i++)spawn('woolback');mobs.forEach(m=>scene.add(m.o));
 if(mode=='creative')[1,2,3,4,5,8,9,10,7].forEach((v,i)=>hot[i]=v);$('#start').hidden=true;playing=true;drawBar()}
function spawn(kind){const x=8+Math.random()*112|0,z=8+Math.random()*112|0;let y=H-1;while(y&&!getB(x,y,z))y--;if(getB(x,y,z)==7||Math.hypot(x-P.x,z-P.z)<10)return;const m=makeMob(kind,x+.5,y+1,z+.5);mobs.push(m);scene.add(m.o)}

addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.m)start(d.m);if(d.s){sel=+d.s;drawBar()}if(d.i){hot[sel]=+d.i;drawBar()}if(d.r)craft(+d.r);if(d.a&&(!t.closest('#btns')||(d.a=='bag'&&playing)))act(d.a)});
addEventListener('keydown',e=>{keys[e.code]=1;if(!playing)return;if(e.code=='KeyE')act('bag');if(e.code=='KeyV')act('view');if(e.code=='KeyF')eat();if(/^Digit[1-9]/.test(e.code)){sel=e.code[5]-1;drawBar()}});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('contextmenu',e=>e.preventDefault());
const el=ren.domElement,turn=(x,y)=>{P.yaw-=x*.005;P.pitch=Math.max(-1.5,Math.min(1.5,P.pitch-y*.005))};
el.addEventListener('mousedown',e=>{if(!playing||matchMedia('(pointer:coarse)').matches)return;if(!document.pointerLockElement)return el.requestPointerLock&&el.requestPointerLock();act(e.button==2?'place':'brk')});
addEventListener('mouseup',()=>input.brk=false);addEventListener('mousemove',e=>{if(document.pointerLockElement)turn(e.movementX*.5,e.movementY*.5)});
let lid=null,lx,ly;el.addEventListener('pointerdown',e=>{if(e.pointerType=='touch'){lid=e.pointerId;lx=e.clientX;ly=e.clientY}});
el.addEventListener('pointermove',e=>{if(e.pointerId==lid){turn(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY}});
const joy=$('#joy'),stick=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-55)/45,y=(e.clientY-r.top-55)/45,l=Math.max(1,Math.hypot(x,y));input.jx=x/l;input.jy=y/l;joy.firstChild.style.transform=`translate(${x/l*35}px,${y/l*35}px)`};
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);stick(e)};joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))stick(e)};
joy.onpointerup=joy.onpointercancel=()=>{input.jx=input.jy=0;joy.firstChild.style.transform=''};
document.querySelectorAll('#btns button').forEach(b=>{const a=b.dataset.a;b.onpointerdown=()=>{if(!playing)return;if(a=='jump')input.jump=true;else if(a=='crouch'){input.crouch=!input.crouch||hits(P.x,P.y,P.z);b.classList.toggle('sel',!!input.crouch)}else if(a!='bag')act(a)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{if(a=='jump')input.jump=false;if(a=='brk')input.brk=false}});

function update(dt){
 let fx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+input.jx,fz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+input.jy;const l=Math.hypot(fx,fz);if(l>1){fx/=l;fz/=l}
 const crouch=tall()<1.7,run=!crouch&&P.food>6&&(keys.ShiftLeft||Math.hypot(input.jx,input.jy)>.95),water=getB(Math.floor(P.x),Math.floor(P.y+.4),Math.floor(P.z))==7,sp=(crouch?2:run?6.5:4.2)*(water?.6:1)*dt;
 const s=Math.sin(P.yaw),co=Math.cos(P.yaw),ground=hits(P.x,P.y-.05,P.z);
 for(const[ax,v]of[['x',(fx*co+fz*s)*sp],['z',(fz*co-fx*s)*sp]]){const n={x:P.x,y:P.y,z:P.z};n[ax]+=v;
  if(!hits(n.x,n.y,n.z)){if(!(crouch&&ground&&!hits(n.x,n.y-.1,n.z)))P[ax]=n[ax]}}
 if((keys.Space||input.jump)&&(ground||water))P.vy=water?3:7.5;
 P.vy=Math.max(water?-2:-30,P.vy-(water?6:22)*dt);
 if(!hits(P.x,P.y+P.vy*dt,P.z))P.y+=P.vy*dt;else{if(P.vy<-13&&!water)hurt((-P.vy-13)|0);if(P.vy<0)P.y=Math.floor(P.y+P.vy*dt)+1.001;P.vy=0}
 if(P.y<-5)respawn();
 time=(time+dt)%240;const light=Math.max(.25,Math.min(1,.65+Math.sin(time/240*6.283)*.9)),night=light<.45;
 mat.color.setScalar(light);wmat.color.setScalar(light);scene.background.setRGB(.56*light,.77*light,.94*light);scene.fog.color.copy(scene.background);
 if((spawnT-=dt)<0){spawnT=5;if(night&&P.mode=='survival'&&mobs.filter(m=>m.kind=='duskling').length<6)spawn('duskling')}
 for(const m of[...mobs]){if(m.kind=='duskling'&&!night){scene.remove(m.o);mobs.splice(mobs.indexOf(m),1);continue}updateMob(m,dt,P,P.mode=='survival'?hurt:null);m.o.visible=Math.hypot(m.o.position.x-P.x,m.o.position.z-P.z)<50}
 if(P.mode=='survival'&&(tick+=dt*(run&&l>.1?3:1))>20){tick=0;if(P.food>0)P.food--;else hurt(1);if(P.food>16&&P.hp<20)P.hp=Math.min(20,P.hp+2)}
 digging(dt);
 for(const k in chunks){const[i,j]=k.split(',');chunks[k].visible=Math.hypot(i*16+8-P.x,j*16+8-P.z)<72}
 const e=eye();avatar.visible=P.third;avatar.position.set(P.x,P.y,P.z);avatar.rotation.y=P.yaw+3.14;avatar.scale.y=tall()/1.75;
 if(P.third){const back=look().negate();let d=.5;while(d<4&&!solid(...e.clone().addScaledVector(back,d+.3).toArray()))d+=.2;e.addScaledVector(back,d)}
 cam.position.copy(e);cam.rotation.set(P.pitch,P.yaw,0);
 $('#stats').textContent=(P.mode=='creative'?'Creative':`♥ ${P.hp}/20\nFood ${P.food}/20\nLevel ${P.xp/10|0} (XP ${P.xp})`)+(night?'\nNight':'\nDay')}
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(playing&&$('#bag').hidden)update(dt);ren.render(scene,cam)}
requestAnimationFrame(loop);
