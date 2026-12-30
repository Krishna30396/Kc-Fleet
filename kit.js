// Drawing kit: materials, instancing and the model parts (trees, vehicles, aircraft...)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const scene=new THREE.Scene(),FOG=0xf0f5ff;
let sd=20231;export const R=(a=1,b)=>{sd=sd*16807%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+r*(b-a)};
export const pick=a=>a[Math.floor(R(a.length))];

// ---- facade shader: windows, floors, mullions, roof edge and hairline blue outline are computed per pixel
// styles: 0 plain, 1 punched windows, 2 ribbon glazing, 3 curtain wall, 4 balconies, 5 metal cladding, 6 open parking deck
export const facade=(round)=>{const m=new THREE.MeshLambertMaterial({color:0xffffff});
m.onBeforeCompile=s=>{
s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 aDim;attribute vec2 aSty;varying vec3 vP,vNo,vD,vW;varying vec2 vS;`)
.replace('#include <begin_vertex>',`#include <begin_vertex>
vP=position*aDim;vNo=normal;vD=aDim;vS=aSty;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP,vNo,vD,vW;varying vec2 vS;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bandf(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}`)
.replace('#include <color_fragment>',`#include <color_fragment>
{float st=floor(vS.x+.5);vec3 an=abs(vNo),wall=vec3(.985,.99,1.);vec3 col=wall;float edge=1e3;
if(an.y<.5){
 ${round?'float W=3.14159*vD.x,u=(atan(vP.z,vP.x)/6.28318+.5)*W;':'float W=an.x>.5?vD.z:vD.x,u=(an.x>.5?vP.z:vP.x)+W*.5;'}
 float v=vP.y,H=vD.y,fl=st>5.5?3.4:(st>2.5&&st<3.5?3.9:3.6),bay=st<1.5?3.1:st<2.5?7.2:st<3.5?1.7:4.2;
 float nf=max(1.,floor(H/fl+.3)),nb=max(1.,floor(W/bay+.3));vec2 g=vec2(u/W*nb,v/H*nf),c=floor(g),f=fract(g);
 vec2 fw=max(fwidth(vec2(u/W*nb,v/H*nf)),1e-4);${round?'fw.x=min(fw.x,.5);':''}
 float mask=0.,mean=0.;vec4 q=st<1.5?vec4(.2,.8,.24,.8):st<2.5?vec4(.015,.985,.3,.82):st<3.5?vec4(.035,.965,.1,.97):vec4(.1,.9,.12,.84);
 if(st>.5&&st<4.5){mask=bandf(f.x,q.x,q.y,fw.x*.6)*bandf(f.y,q.z,q.w,fw.y*.6);mean=(q.y-q.x)*(q.w-q.z);
  if(H<3.){mask=0.;mean=0.;}
  mask=mix(mask,mean,smoothstep(.35,1.1,max(fw.x,fw.y)));
  float r=h21(c+vS.y*17.),sky=clamp(vW.y/150.,0.,1.);
  vec3 lo=vec3(.13,.32,.74),hi=vec3(.60,.76,.98);vec3 gl=mix(lo,hi,clamp(.18+.42*r+.34*sky+.22*vS.y,0.,1.));
  if(st>2.5&&st<3.5)gl=mix(gl,mix(lo,hi,.35+.5*sky),.55);
  gl*=mix(1.,.8,smoothstep(q.w-.16,q.w,f.y)*(1.-smoothstep(.1,.4,fw.y)));
  col=mix(wall,gl,mask);
  if(st<1.5||st>3.5){float sill=bandf(f.y,q.z-.06,q.z,fw.y)*bandf(f.x,q.x-.05,q.y+.05,fw.x)*(1.-smoothstep(.05,.2,fw.y));col*=1.-.1*sill;}
 }else if(st>4.5&&st<5.5){float rb=abs(fract(u/.9)-.5)*2.;col*=1.-.09*smoothstep(.55,.95,rb)*(1.-smoothstep(.15,.6,fwidth(u/.9)));col*=vec3(.95,.97,1.);}
 else if(st>5.5){float gap=bandf(f.y,.34,.92,fw.y);col=mix(wall,vec3(.36,.47,.72),gap*.85);}
 edge=min(min(u,W-u),min(v,H-v));${round?'edge=min(v,H-v);':''}
 col*=mix(vec3(.84,.89,.98),vec3(1.),smoothstep(-2.,20.,vW.y));
}else if(vNo.y>0.){vec2 e=vec2(vD.x,vD.z)*.5-abs(vP.xz);edge=${round?'vD.x*.5-length(vP.xz)':'min(e.x,e.y)'};
 if(min(vD.x,vD.z)>7.&&vD.y>3.)col=mix(wall,vec3(.88,.92,.985),smoothstep(.75,.95,edge));}
float ew=fwidth(edge);col=mix(col,vec3(.16,.38,.86),.55*(1.-smoothstep(ew*.4,ew*1.5,edge))*(1.-smoothstep(.25,1.2,ew)));
diffuseColor.rgb*=col;}`)};
m.customProgramCacheKey=()=>'fac'+!!round;return m};

const unit={box:new THREE.BoxGeometry(1,1,1).translate(0,.5,0),cyl:new THREE.CylinderGeometry(.5,.5,1,40).translate(0,.5,0)};
const lists={};export const meshes={},mats={};
// bx/cy(x, base y, z, w, h, d, style, rotation, layer)
export const bx=(x,y,z,w,h,d,s=0,r=0,l='city')=>(lists[l+'|box']??=[]).push([x,y,z,w,h,d,s,r]);
export const cy=(x,y,z,w,h,s=0,l='city')=>(lists[l+'|cyl']??=[]).push([x,y,z,w,h,w,s,0]);
const O=new THREE.Object3D();
const chunks=(a,z=220)=>{const m=new Map();for(const b of a){const k=Math.max(b[3]||0,b[5]||0)>400?'big':Math.round(b[0]/z)+','+Math.round(b[2]/z);m.has(k)?m.get(k).push(b):m.set(k,[b])}return[...m.values()]};
export const flush=()=>{for(const k in lists){const[l,t]=k.split('|'),mat=facade(t==='cyl');(mats[l]??=[]).push(mat);for(const a of l==='city'?chunks(lists[k]):[lists[k]]){const n=a.length,u=unit[t],g=new THREE.BufferGeometry();g.setIndex(u.index);for(const q of['position','normal','uv'])g.setAttribute(q,u.attributes[q]);
 const dim=new Float32Array(n*3),sty=new Float32Array(n*2),m=new THREE.InstancedMesh(g,mat,n);
 a.forEach((b,i)=>{O.position.set(b[0],b[1],b[2]);O.rotation.set(0,b[7],0);O.scale.set(b[3],b[4],b[5]);O.updateMatrix();m.setMatrixAt(i,O.matrix);dim.set([b[3],b[4],b[5]],i*3);sty.set([b[6],R()],i*2)});
 g.setAttribute('aDim',new THREE.InstancedBufferAttribute(dim,3));g.setAttribute('aSty',new THREE.InstancedBufferAttribute(sty,2));
 m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);(meshes[l]??=[]).push(m)}}};

// ---- plain instanced parts
export const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
export const inst=(geo,mat,arr,o={})=>{const m=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((b,i)=>{O.position.set(b[0],b[1],b[2]);O.rotation.set(0,b[3]||0,0);O.scale.set(b[4]??1,b[5]??b[4]??1,b[6]??b[4]??1);O.updateMatrix();m.setMatrixAt(i,O.matrix);if(b[7]!==undefined)m.setColorAt(i,new THREE.Color(b[7]))});
 m.castShadow=o.cast!==false;m.receiveShadow=true;if(o.dyn)m.frustumCulled=false;else m.computeBoundingSphere();scene.add(m);return m};
export const instC=(geo,mat,arr,o)=>chunks(arr).map(a=>inst(geo,mat,a,o));
export const mesh=(g,m,x=0,y=0,z=0,o={})=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=o.cast!==false;q.receiveShadow=true;(o.p||scene).add(q);return q};
const quads=[];export const fq=(x,z,w,d,c=0xffffff,y=.26,r=0)=>quads.push([x,y,z,r,w,1,d,c]);
export const flushQuads=()=>inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),lam(0xffffff,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),quads,{cast:false});
const lines=[];export const ln=(...a)=>lines.push(...a);
export const flushLines=()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));scene.add(new THREE.LineSegments(b,new THREE.LineBasicMaterial({color:0x5f8ae6})))};

// ---- painted, merged geometry
const C=new THREE.Color();
export const pt=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);C.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
export const join=a=>mergeGeometries(a);export const vmat=lam(0xffffff,{vertexColors:true});
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(r,q,h,n=14)=>new THREE.CylinderGeometry(r,q,h,n);
const prof=(p,d,bv=.08)=>{const s=new THREE.Shape(p.map(q=>new THREE.Vector2(...q)));return new THREE.ExtrudeGeometry(s,{depth:d-2*bv,bevelSize:bv,bevelThickness:bv,bevelSegments:1,curveSegments:1}).translate(0,0,-d/2+bv)};
const W=0xffffff,GL=0x3a6ad0,TY=0x23396e,LT=0xbcd2fb,BL=0x1c56d6;
const whl=(xs,z,r=.36)=>xs.flatMap(x=>[-z,z].flatMap(s=>[pt(Cy(r,r,.24,9),TY,x,r,s,Math.PI/2),pt(Cy(r*.55,r*.55,.27,6),0xdfe8fb,x,r,s,Math.PI/2)]));
export const GEO={
car:join([pt(prof([[-2.2,.34],[-2.24,.72],[-2.05,.95],[-1.2,1],[1.05,.98],[2,.82],[2.2,.6],[2.18,.34]],1.8,.1),W),pt(prof([[-1.75,.96],[-1.15,1.42],[.35,1.44],[1.15,.96]],1.56,.08),GL),pt(prof([[-1.12,1.4],[-1.05,1.47],[.28,1.49],[.36,1.41]],1.5,.04),W),
 pt(B(.06,.12,1.4),LT,2.24,.66,0),pt(B(.06,.12,1.5),BL,-2.27,.74,0),...whl([-1.35,1.35],.86)]),
suv:join([pt(prof([[-2.25,.4],[-2.28,1.05],[1.1,1.1],[2.15,.95],[2.25,.4]],1.9,.1),W),pt(prof([[-2.15,1.08],[-1.95,1.66],[.4,1.68],[1.1,1.08]],1.7,.08),GL),pt(B(2.3,.07,1.6),W,-.75,1.76,0),pt(B(.06,.14,1.5),LT,2.3,.8,0),...whl([-1.4,1.4],.9,.42)]),
bus:join([pt(prof([[-5.8,.4],[-5.85,3],[-5.6,3.15],[5.6,3.15],[5.85,2.6],[5.9,.4]],2.5,.12),W),pt(B(10.9,1.05,2.56),GL,-.1,2.1,0),pt(B(.1,1.6,2.2),GL,5.9,1.9,0),...[-3.4,-1.1,1.2,3.5].map(x=>pt(B(.14,1.1,2.6),W,x,2.1,0)),pt(B(4,.3,1.7),LT,-1.5,3.28,0),pt(B(11,.2,2.58),BL,0,1.1,0),...whl([-3.8,3.7],1.12,.5)]),
truck:join([pt(B(7.6,2.7,2.5),W,-1.6,2.4,0),pt(B(7.7,.18,2.54),BL,-1.6,1.5,0),pt(prof([[2.5,.5],[2.5,2.9],[3.9,2.9],[4.5,1.9],[4.6,.5]],2.4,.1),W),pt(B(.7,.8,2.2),GL,4.1,2.2,0,0,0,-.5),pt(B(8.6,.3,1.2),TY,-.8,.8,0),...whl([-4.2,-3.1,3.4],1.1,.5)]),
amb:join([pt(B(3.9,2.05,2.1),W,-.95,1.55,0),pt(prof([[.9,.5],[.9,2.45],[1.6,2.4],[2.3,1.45],[3,1.3],[3.05,.5]],2,.1),W),pt(prof([[1.15,1.5],[1.15,2.2],[1.55,2.2],[2.1,1.5]],2.06,.03),GL),pt(B(.55,.05,1.7),GL,1.98,1.95,0,0,0,-.95),
 pt(B(4,.34,2.14),BL,-.95,1.2,0),pt(B(.36,1,2.15),BL,-.9,2,0),pt(B(1,.36,2.15),BL,-.9,2,0),pt(B(.05,1.4,.9),GL,-2.92,1.8,0),pt(B(.4,.2,1.5),LT,.7,2.68,0),...whl([-1.8,2],.95,.42)]),
heli:join([pt(new THREE.SphereGeometry(1.5,18,12).scale(1.75,1,1),W,0,1.9,0),pt(new THREE.SphereGeometry(1.36,16,10).scale(1.3,.85,1),GL,1.15,2.05,0),pt(Cy(.5,.18,6,10),W,-4.6,2.2,0,0,0,Math.PI/2),pt(B(.9,1.9,.14),BL,-7.4,2.9,0),pt(B(.6,.8,.6),LT,0,3.4,0),...[-1.1,1.1].flatMap(z=>[pt(Cy(.09,.09,4.4,6),TY,0,.15,z,0,0,Math.PI/2),pt(Cy(.06,.06,1.3,6),TY,-.8,.75,z*.85),pt(Cy(.06,.06,1.3,6),TY,.9,.75,z*.85)])]),
rotor:join([pt(B(11,.06,.32),TY),pt(B(.32,.06,11),TY)]),
jet:join([pt(new THREE.CapsuleGeometry(2,30,8,18),W,0,4,0,0,0,Math.PI/2),pt(B(24,.45,4.06),GL,0,4.5,0),pt(prof([[0,0],[7,0],[-3,17],[-6,17]],.4,.05),0xe6eeff,-1,3.4,0,Math.PI/2),pt(prof([[0,0],[7,0],[-3,17],[-6,17]],.4,.05),0xe6eeff,-1,3.4,0,-Math.PI/2),
 pt(prof([[0,0],[4.5,0],[-1.4,6.6],[-3.6,6.6]],.36,.05),BL,-15.5,5.4,0),pt(prof([[0,0],[3,0],[-1,6],[-2.4,6]],.25,.04),W,-15.5,5,0,Math.PI/2),pt(prof([[0,0],[3,0],[-1,6],[-2.4,6]],.25,.04),W,-15.5,5,0,-Math.PI/2),
 ...[-6,6].map(z=>pt(Cy(.95,.8,3.6,14),LT,1.6,2.4,z,0,0,Math.PI/2)),...[[12,0],[-2,2.4],[-2,-2.4]].map(p=>pt(Cy(.5,.5,.6,10),TY,p[0],.5,p[1],Math.PI/2)),...[[12,0],[-2,2.4],[-2,-2.4]].map(p=>pt(Cy(.12,.12,2,6),TY,p[0],1.4,p[1]))]),
boat:join([pt(prof([[-9,1.6],[-8.4,-.6],[7,-.6],[11,2]],4.6,.3),W),pt(B(18.4,.25,5),BL,.4,1.5,0),pt(B(6,2.2,3.4),W,-3.5,2.9,0),pt(B(6.1,.8,3.5),GL,-3.5,3.3,0),pt(Cy(.1,.1,6,6),TY,-2,6.5,0),pt(Cy(.07,.07,7,6),TY,2,4.6,0,0,0,-.9)]),
barge:join([pt(prof([[-22,2],[-21,-.8],[18,-.8],[23,2.4]],9,.4),W),...[...Array(8)].map((_,i)=>pt(B(4,3+(i%3),6.4),i%2?LT:0x7ea5f0,-11+i*4.2,3.4+(i%3)/2,0)),pt(B(5,6,6),W,-18,4.8,0),pt(B(5.1,1.2,6.1),GL,-18,6.6,0)]),
rail:join([pt(prof([[-9.8,.3],[-9.9,3.2],[-9.5,3.5],[9.5,3.5],[9.9,3.2],[9.8,.3]],2.8,.15),W),pt(B(18.6,1,2.86),GL,0,2.2,0),...[-6,-2,2,6].map(x=>pt(B(1.3,2.3,2.9),LT,x,1.8,0)),pt(B(19.6,.25,2.88),BL,0,.9,0)]),
treeHi:(()=>{const pos=[],nor=[],col=[],cl=[[1.75,0,4.1,0],[1.25,1.05,3.5,.5],[1.2,-.95,3.6,-.6],[.95,.2,5.2,-.4],[1,-.2,3.4,1.1]],a=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Vector3(),pale=new THREE.Color(0xe9f1ff),deep=new THREE.Color(0xb4cbf8);
 for(const[r,x,y,z]of cl)for(let i=0;i<r*r*185;i++){const h=R(-1,1),t=R(6.283),s=Math.sqrt(1-h*h);a.set(s*Math.cos(t),h,s*Math.sin(t));const rr=r*R(.72,1.1);q.copy(a).add(new THREE.Vector3(R(-.6,.6),R(-.6,.6),R(-.6,.6))).normalize();u.set(-q.z,.01,q.x).normalize();w.crossVectors(q,u);const S=R(.1,.18),px=x+a.x*rr,py=y+a.y*rr*.88,pz=z+a.z*rr,c=deep.clone().lerp(pale,Math.min(1,Math.max(0,(rr/r-.7)*1.5+a.y*.3+R(-.1,.25))));
  for(const[e,f]of[[-1,-.6],[1,-.6],[0,1.2]]){pos.push(px+(u.x*e+w.x*f)*S,py+(u.y*e+w.y*f)*S,pz+(u.z*e+w.z*f)*S);nor.push(a.x,a.y,a.z);col.push(c.r,c.g,c.b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const core=cl.map(([r,x,y,z])=>{const g=new THREE.IcosahedronGeometry(r*.8,1),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z)}return pt(g,0xabc4f6,x,y,z)});
 return join([g,...core,pt(Cy(.1,.2,3,7),0x8ba6de,0,1.5,0),pt(Cy(.05,.09,1.6,5),0x8ba6de,.4,3,.2,0,0,-.6),pt(Cy(.05,.09,1.6,5),0x8ba6de,-.4,3,-.2,0,0,.6)])})(),
carLo:join([pt(B(4.4,.7,1.75),W,0,.68,0),pt(B(2.3,.46,1.5),GL,-.35,1.22,0),pt(B(1.5,.06,1.45),W,-.4,1.47,0)]),
busLo:join([pt(B(11.6,2.7,2.5),W,0,1.8,0),pt(B(11,1,2.56),GL,0,2.1,0),pt(B(11,.2,2.58),BL,0,1.1,0)]),
truckLo:join([pt(B(7.6,2.7,2.5),W,-1.6,2.4,0),pt(B(2,2.3,2.3),W,3.5,1.7,0),pt(B(.6,.8,2.32),GL,4.3,2.2,0),pt(B(8.6,.4,1.4),TY,-.8,.8,0)]),
unit:join([pt(B(1.1,1.3,.5),W,0,0,0),pt(B(1.14,.26,.54),BL,0,.28,0),pt(Cy(.05,.05,1.2,6),BL,.36,1.2,0)]),pole:join([pt(Cy(.09,.12,3,8),W,0,-1.5,0),pt(Cy(.45,.5,.16,12),W,0,-2.95,0)]),
man:join([pt(Cy(.23,.17,.62,8).scale(1,1,.68).rotateY(Math.PI/2),W,0,1.17,0),pt(Cy(.17,.18,.2,8).scale(.8,1,1),TY,0,.82,0),...[-1,1].map(s=>pt(Cy(.055,.045,.62,5),W,s*.05,1.14,s*.27,s*.1,0,s*.18)),pt(Cy(.05,.06,.1,5),LT,0,1.52,0),pt(new THREE.SphereGeometry(.125,8,6),LT,0,1.67,0),pt(Cy(.085,.055,.8,5),TY,.1,.4,.09,0,0,.22),pt(Cy(.085,.055,.8,5),TY,-.1,.4,-.09,0,0,-.22)]),
tree:(()=>{const bl=(r,x,y,z)=>{const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.11*Math.sin(a*4.1+x)*Math.cos(b*3.7)+.08*Math.sin(c*5.3+b*2);p.setXYZ(i,a*k,b*k*.92,c*k)}g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){C.setRGB(0,0,0);const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)).normalize().lerp(new THREE.Vector3(n.getX(i),n.getY(i),n.getZ(i)),.0).normalize();n.setXYZ(i,v.x,v.y,v.z)}return pt(g,0xd3e1fc,x,y,z)};
 return join([pt(Cy(.12,.2,2.6,5),0x9fb7e6,0,1.3,0),bl(1.75,0,4.1,0),bl(1.2,1,3.4,.5),bl(1.1,-.9,3.5,-.6)])})(),
lamp:join([pt(Cy(.07,.11,8,6),0xb7c9ee,0,4,0),pt(B(2,.09,.09),0xb7c9ee,.95,8,0),pt(B(.8,.1,.3),BL,1.8,7.93,0)]),
sig:join([pt(Cy(.09,.13,6,6),TY,0,3,0),pt(B(4,.12,.12),TY,-2,5.9,0),pt(B(.35,1.1,.35),TY,-3.7,5.6,0),pt(B(.37,.26,.37),0x8fb4ff,-3.7,5.9,0)]),
panel:join([pt(B(8,.12,3.6),0x2b62d6,0,1.9,0,.5),pt(B(8.14,.1,3.74),W,0,1.85,0,.5),...[-2.4,0,2.4].map(x=>pt(B(.06,.02,3.6),LT,x,1.98,.02,.5)),pt(Cy(.1,.1,1.8,6),TY,-3,.9,0),pt(Cy(.1,.1,1.8,6),TY,3,.9,0)]),
blade:join([0,1,2].map(i=>pt(prof([[0,-.6],[4,-1.1],[26,-.15],[26,.15],[4,.8],[0,.6]],.4,.1),W,0,0,0,0,0,i*Math.PI*2/3))),
gable:(()=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape([[-.5,0],[.5,0],[0,1]].map(q=>new THREE.Vector2(...q))),{depth:1,bevelEnabled:false}).translate(0,0,-.5);return g})(),
saw:(()=>new THREE.ExtrudeGeometry(new THREE.Shape([[-.5,0],[.5,0],[-.5,1]].map(q=>new THREE.Vector2(...q))),{depth:1,bevelEnabled:false}).translate(0,0,-.5))()};
export const label=(t,w,h,x,y,z,o={})=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=o.c||'#1c56d6';g.textAlign='center';g.textBaseline='middle';let s=c.height*.9;g.font=`600 ${s}px "Instrument Sans","Segoe UI",sans-serif`;const mw=g.measureText(t).width;if(mw>1000){s*=1000/mw;g.font=`600 ${s}px "Instrument Sans","Segoe UI",sans-serif`}g.fillText(t,512,c.height*.54);
 const x2=new THREE.CanvasTexture(c);x2.colorSpace=THREE.SRGBColorSpace;x2.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:x2,transparent:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.position.set(x,y,z);if(o.flat)m.rotation.x=-Math.PI/2;scene.add(m);return m};
