const KINDS={townsfolk:{hp:20,speed:1,parts:[[.6,.9,.4,0,.75,0,0x2f7f86],[.45,.45,.45,0,1.42,0,0xc98f65],[.7,.12,.7,0,1.7,0,0xd8b24a]]},
woolback:{hp:8,speed:1.2,parts:[[.9,.7,1.2,0,.7,0,0xd9cfe8],[.4,.4,.4,0,1,.75,0x4b3a5c],[.7,.35,.9,0,.17,0,0x4b3a5c]]},
duskling:{hp:12,speed:2.2,parts:[[.7,.7,.5,0,.75,0,0x3b1f4f],[.5,.4,.4,0,1.3,0,0x57306f],[.12,.1,.05,-.12,1.35,.22,0x9dff4a],[.12,.1,.05,.12,1.35,.22,0x9dff4a],[.5,.4,.3,0,.2,0,0x23112f]]}};
function makeMob(kind,x,y,z){const k=KINDS[kind],o=new THREE.Group();for(const p of k.parts){const m=new THREE.Mesh(new THREE.BoxGeometry(p[0],p[1],p[2]),new THREE.MeshBasicMaterial({color:p[6]}));m.position.set(p[3],p[4],p[5]);o.add(m)}o.position.set(x,y,z);return{kind,o,hp:k.hp,speed:k.speed,a:Math.random()*6,t:0,cool:0,vy:0,home:[x,z]}}
const solid=(x,y,z)=>{const b=getB(Math.floor(x),Math.floor(y),Math.floor(z));return b!=0&&b!=B.WATER&&b!=B.CROP};
function updateMob(m,dt,p,hurt){
 const q=m.o.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);m.t-=dt;m.cool-=dt;
 let move=m.speed;
 if(m.kind=='duskling'&&hurt&&d<16){m.a=Math.atan2(dx,dz);if(d<1.2&&Math.abs(p.y-q.y)<2){move=0;if(m.cool<=0){hurt(3);m.cool=1.2}}}
 else if(m.t<=0){m.t=2+Math.random()*4;m.a=Math.random()*6.28;if(m.kind=='townsfolk'&&Math.hypot(q.x-m.home[0],q.z-m.home[1])>6)m.a=Math.atan2(m.home[0]-q.x,m.home[1]-q.z)}
 const nx=q.x+Math.sin(m.a)*move*dt,nz=q.z+Math.cos(m.a)*move*dt;m.o.rotation.y=m.a;
 if(!solid(nx,q.y+.2,nz)&&!solid(nx,q.y+1.2,nz)){q.x=nx;q.z=nz}else if(!solid(nx,q.y+1.3,nz)&&m.vy==0)m.vy=7;
 m.vy-=20*dt;const ny=q.y+m.vy*dt;
 if(m.vy<0&&solid(q.x,ny,q.z)){q.y=Math.floor(ny)+1;m.vy=0}else q.y=ny}
