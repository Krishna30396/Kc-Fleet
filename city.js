// The city itself: ground, roads, river, buildings, landmarks. Units are metres; +x east, +z south.
import * as THREE from 'three';
import {scene,R,pick,bx,cy,lam,inst,instC,mesh,fq,ln,GEO,vmat,label,join,pt} from './kit.js';
export const AVE=[-360,-120,120,360],STR=[-420,-300,-180,-60,60,210,330,450],RIV=[78,192];
const ROAD=0xc9d7f1,WALK=0xf6f9ff,BL=0x1c56d6,GRASS=0xdce7fb;
export const trees=[],lamps=[],parked=[],walks=[],spin=[];
const tree=(x,z,s=1,y=.2)=>trees.push([x,y,z,R(6.3),s*R(.8,1.2)]),clear=(x,z)=>!trees.some(t=>Math.hypot(t[0]-x,t[2]-z)<3);

// ---------- ground, river, road surface
const G=(x0,x1,z0,z1,y,c)=>{const m=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),lam(c),(x0+x1)/2,y,(z0+z1)/2,{cast:false});return m};
G(-3500,3500,-3500,RIV[0],-.12,0xf3f7ff);G(-3500,3500,RIV[1],3500,-.12,0xf3f7ff);
G(-648,648,-428,RIV[0],0,ROAD);G(-648,648,RIV[1],458,0,ROAD);
for(const z of RIV)bx(0,-6,z+(z<100?-.6:.6),7000,6.3,1.2);
const wt=lam(0x8fb5f8);export const water={value:0};
wt.onBeforeCompile=s=>{s.uniforms.uT=water;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;').replace('#include <color_fragment>',`#include <color_fragment>
vec2 p=vW.xz;float d=length(cameraPosition-vW);float n=sin(p.x*.31+uT*.7+2.4*sin(p.y*.47+uT*.3))+sin(p.y*1.45-uT*1.1+2.1*sin(p.x*.13))+.8*sin((p.x*.7-p.y)*1.1+uT*1.3);
float g=smoothstep(1.7,2.6,n)*(1.-smoothstep(180.,520.,d));diffuseColor.rgb=mix(diffuseColor.rgb*(.94+.03*n),vec3(1.),g*.34);
diffuseColor.rgb*=mix(.8,1.,smoothstep(0.,14.,min(p.y-78.,192.-p.y)));`)};
mesh(new THREE.PlaneGeometry(7000,RIV[1]-RIV[0]).rotateX(-Math.PI/2),wt,0,-3.4,135,{cast:false});

// ---------- blocks (pavements)
const walk=(x0,x1,z0,z1,c)=>{bx((x0+x1)/2,0,(z0+z1)/2,x1-x0,.2,z1-z0);if(c)fq((x0+x1)/2,(z0+z1)/2,x1-x0-7,z1-z0-7,c,.24)};
const rowZ=[-360,-240,-120,0,270,390],park=(cx,cz)=>[[-112,112,-52,52],[128,352,-52,52]].some(b=>cz===0&&cx>b[0]&&cx<b[1]);
walk(-112,112,-52,52);walk(128,352,-52,52);
for(const cz of rowZ)for(let cx=-540;cx<=540;cx+=120)if(!park(cx,cz))walk(cx-52,cx+52,cz-52,cz+52,(cz>200&&cx<-240)||(cx===-180&&cz===0)?GRASS:0);
const seg=[-648,...AVE.flatMap(a=>[a-8,a+8]),648];for(let i=0;i<seg.length;i+=2){walk(seg[i],seg[i+1],68,78);walk(seg[i],seg[i+1],192,202);
 for(let x=seg[i]+8;x<seg[i+1]-5;x+=15){tree(x,71,.8);if(R()<.75)tree(x+6,196,.75);lamps.push([x+5,0,69.5,-Math.PI/2])}
 walks.push([seg[i]+3,75,seg[i+1]-3,75],[seg[i]+3,199,seg[i+1]-3,199]);
 for(let x=seg[i];x<seg[i+1];x+=3){bx(x,.2,77.6,.1,1.1,.1);bx(x,.2,192.4,.1,1.1,.1)}for(const z of[77.6,192.4])bx((seg[i]+seg[i+1])/2,1.25,z,seg[i+1]-seg[i],.1,.14)}
// lane paint
const near=(v,a,d)=>a.some(q=>Math.abs(q-v)<d),W=0xffffff;
for(const z of STR){for(let i=0;i<seg.length;i+=2)fq((seg[i]+seg[i+1])/2,z,seg[i+1]-seg[i]-8,.3,W,.05);for(let x=-640;x<645;x+=8)if(!near(x,AVE,13))for(const s of[-3.9,3.9])fq(x,z+s,3,.16,W,.05)}
for(const x of AVE){for(let z=-424;z<455;z+=8)if(!near(z,STR,13)){for(const s of[-3.9,3.9])fq(x+s,z,.16,3,W,.05);fq(x,z,.3,8,W,.05)}}
for(const x of[-600,-480,-240,0,240,480,600])for(let z=-420;z<455;z+=8)if(!(z>50&&z<220)&&!(Math.abs(z)<60&&(x===0||x===240))&&!near(z,STR,11))fq(x,z,.2,4,W,.05);
for(const x of AVE)for(const z of STR)for(let k=-6;k<=6;k+=1.5)for(const s of[-10.4,10.4]){fq(x+k,z+s,.8,3,W,.06);fq(x+s,z+k,3,.8,W,.06)}
export const signals=[];for(const x of AVE)for(const z of STR)for(const[a,b,r]of[[9.5,9.5,0],[-9.5,-9.5,Math.PI],[-9.5,9.5,-Math.PI/2],[9.5,-9.5,Math.PI/2]])signals.push([x+a,.1,z+b,r]);
// street trees, lamps and walkers around the built blocks
for(const cz of rowZ)for(let cx=-540;cx<=540;cx+=120){const f=Math.abs(cx)<420?.62:.25;if(park(cx,cz)||(cz>200&&cx<-240))continue;
 for(let k=-42;k<=42;k+=14){if(R()<f)tree(cx+k,cz+49.3,.72);if(R()<f*.7)tree(cx+k,cz-49.3,.72);if(R()<f*.5)tree(cx+49.3,cz+k,.72)}
 for(const k of[-30,0,30])lamps.push([cx+k,.1,cz+51,-Math.PI/2],[cx+k,.1,cz-51,Math.PI/2]);
 if(Math.abs(cx)<400)walks.push([cx-48,cz+46.5,cx+48,cz+46.5],[cx+46.5,cz-48,cx+46.5,cz+48])}
for(const x of[-90,-60,-30,30,60,90,150,190,230,270,310])lamps.push([x,.1,51,-Math.PI/2]);

// ---------- bridges
for(const x of AVE){bx(x,-1.4,135,17.5,1.45,116);fq(x,135,16,116,ROAD,.07);for(let z=80;z<192;z+=8){fq(x,z,.3,8,W,.1);for(const s of[-3.9,3.9])fq(x+s,z,.16,3,W,.1)}
 for(const s of[-8.5,8.5]){bx(x+s,1,135,.18,.12,114);for(let z=79;z<192;z+=4)bx(x+s,0,z,.14,1.05,.14)}for(const z of[105,165])bx(x,-6,z,14,4.7,3.4)}
for(const x of[120,-360])for(const s of[-9.4,9.4]){bx(x+s,-6,135,1.7,54,2.6);for(let k=1;k<9;k++)for(const q of[-1,1])ln(x+s,46-k*1.6,135,x+s*.93,.6,135+q*k*6.6)}
for(const x of[120,-360]){bx(x,30,135,18,1.6,2);bx(x,43,135,18,1.6,2)}
for(const x of[-120,360])for(const s of[-9,9]){const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x+s,-1,80),new THREE.Vector3(x+s,44,135),new THREE.Vector3(x+s,-1,190));mesh(new THREE.TubeGeometry(c,40,.75,8),lam(0xffffff));for(let i=1;i<14;i++){const p=c.getPoint(i/14);ln(p.x,p.y,p.z,p.x,.6,p.z)}}

// ---------- building types
const plant=(x,y,z,w,d,n=4)=>{bx(x,y,z,w*.42,3.4,d*.42,5);for(let i=0;i<n;i++)bx(x+R(-.38,.38)*w,y,z+R(-.38,.38)*d,R(1.6,3.6),R(1,2.1),R(1.6,3.2),5);
 for(const s of[-1,1]){bx(x,y,z+s*(d/2-.2),w,1,.35);bx(x+s*(w/2-.2),y,z,.35,1,d)}};
const tower=(x,z,w,d,h,k)=>{
 if(k==='setback'){bx(x,.2,z,w,h*.16,d,2);bx(x,h*.16,z,w*.84,h*.5,d*.84,1);bx(x,h*.66,z,w*.64,h*.26,d*.64,1);bx(x,h*.92,z,w*.4,h*.08,d*.4,3);cy(x,h,z,.7,h*.16);plant(x,h*.16,z,w,d,0)}
 else if(k==='pair'){bx(x-w*.17,.2,z,w*.62,h,d*.8,3);bx(x+w*.25,.2,z+d*.08,w*.48,h*.8,d*.86,1);plant(x-w*.17,h,z,w*.62,d*.8);plant(x+w*.25,h*.8,z,w*.48,d*.86,2)}
 else if(k==='round'){const r=Math.min(w,d);cy(x,.2,z,r*1.06,6,3);cy(x,6,z,r*.9,h-6,3);for(let y=6;y<h;y+=11.7)cy(x,y,z,r*.95,.7);cy(x,h,z,r*.94,1.4);cy(x,h+1,z,r*.5,4,5)}
 else if(k==='fins'){bx(x,.2,z,w*1.04,7,d*1.04,3);bx(x,7,z,w*.9,h-7,d*.9,3);for(let i=0;i<=8;i++){const u=(i/8-.5)*w*.9,v=(i/8-.5)*d*.9;for(const s of[-1,1]){bx(x+u,7,z+s*d*.465,.5,h-5,1);bx(x+s*w*.465,7,z+v,1,h-5,.5)}}plant(x,h,z,w*.86,d*.86)}
 else if(k==='balcony'){bx(x,.2,z,w*.9,h,d*.86,1);for(let y=3.8;y<h-1;y+=3.6){bx(x,y,z,w,.25,d*.72);for(const s of[-1,1])bx(x,y+.25,z+s*d*.355,w,.95,.12)}plant(x,h,z,w*.9,d*.86,3)}
 else if(k==='slab'){bx(x,.2,z,w,h,d,2);for(let y=3.8;y<h;y+=3.6)bx(x,y,z,w+.7,.28,d+.7);bx(x-w*.5,.2,z,2.2,h+5,d*.5);plant(x,h,z,w,d)}
 else{bx(x,.2,z,w,h,d,1);bx(x,.2,z,w+.6,4.4,d+.6,3);plant(x,h,z,w,d,3)}};
const lots=(cx,cz,lo,hi,kinds)=>{const n=R()<.35?[[0,0,62,58]]:R()<.5?[[-23,0,40,74],[24,-20,38,36],[24,22,38,34]]:[[-23,-22,38,38],[24,-22,38,38],[-23,23,38,36],[24,23,38,36]];
 for(const[a,b,w,d]of n)tower(cx+a,cz+b,w*R(.8,.98),d*R(.8,.98),R(lo,hi)*(n.length===1?1.15:R(.7,1.05)),pick(kinds))};
// downtown
const DT=['setback','pair','round','fins','balcony','slab','fins','pair'];
for(const cz of[-360,-240,-120])for(let cx=-180;cx<=300;cx+=120){if(cx===-180&&cz===-120)continue;const k=Math.max(0,1-Math.hypot(cx-110,cz+290)/330);if((cx===180&&cz===-240)||(cx===60&&cz===-240)||(cz===-120&&(cx===60||cx===180))||(cx===300&&cz===-240))continue;
 lots(cx,cz,cz===-120?16+k*30:26+k*48,cz===-120?34+k*46:58+k*110,DT)}
// twisting landmark tower and its spired neighbour
bx(180,.2,-240,74,8,74,3);for(let i=0;i<52;i++){const s=34-i*.2;bx(180,8+i*3.9,-240,s,3.3,s,3,i*.03);bx(180,11.3+i*3.9,-240,s+1.4,.6,s+1.4,0,i*.03)}cy(180,210.8,-240,10,5,3);cy(180,215,-240,.8,22);
bx(60,.2,-240,84,14,70,2);plant(60,14.2,-240,84,70,5);bx(44,14,-240,30,118,34,3);bx(76,14,-240,30,92,34,3);bx(60,70,-240,8,5,14,3);plant(44,132,-240,30,34);plant(76,106,-240,30,34);label('KC',18,9,44,124,-222.8);
label('KC Bank',26,3.6,60,10.6,-204.7);label('KC Hotel',26,3.4,180,5.6,-202.7);
// hotel pool deck, cash machines, food hall, mall, offices
bx(180,8.2,-209,27,.5,9);fq(180,-209,24,6.4,0x7ba6f4,8.75);for(let i=0;i<7;i++){bx(168+i*4,8.2,-203.9,.9,.5,1)}for(const x of[30,36,42]){bx(x,.2,-199,2.4,3,1.8);bx(x,1.2,-198.1,1.6,1.4,.12,3)}
{let x=60,z=-125;bx(x,.2,z,86,9,50,3);bx(x,9.2,z,87,.7,51);bx(x,5.4,z+27,80,.5,5);for(let i=0;i<6;i++){bx(x-36+i*14,9.9,z-6,5,2.2,5,5);cy(x-36+i*14+4,9.9,z+4,1.2,3)}for(let i=0;i<9;i++)for(const q of[0,7]){cy(x-34+i*8.4,.2,z+34+q,2.2,1);cy(x-34+i*8.4,1,z+34+q,.2,1.9);cy(x-34+i*8.4,2.9,z+34+q,3.6,.2)}label('Food hall',24,3.2,x,7.6,z+25.4);
 x=180;z=-122;bx(x,.2,z,88,13,70,2);bx(x,.2,z+36,28,9.4,4,3);bx(x,9.6,z+36,30,.6,7);bx(x,13.2,z,60,3,14,3);plant(x,13.2,z,88,70,7);label('KC Mall',22,3,x,11.7,z+35.4);tower(300,-240,70,60,78,'slab');label('KC Offices',30,4,300,75,-209.4)}
// swimming pool beside the arena
bx(338,.2,2,22,.5,42);fq(338,2,16,36,0x7ba6f4,.75);for(let i=1;i<5;i++)fq(338-8+i*3.2,2,.18,36,W,.8);bx(338,.2,-28,18,5,9,2);bx(338,5.2,-28,19,.5,10);
// riverside radio mast
for(let y=0;y<25;y+=2.5){for(const[a,b]of[[-.6,-.6],[.6,-.6],[0,.7]])bx(-165+a,.2+y,73+b,.16,2.5,.16);ln(-165.6,y,72.4,-164.4,y+2.5,72.4,-164.4,y,72.4,-165,y+2.5,73.7)}ln(-165,24,73,-176,.2,71,-165,24,73,-154,.2,71,-165,24,73,-165,.2,77);
// construction site with a tower crane
{const x=-180,z=-120;for(let f=0;f<8;f++){bx(x-6,f*4+4,z,48-(f>6?16:0),.4,40);for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)bx(x-6+i*11,f*4+.2,z+j*17,.8,4,.8)}for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)bx(x-6+i*11,32,z+j*17,.5,2.4,.5);
 bx(x-6,0,z,9,38,9,5);for(let y=0;y<62;y+=3){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])bx(x+32+a,y,z-14+b,.22,3,.22);ln(x+31,y,z-13,x+33,y+3,z-13,x+33,y,z-13,x+31,y+3,z-13,x+33,y,z-15,x+33,y+3,z-13)}
 const g=new THREE.Group();g.position.set(x+32,62,z-14);const m=lam(0xffffff),bb=(w,h,d,a,b,c,mm=m)=>mesh(new THREE.BoxGeometry(w,h,d),mm,a,b,c,{p:g});bb(2.2,2.6,2.2,0,1,0,lam(BL));bb(.4,9,.4,0,6,0);for(const s of[-.8,.8]){bb(46,.22,.22,21,2.6,s);bb(16,.22,.22,-9,2.6,s)}bb(46,.22,.22,21,4,0);bb(4,3,2.4,-15,1.6,0,lam(0xbcd2fb));bb(.06,26,.06,30,-10,0);bb(3,1,1.4,30,-23,0,lam(BL));for(let i=0;i<22;i++)bb(.12,1.7,.12,i*2,3.3,0);scene.add(g);spin.push([g,'crane']);
 for(let i=0;i<26;i++){bx(x-49+i*3.9,.2,z+48,3.7,2.2,.15,5);bx(x-49+i*3.9,.2,z-48,3.7,2.2,.15,5)}for(let i=0;i<6;i++)bx(x-38+R(12),.2,z+32+R(8),6,R(.6,2),2.4)}
// park
{const x=-180;const pond=new THREE.Shape();pond.absellipse(0,0,24,14,0,6.3);mesh(new THREE.ShapeGeometry(pond,40).rotateX(-Math.PI/2),lam(0x8db3f6),x+8,.32,8,{cast:false});
 const ringG=new THREE.RingGeometry(1,1.12,60).rotateX(-Math.PI/2);const rg=mesh(ringG,lam(WALK),x+8,.3,8,{cast:false});rg.scale.set(27,1,17);
 fq(x,0,3.4,96,WALK,.27,.5);fq(x-6,-14,96,3.4,WALK,.27,.12);fq(x-34,14,3,64,WALK,.27,-.2);
 cy(x-28,.2,-22,13,.6);for(let i=0;i<8;i++)cy(x-28+5*Math.cos(i*.785),.8,-22+5*Math.sin(i*.785),.5,4);mesh(new THREE.ConeGeometry(7,3,24),lam(0xffffff),x-28,6.3,-22);
 for(let i=0;i<170;i++){const a=R(-47,47),b=R(-47,47);if(Math.hypot((a-8)/30,(b-8)/20)>1&&Math.hypot(a+28,b+22)>10&&clear(x+a,b))tree(x+a,b,R(.8,1.35))}walks.push([x-46,-20,x+42,-9],[x-24,-42,x+22,42]);
 bx(x+38,.2,34,.5,4.2,.5);bx(x+38,3.4,34,1.8,1.8,1.2,0);cy(x+38,5.2,34,1.1,.5)}
// stadium
{const X=240,N=120,strip=(p,mat,n=N)=>{const v=[],id=[];for(let j=0;j<p.length;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,e=.62;const c=Math.cos(a),s=Math.sin(a);v.push(p[j][0]*Math.sign(c)*Math.abs(c)**e,p[j][2],p[j][1]*Math.sign(s)*Math.abs(s)**e)}for(let j=0;j<p.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();return mesh(g,mat,X,.2,0)};const ds={side:2};
 const seats=[];for(let i=0;i<=15;i++){const t=i/15,w=42+t*30,d=25+t*18;seats.push([w,d,1+t*17],[w,d,1+(t+.066)*17])}strip(seats,lam(0x9dbdf8,ds));
 strip([[76,46,0],[78,47.5,10],[79,48,24]],lam(0xf4f8ff,ds));strip([[80,49,24],[79,48,26],[55,32,30],[54,31.5,29.2]],lam(0xffffff,ds));strip([[79.4,48.4,13],[79.4,48.4,15]],lam(BL,ds));strip([[77.6,47.2,2],[78,47.4,6]],lam(0x5e8fee,ds));
 for(let i=0;i<60;i++){const a=i/60*Math.PI*2,c=Math.cos(a),s=Math.sin(a),px=X+80*Math.sign(c)*Math.abs(c)**.62,pz=49*Math.sign(s)*Math.abs(s)**.62;bx(px,.2,pz,.7,25,.7);ln(px,26.3,pz,X+(px-X)*.69,30.3,pz*.66)}
 fq(X,0,76,44,0x7fa8f4,.3);for(let i=0;i<7;i++)fq(X-33+i*11,0,5.5,44,0x8fb4f7,.32);for(const[x,z,w,d]of[[0,-20,68,.35],[0,20,68,.35],[-34,0,.35,40],[34,0,.35,40],[0,0,.35,40],[-24,-9,.3,0],[-27,-9,14,.3],[-27,9,14,.3],[-20,0,.3,18],[27,-9,14,.3],[27,9,14,.3],[20,0,.3,18]])if(d)fq(X+x,z,w,d,W,.35);
 const ci=mesh(new THREE.RingGeometry(7,7.35,48).rotateX(-Math.PI/2),lam(0xffffff),X,.62,0,{cast:false});for(const[a,b]of[[-98,-40],[98,-40],[-98,40],[98,40]]){bx(X+a,.2,b,.8,34,.8);bx(X+a*.99,32,b,7,4,.7);for(let i=0;i<8;i++)tree(X+a+R(-9,9),b+R(-9,9),.8)}label('KC Arena',26,5,X,19.5,48.6)}
// homes west and east
const homes=(cx,cz)=>{for(const[a,b,w,d]of[[0,-36,88,15],[0,36,88,15],[-37,0,15,42],[37,0,15,42]]){const h=R(13,24);bx(cx+a,.2,cz+b,w,h,d,4);bx(cx+a,h,cz+b,w+.8,.7,d+.8);for(let i=0;i<3;i++)bx(cx+a+R(-.4,.4)*w,h,cz+b,2.4,2,2.4,5)}for(let i=0;i<9;i++)tree(cx+R(-24,24),cz+R(-20,20))};
for(const[a,b]of[[-420,0],[-300,0],[-300,-360],[-60,390],[180,390],[420,390],[540,390],[540,270]])homes(a,b);
for(const[a,b]of[[-540,0],[420,-360],[540,-360],[-180,390],[60,390],[300,390],[420,270]])lots(a,b,12,30,['balcony','slab','plain','balcony']);

// ---------- industry (north-west)
const gab=[],saw=[],dome=[],cone=[];
{let[x,z]=[-420,-120];bx(x,.2,z+8,86,11,66,5);for(let i=0;i<8;i++)saw.push([x-37.6+i*10.75,11.2,z+8,0,10.75,5,66]);bx(x,.2,z-36,60,9,16,2);label('Textile mill',30,5,x,8,z+41.2);for(let i=0;i<5;i++)bx(x-32+i*16,.2,z+41.3,6,5,.3,5);
 [x,z]=[-540,-120];bx(x,.2,z,80,13,54,5);bx(x+20,.2,z+34,36,9,14,2);bx(x,13,z,70,2,6,3);bx(x,13,z+14,70,2,6,3);bx(x,13,z-14,70,2,6,3);label('Print works',26,5,x-18,9,z+27.2);
 [x,z]=[-420,-240];for(let i=0;i<4;i++){cy(x-34+i*13,.2,z-30,12,34);cy(x-34+i*13,34,z-30,9,3)}bx(x-14,37,z-30,56,3,4,5);bx(x+26,.2,z-26,20,46,20,5);cy(x+6,.2,z+10,7,.1);const k=mesh(new THREE.CylinderGeometry(3,3,62,24).rotateZ(Math.PI/2-.05),lam(0xffffff),x-4,9,z+8);for(let i=0;i<4;i++){bx(x-28+i*16,.2,z+8,4,6,8);mesh(new THREE.TorusGeometry(3.4,.5,8,24).rotateY(Math.PI/2),lam(BL),x-28+i*16,9+(i-1.5)*.8,z+8)}
 bx(x+34,.2,z+10,14,24,18,5);for(const[a,b,h]of[[40,-40,74],[30,-42,62]]){mesh(new THREE.CylinderGeometry(1.7,2.9,h,20),lam(0xffffff),x+a,h/2,z+b);for(const t of[.86,.94])mesh(new THREE.CylinderGeometry(1.95,2.02,2.4,20),lam(BL),x+a,h*t,z+b)}cone.push([x-30,.2,z+34,0,22,11,22],[x-8,.2,z+36,0,17,8,17]);bx(x+14,.2,z+36,24,8,12,5);label('Cement and steel',26,4.4,x+26,40,z-15.8);
 [x,z]=[-540,-240];for(let i=0;i<3;i++)for(let j=0;j<2;j++){cy(x-34+i*22,.2,z-28+j*21,17,11);cy(x-34+i*22,11,z-28+j*21,17.4,.5);bx(x-34+i*22+8.8,.2,z-28+j*21,1,11,2)}for(let i=0;i<3;i++){dome.push([x+36,9,z-34+i*18,0,7]);for(const a of[-4,4])for(const b of[-4,4])bx(x+36+a,.2,z-34+i*18+b,.5,9,.5)}
 for(let i=0;i<5;i++){cy(x-36+i*13,.2,z+26,3+i%2*1.6,24+i%3*9);for(let y=6;y<24;y+=6)cy(x-36+i*13,y,z+26,5.6,.3)}for(let y=5;y<13;y+=2)bx(x-6,y,z+17,78,.7,.7,0);for(let i=0;i<8;i++)bx(x-42+i*10.5,.2,z+17,.5,12,.8);
 [x,z]=[-420,-360];bx(x,.2,z,88,14,34,5);gab.push([x,14.2,z,Math.PI/2,36,5,90]);bx(x-20,.2,z+32,40,8,16,2);bx(x+26,.2,z+32,26,11,16,5);[x,z]=[-540,-360];bx(x,.2,z-10,84,12,56,5);gab.push([x,12.2,z-24,Math.PI/2,29,5,86],[x,12.2,z+4,Math.PI/2,29,5,86])}
label('Machine works',22,3,-394,8,-319.8);lots(-300,-240,14,34,['slab','plain']);lots(-300,-120,14,30,['balcony','slab','plain']);

// ---------- energy park (east)
export const panels=[];{for(let j=0;j<9;j++)for(let i=0;i<10;i++)panels.push([420-41+i*9.1,.2,-42+j*8.4+(j>4?4:0)]);
 let x=540,z=-22;for(let i=0;i<3;i++){bx(x-28+i*26,.2,z,9,6,6,5);for(const s of[-2.5,0,2.5])cy(x-28+i*26+s,6,z,.8,3);for(let k=0;k<5;k++)bx(x-28+i*26-4+k*2,1,z+3.4,.3,4.4,1)}for(let i=0;i<4;i++)for(const s of[-14,14]){bx(x-42+i*26,.2,z+s,.6,14,.6);bx(x-42+i*26,13,z+s,9,.4,.4)}for(const s of[-14,14])for(const q of[-3,0,3])ln(x-46,13,z+s+q*.2,x+40,13,z+s+q*.2);bx(x+34,.2,z+18,16,5,9,2);
 z=30;for(const q of[-10,10])for(const b of[-6,6])cy(x-14+q,.2,z+b,.8,5.4);bx(x-14,5.4,z,32,1.2,20);bx(x-14,5.6,z,32.4,.6,20.4,3);for(const q of[-8,0,8]){bx(x-14+q,.2,z,3.4,.3,12);for(const b of[-3,3])bx(x-14+q,.5,z+b,1,2,.8,0)}bx(x+20,.2,z,18,4.6,14,3);bx(x+20,4.8,z,20,.6,16);bx(x-40,.2,z+12,.7,9,.7);bx(x-40,6,z+12,4,5,.6);for(let i=0;i<3;i++)dome.push([x+38,2,z-8+i*7,0,2]);label('Fuel',10,2.6,x-14,6.9,z+10.4)}
export const turb=[[700,150,-420],[790,150,-520],[900,150,-430],[1010,150,-540],[-760,150,-480],[-880,150,-560],[-990,150,-430]].map(([x,,z])=>{mesh(new THREE.CylinderGeometry(1.1,2.3,78,18),lam(0xffffff),x,39,z);mesh(new THREE.BoxGeometry(3,3.4,8),lam(0xffffff),x,79,z);const r=mesh(GEO.blade,vmat,x,79,z+4.6);r.scale.setScalar(1.2);return r});

// ---------- airport and logistics
export const jets=[];{G(664,960,-420,60,.02,0xe9f0fe);G(880,925,-900,560,.05,0xb4c7ec);G(836,852,-420,60,.05,0xc4d4f3);for(const z of[-300,-60])G(852,882,z-8,z+8,.05,0xc4d4f3);
 for(let z=-880;z<550;z+=24)fq(902.5,z,.9,12,W,.12);for(const z of[-560,500])for(let i=0;i<8;i++)fq(886+i*4.7,z,2,22,W,.12);for(let z=-880;z<550;z+=16)for(const s of[-23.5,23.5])bx(902.5+s,0,z,.5,.6,.5);
 const X=704;bx(X,.1,-150,40,13,190,3);const cur=new THREE.CylinderGeometry(27,27,196,40,1,true,-.92,1.84).rotateX(-Math.PI/2);const m=mesh(cur,lam(0xffffff,{side:2}),X,-4.6,-150);m.scale.set(1,.98,1);for(let i=0;i<14;i++)bx(X-22,.1,-240+i*13.8,.8,14,.8);
 for(const z of[-225,-175,-125,-75]){bx(X+36,4,z+12,34,3.4,3.2,3);cy(X+54,.1,z+12,5,7.6,3);jets.push([X+72,0,z,Math.PI])}jets.push([844,0,-10,Math.PI/2]);
 cy(X-4,.1,-32,8,38);cy(X-4,38,-32,15,2.2);cy(X-4,40,-32,13,5,3);cy(X-4,45,-32,15.6,1.3);cy(X-4,46,-32,.5,9);label('KC Airport',42,7,X-20.6,15,-150).rotation.y=-Math.PI/2;for(let i=0;i<4;i++)parked.push(['bus',668,-200+i*22,Math.PI/2]);
 for(const z of[-340,-385]){bx(X+30,.1,z,60,15,34,5);const h=mesh(new THREE.CylinderGeometry(17.5,17.5,60,32,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(0).rotateY(Math.PI/2),lam(0xffffff),X+30,14,z);h.scale.y=.45}
 for(const cx of[420,540]){const z=-120;bx(cx,.2,z-6,90,14,62,5);bx(cx,.2,z-6,90.6,2,62.6);for(let i=0;i<8;i++){bx(cx-37+i*10.6,1.2,z+25.4,4.6,5,.5,5);if(R()<.7)parked.push(['truck',cx-37+i*10.6,z+34,Math.PI/2])}for(let i=0;i<10;i++)bx(cx-38+i*8.4,14.2,z-6+R(-20,20),3,1.4,3,5);label(cx<500?'Cold store':'Logistics',30,6,cx,10,z+25.7)}}

// car charging bays and a small sports field
for(const q of[34,40]){fq(585,q,9,4.6,ROAD,.25);bx(590.6,.2,q,.8,2,.8,3);parked.push(['car',585,q,0,0xc5d8fb])}
fq(-300,356,52,28,0x9dbdf8,.33);for(const s of[-1,1]){fq(-300,356+s*13,48,.35,W,.36);fq(-300+s*24,356,.35,26,W,.36)}fq(-300,356,.35,26,W,.36);
// fleet depot and food works
{let x=540,z=-262;bx(x,.2,z,90,11,36,5);bx(x,11.2,z,91,.8,37);for(let i=0;i<7;i++)bx(x-36+i*12,.2,z+18.1,8,5.4,.4,5);label('Fleet depot',26,3.6,x,8.6,z+18.4);for(let i=0;i<6;i++){parked.push(['truck',505+i*14,-222,Math.PI/2]);fq(505+i*14-7,-222,.2,12,ROAD,.25)}bx(567,.2,-205,16,.25,5,0);for(let i=0;i<5;i++)parked.push(['suv',498+i*7,-197,Math.PI/2]);
 x=420;z=-246;bx(x,.2,z,84,14,60,5);bx(x,14.2,z,85,.8,61);bx(x-26,.2,z+31,22,6,3,3);for(let i=0;i<3;i++)cy(x+36,.2,z-20+i*9,6,19);plant(x,15,z,84,60,8);label('Food works',26,4,x+4,10.4,z+30.4);for(const a of[-20,-8])parked.push(['truck',x+a,-205,Math.PI/2])}
// ---------- waterfront (south bank)
export const crates=[];{for(const cx of[60,180]){for(let a=0;a<7;a++)for(let b=0;b<4;b++){const n=Math.floor(R(1,5));for(let k=0;k<n;k++)crates.push([cx-39+a*13,.2+k*2.6,234+b*7+(b>1?4:0),0,12,2.55,2.45,pick([0xffffff,0xffffff,0xc5d8fb,0x8fb3f5,0x2f66db])])}bx(cx,.2,302,84,12,26,5);gab.push([cx,12.2,302,Math.PI/2,27,4,86]);
  for(const g of[-26,24]){const x=cx+g;for(const s of[-6,6])for(const q of[193.6,201.4]){bx(x+s,.2,q,.9,24,.9)}for(const s of[-6,6]){bx(x+s,12,197.5,.7,.7,8);bx(x+s,23.5,197.5,.9,.9,8.6)}bx(x,24,193.6,13,1,1);bx(x,24,201.4,13,1,1);for(const s of[-1.6,1.6])bx(x+s,25,184,.7,1.2,52);bx(x,22,190,3,2.6,3,3);bx(x,25,200,6,4,5,5);bx(x-3,25,197,.6,13,.6);bx(x+3,25,197,.6,13,.6);ln(x-3,38,197,x-1.6,26,162,x+3,38,197,x+1.6,26,162,x-3,38,197,x-1.6,26,208,x+3,38,197,x+1.6,26,208)}}label('Fish market',30,5,60,9,315.4);label('KC Harbour',30,5,180,9,315.4);
 const x=300;for(const[a,b]of[[-26,-26],[2,-26],[30,-26],[-26,4],[2,4]]){cy(x+a,.2,270+b,24,3.6);mesh(new THREE.CylinderGeometry(11.2,11.2,.2,40),lam(0x7ba6f4),x+a,3.95,270+b,{cast:false});bx(x+a,4.2,270+b,24,.4,1.4);cy(x+a,3.8,270+b,2,1.6)}bx(x+32,.2,274,20,10,22,2);for(let i=0;i<3;i++){bx(x-24+i*26,.2,305,22,2.4,16);fq(x-24+i*26,305,20,14,0x7ba6f4,2.75)}
 // riverside festival ground with a big wheel
 const w=new THREE.Group();w.position.set(-60,30,262);const m=lam(0xffffff),b2=lam(BL);for(const s of[-1.6,1.6])mesh(new THREE.TorusGeometry(26,.35,8,72),m,0,0,s,{p:w});mesh(new THREE.TorusGeometry(13,.2,6,48),m,0,0,0,{p:w});for(let i=0;i<20;i++){const a=i*Math.PI/10,q=mesh(new THREE.BoxGeometry(26,.18,.18),m,13*Math.cos(a),13*Math.sin(a),0,{p:w});q.rotation.z=a;const c=mesh(new THREE.CapsuleGeometry(1.2,1.3,4,10),i%2?b2:m,26*Math.cos(a),26*Math.sin(a),0,{p:w});c.userData.pod=1}const hub=mesh(new THREE.CylinderGeometry(1.6,1.6,7,20).rotateX(Math.PI/2),b2,0,0,0,{p:w});scene.add(w);spin.push([w,'wheel']);
 for(const s of[-1,1])for(const q of[-4.5,4.5]){const p=mesh(new THREE.CylinderGeometry(.5,.8,33,10),m,-60+s*7,15,262+q);p.rotation.z=s*.44}
 for(const[a,b,r]of[[-88,240,8],[-88,262,6],[-32,242,7],[-30,290,9],[-88,292,8]]){cy(a,.2,b,r*1.7,3.4);cone.push([a,3.6,b,0,r*2,r*.9,r*2])}for(let i=0;i<36;i++){const a=R(-108,-12),b=R(226,316);if(Math.hypot(a+60,b-262)>20&&clear(a,b))tree(a,b,.8)}walks.push([-106,250,-14,276],[-106,300,-14,300]);
 homes(-180,270)}

// ---------- farms (south-west)
export const crops=[];{const X=-420;for(const[cx,cz,c]of[[-540,270,1],[-540,390,2],[-420,390,3],[-300,390,2]]){for(let i=0;i<20;i++)fq(cx,cz-44+i*4.6,92,2.4,[0xb9cff9,0xc9dafb,0xa9c4f7][c-1],.28);if(c!==2)for(let i=0;i<20;i++)for(let k=0;k<30;k++)crops.push([cx-45+k*3.1,.2,cz-44+i*4.6,R(3),R(.7,1.1)])}
 for(let i=0;i<5;i++){const x=X-38+i*19;bx(x,.2,270-10,15,4,70,3);gab.push([x,4.2,260,0,15.4,3.6,70.6,0x9dbdf8])}bx(X,.2,310,84,5,10,2);
 bx(-318,.2,262,24,9,46,5);gab.push([-318,9.2,262,0,26,8,48]);for(const z of[250,264,278]){cy(-296,.2,z,9,20);dome.push([-296,20,z,0,4.5])}bx(-280,.2,300,16,7,12,4);gab.push([-280,7.2,300,0,18,5,13]);for(let i=0;i<24;i++){bx(-342+i*2.6,.2,316,.18,1.3,.18)}bx(-312,1.1,316,62,.12,.1);bx(-312,.7,316,62,.12,.1);bx(-262,.2,255,24,.5,48);fq(-262,255,20,44,0x7ba6f4,.75);label('Grain mill',12,2.4,-280,4.6,306.2);label('Farm office',20,2.6,X,3,315.2);
 for(const[cx,cz]of[[-540,390],[-300,390]]){for(let i=0;i<4;i++){bx(cx-30+i*20,.2,cz,.25,3.4,.25);bx(cx-30+i*20,.2,cz+3,.9,.9,.4)}bx(cx,3.5,cz,66,.25,.25)}}

// ---------- far suburbs that fade into the haze
for(let x=-1900;x<=1900;x+=66)for(let z=-1500;z<=1500;z+=66){if((Math.abs(x)<690&&z>-470&&z<500)||(z>30&&z<240)||(x>640&&x<990&&z<600)||(z>500&&Math.abs(x)<900&&R()<.5))continue;const q=Math.hypot(x,z);if(q>1900||R()<.3)continue;const h=R()<.06?R(40,80):R(7,24)*(q<1000?1:.8);bx(x+R(-8,8),0,z+R(-8,8),R(20,44),h,R(18,40),h>12?1:4);if(R()<.4)bx(x+R(-20,20),0,z+R(-20,20),R(12,24),h*.6,R(12,24),1)}
for(let i=0;i<260;i++){const x=R(-1000,660),z=pick([R(-640,-450),R(475,640)]);tree(x,z,1.7,-.1)}

export const treeLo=[];export const finish=()=>{treeLo.push(...instC(GEO.tree,vmat,trees));instC(GEO.lamp,vmat,lamps);instC(GEO.sig,vmat,signals);inst(GEO.panel,vmat,panels);inst(GEO.jet,vmat,jets);inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),lam(0xffffff),crates);
 inst(GEO.gable,lam(0xffffff),gab.map(g=>g.length>7?g:[...g,0xffffff]));inst(GEO.saw,lam(0xe3ecfe),saw);inst(new THREE.SphereGeometry(1,28,20),lam(0xffffff),dome);inst(new THREE.ConeGeometry(.5,1,32).translate(0,.5,0),lam(0xe6eefe),cone);inst(new THREE.IcosahedronGeometry(1,0),lam(0x9fbdf6),crops);
 for(const k of['car','suv','bus','truck','amb']){const a=parked.filter(p=>p[0]===k).map(p=>[p[1],.24,p[2],p[3],1,1,1,p[4]??0xffffff]);if(a.length)inst(GEO[k],vmat,a)}};
