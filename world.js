const W=128,H=48,SEA=14;
const B={AIR:0,GRASS:1,DIRT:2,STONE:3,SAND:4,LOG:5,LEAF:6,WATER:7,PLANK:8,BRICK:9,GLASS:10,SNOW:11,SOIL:12,CROP:13,FORGE:14,ORE:15};
const data=new Uint8Array(W*H*W),villageSpawns=[];
const inside=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<W;
const getB=(x,y,z)=>inside(x,y,z)?data[x+W*(z+W*y)]:(y<H?B.STONE:0);
const setB=(x,y,z,v)=>{if(inside(x,y,z))data[x+W*(z+W*y)]=v};
let SEED=1;
function hash(x,y,z){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177)^SEED;h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),s=t=>t*t*(3-2*t),l=(a,b,t)=>a+(b-a)*t,u=s(x-X),v=s(y-Y),w=s(z-Z),h=(i,j,k)=>hash(X+i,Y+j,Z+k),f=k=>l(l(h(0,0,k),h(1,0,k),u),l(h(0,1,k),h(1,1,k),u),v);return l(f(0),f(1),w)}
function generate(seed){
 SEED=seed|0;data.fill(0);villageSpawns.length=0;const tops=[];
 for(let x=0;x<W;x++)for(let z=0;z<W;z++){
  const t=noise(x/45,9,z/45),m=Math.max(0,noise(x/38,5,z/38)-.55);
  let h=Math.floor(13+noise(x/24,0,z/24)*7+noise(x/8,1,z/8)*3+m*55);
  const river=Math.abs(noise(x/40,3,z/40)-.5)<.025&&m<.1;if(river)h=SEA-3;
  h=Math.min(h,H-10);
  const biome=h>28?'snow':t>.62?'desert':t<.45?'forest':'meadow';
  for(let y=0;y<=h;y++){
   let b=y<h-3?(hash(x,y,z)<.03?B.ORE:B.STONE):y<h?B.DIRT:biome=='desert'||h<=SEA?B.SAND:biome=='snow'?B.SNOW:B.GRASS;
   if(biome=='desert'&&y>=h-3)b=B.SAND;
   if(y>1&&y<h-1&&h>SEA+1&&noise(x/9,y/6,z/9)>.73)b=0;
   setB(x,y,z,b)}
  for(let y=h+1;y<=SEA;y++)setB(x,y,z,B.WATER);
  tops.push([x,h,z,biome])}
 for(const[x,h,z,bi]of tops){
  if(h<=SEA||getB(x,h,z)!=B.GRASS||hash(x,77,z)>(bi=='forest'?.04:.004))continue;
  const th=4+(hash(x,8,z)*2|0);
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=th-2;dy<=th+1;dy++)if(Math.abs(dx)+Math.abs(dz)+(dy-th+2)<5&&!getB(x+dx,h+dy,z+dz))setB(x+dx,h+dy,z+dz,B.LEAF);
  for(let y=1;y<=th;y++)setB(x,h+y,z,B.LOG)}
 village(64,64)}
function box(x,y,z,w,h,d,b){for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)setB(x+i,y+j,z+k,b)}
function village(cx,cz){
 const g=18;box(cx-18,g-6,cz-18,37,6,37,B.DIRT);box(cx-18,g,cz-18,37,1,37,B.GRASS);box(cx-18,g+1,cz-18,37,20,37,0);
 box(cx-1,g,cz-18,3,1,37,B.SAND);
 const house=(x,z,wall)=>{box(x,g+1,z,7,4,7,wall);box(x+1,g+1,z+1,5,3,5,0);box(x,g+5,z,7,1,7,B.LOG);box(x+3,g+1,z+6,1,2,1,0);box(x,g+2,z+3,1,1,1,B.GLASS);box(x+6,g+2,z+3,1,1,1,B.GLASS);villageSpawns.push([x+3.5,g+1,z+8.5])};
 house(cx-13,cz-13,B.PLANK);house(cx+6,cz-13,B.PLANK);house(cx-13,cz+4,B.PLANK);
 house(cx+6,cz+4,B.BRICK);box(cx+7,g+1,cz+5,1,1,1,B.FORGE);box(cx+9,g+1,cz+10,3,3,1,0);
 box(cx-12,g,cz-3,9,1,5,B.SOIL);box(cx-12,g,cz-1,9,1,1,B.WATER);
 for(let x=cx-12;x<cx-3;x++)for(const z of[cz-3,cz-2,cz,cz+1])setB(x,g+1,z,B.CROP)}
