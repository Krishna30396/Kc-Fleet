import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {scene,FOG,R,pick,bx,cy,flush,flushQuads,flushLines,meshes,mats,inst,instC,mesh,lam,GEO,vmat} from './kit.js';
import {AVE,STR,walks,spin,turb,water,finish,treeLo} from './city.js';
import {signs,rotor} from './hospital.js';
import {AREAS} from './data.js';
import {TOPICS} from './devices.js';
import {Sim} from './readings.js';
const DEVS=[],TOP=[];AREAS.forEach((a,ai)=>a.topics.forEach(name=>{const t={name,a,ids:[],i:TOP.length},T=TOPICS[name];const ps=T.d.map(d=>d[6]);T.d.forEach((d,k)=>{const[c,n,what,q,parts,power,p,place,inn]=d;t.ids.push(DEVS.length);DEVS.push({c,n,what,q,parts,power,p:[p[0],p[1]||3.2,p[2]],pole:!p[1],place,inn,t,k})});
 const mm=k=>{const v=ps.map(p=>p[k]);return[Math.min(...v),Math.max(...v)]},[x0,x1]=mm(0),[y0,y1]=mm(1),[z0,z1]=mm(2);t.c=[(x0+x1)/2,(y0+y1)/2+1,(z0+z1)/2];t.r=Math.hypot(x1-x0,y1-y0,z1-z0)/2;t.o=T.o||a.o;t.at=[t.c[0],y1+7,t.c[2]];TOP.push(t)}));
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,view=$('view');

// ---------- elevated metro along the south bank
for(let x=-640;x<=640;x+=26)if(!AVE.some(a=>Math.abs(a-x)<11)){cy(x,0,210,1.9,8.2);bx(x,7.4,210,2.2,1.2,8)}
bx(0,8.6,210,1296,1.1,8.6);for(const s of[-4.2,4.2])bx(0,9.7,210+s,1296,.9,.25);for(const s of[-2.8,-1.2,1.2,2.8])bx(0,9.7,210+s,1296,.16,.16);
bx(-60,9.7,204.4,86,1.1,3.4);bx(-60,9.7,215.6,86,1.1,3.4);for(let i=0;i<8;i++)for(const s of[-6.4,6.4])bx(-98+i*11,0,210+s,.6,16,.6);bx(-60,15.6,210,90,.7,16);bx(-60,16.3,210,90,.5,8,3);
flush();flushQuads();flushLines();finish();

// ---------- light, sky, camera
scene.fog=new THREE.Fog(FOG,650,2100);
const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){vec3 c=mix(vec3(.941,.961,1.),vec3(.64,.78,.99),smoothstep(.0,.55,h));gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
scene.add(new THREE.HemisphereLight(0xcfdfff,0xa6bff2,2.2));const sun=new THREE.DirectionalLight(0xfffdf8,1.95);sun.castShadow=true;sun.shadow.normalBias=.35;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let dpr=Math.min(devicePixelRatio||1,1.75);ren.setPixelRatio(dpr);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const SM=Math.min(4096,ren.capabilities.maxTextureSize);sun.shadow.mapSize.set(SM,SM);view.prepend(ren.domElement);
const cam=new THREE.PerspectiveCamera(34,1,4,4200),ctl=new OrbitControls(cam,ren.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.07,minDistance:22,maxDistance:1150,maxPolarAngle:1.5,screenSpacePanning:false});

// ---------- traffic: lanes with signals and car following (vehicles keep left)
const PH=24,green=(ns,t)=>{const p=t%PH;return ns?p<9:p>=12&&p<21};
const kinds=['car','car','suv','car','suv','truck','bus'],LEN={car:4.6,suv:4.7,bus:12,truck:9.2,amb:6.2},pool={car:[],suv:[],bus:[],truck:[],amb:[]},lanes=[];
const lane=(ns,c,dir,a,b,stops)=>{const L={ns,c,dir,a,len:b-a,stops:stops.map(s=>dir>0?s-a:b-s).sort((p,q)=>p-q),cars:[]};let s=L.len-R(30);while(s>10){const k=pick(kinds);const v={k,s,v:9,max:R(11.5,15),L,len:LEN[k]};L.cars.push(v);pool[k].push(v);s-=v.len+R(13,72)}lanes.push(L);return L};
let HL;for(const z of STR)for(const o of[2.1,5.7]){const e=lane(0,z-o,1,-645,645,AVE);lane(0,z+o,-1,-645,645,AVE);if(z===60&&o===5.7)HL=e}
for(const x of AVE)for(const o of[2.1,5.7]){lane(1,x+o,1,-425,455,STR);lane(1,x-o,-1,-425,455,STR)}
// ambulances leave the street, stop at the emergency bay and rejoin
const amb=[-300,-150].map(x=>{const v={k:'amb',s:x+645,v:12,max:16,L:HL,len:6.2,amb:1};pool.amb.push(v);HL.cars=HL.cars.filter(c=>{const k=Math.abs(c.s-v.s)>16;if(!k)pool[c.k].splice(pool[c.k].indexOf(c),1);return k});HL.cars.push(v);HL.cars.sort((a,b)=>b.s-a.s);return v});
const bay=new THREE.CatmullRomCurve3([[-108,54.3],[-101.5,50],[-100,42],[-100,22],[-97,13.5],[-88,11.4],[-64,11.4],[-44,11.4],[-36.5,13.5],[-34,22],[-34,42],[-32.5,50],[-26,54.3]].map(p=>V(p[0],0,p[1])),false,'centripetal'),BLn=bay.getLength(),STOP=66;
let clock=6;const step=dt=>{clock+=dt;for(const L of lanes){const g=green(L.ns,clock);let lead=null;for(const c of L.cars){let gap=1e3;if(lead)gap=lead.s-lead.len/2-c.s-c.len/2-2.2;
  if(!g)for(const st of L.stops){const d=st-13-c.s-c.len/2;if(d>-1.2){gap=Math.min(gap,d);break}}
  const lim=Math.min(c.max,Math.sqrt(Math.max(0,gap)*2*4.2));c.v+=Math.max(-9*dt,Math.min(3*dt,lim-c.v));c.v=Math.max(0,Math.min(c.v,gap<=.05?0:99));c.s+=c.v*dt;lead=c}
  const f=L.cars[0];if(f&&f.s>L.len){const l=L.cars[L.cars.length-1];if(l===f||l.s>f.len+12){L.cars.shift();f.s=0;L.cars.push(f)}else f.s=L.len}}
 for(const a of amb){if(!a.bay&&a.s>537&&a.s<545&&!amb.some(b=>b!==a&&b.bay)){HL.cars.splice(HL.cars.indexOf(a),1);a.bay=1;a.b=0;a.hold=7}
  else if(a.bay){let t=9;if(a.hold>0&&a.b>STOP-14)t=Math.max(0,(STOP-a.b)*.8);if(a.hold>0&&a.b>STOP-.5){a.hold-=dt;t=0}
   if(a.b>BLn-14&&HL.cars.some(c=>c.s>589&&c.s<632))t=0;a.v+=Math.max(-8*dt,Math.min(3*dt,t-a.v));a.b+=a.v*dt;if(a.b>=BLn){a.bay=0;a.s=619;let i=HL.cars.findIndex(c=>c.s<a.s);HL.cars.splice(i<0?HL.cars.length:i,0,a)}}}};
const IM={};for(const k in pool)if(pool[k].length){const e=pool[k].map(c=>{c.col=new THREE.Color(k==='car'||k==='suv'?pick([0xffffff,0xffffff,0xffffff,0xcfdffc,0x9bbbf7,0x5b8dee]):0xffffff);return[0,-50,0,0,1,1,1,0xffffff]}),lo={car:'carLo',suv:'carLo',bus:'busLo',truck:'truckLo'}[k];IM[k]=[inst(GEO[k],vmat,e,{dyn:1}),lo&&inst(GEO[lo],vmat,e,{dyn:1})]}
const FR=new THREE.Frustum(),FM=new THREE.Matrix4(),SP=new THREE.Sphere(V(0,0,0),9),seen=(p,far)=>{SP.center.copy(p);return cam.position.distanceToSquared(p)<far*far&&FR.intersectsSphere(SP)};
const O=new THREE.Object3D(),paint=()=>{FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(const k in IM){const[hi,lo]=IM[k];let a=0,b=0;pool[k].forEach(c=>{O.rotation.set(0,0,0);if(c.bay){const u=Math.min(1,c.b/BLn),p=bay.getPointAt(u),t=bay.getTangentAt(u);O.position.set(p.x,.28,p.z);O.rotation.y=Math.atan2(-t.z,t.x);O.scale.setScalar(1)}else{const L=c.L,q=L.dir>0?L.a+c.s:L.a+L.len-c.s;L.ns?O.position.set(L.c,.08,q):O.position.set(q,.08,L.c);O.rotation.y=L.ns?-L.dir*Math.PI/2:L.dir>0?0:Math.PI;O.scale.setScalar(Math.max(.01,Math.min(1,c.s/14,(L.len-c.s)/14)))}if(!seen(O.position,1500))return;O.updateMatrix();const L2=lo&&cam.position.distanceTo(O.position)>210,m=L2?lo:hi,i=L2?b++:a++;m.setMatrixAt(i,O.matrix);m.setColorAt(i,c.col)});for(const[m,n]of[[hi,a],[lo,b]])if(m){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}};
// people walking on pavements
const ppl=[];for(const w of walks){const l=Math.hypot(w[2]-w[0],w[3]-w[1]),near=Math.abs(w[0])<130&&Math.abs(w[1])<80;for(let i=0;i<Math.max(1,l/(near?7:20));i++)ppl.push({w,l,s:R(l*2),v:R(1,1.6),o:R(-1.3,1.3)})}
const PM=inst(GEO.man,vmat,ppl.map(()=>[0,0,0,0,1,1,1,0xffffff]),{dyn:1});for(const p of ppl)p.c=new THREE.Color(pick([0xffffff,0xffffff,0xc5d8fb,0x8fb2f5,0x4d7fe6]));
const walkP=t=>{let n=0;ppl.forEach((p,i)=>{let s=(p.s+p.v*t)%(p.l*2),b=s>p.l;if(b)s=2*p.l-s;const dx=(p.w[2]-p.w[0])/p.l,dz=(p.w[3]-p.w[1])/p.l;O.position.set(p.w[0]+dx*s-dz*p.o,.22+Math.abs(Math.sin(t*5+i))*.05,p.w[1]+dz*s+dx*p.o);O.rotation.set(0,Math.atan2(-dz,dx)+(b?Math.PI:0),0);O.scale.setScalar(1);if(!seen(O.position,560))return;O.updateMatrix();PM.setMatrixAt(n,O.matrix);PM.setColorAt(n++,p.c)});PM.count=n;PM.instanceColor.needsUpdate=true;PM.instanceMatrix.needsUpdate=true};PM.castShadow=false;
// metro, boats, aircraft
const trains=[[1,-1.9,0],[-1,1.9,700]].map(([d,o,s])=>({d,o,s,c:[0,1,2,3].map(()=>mesh(GEO.rail,vmat,0,9.8,210+o))}));
const boats=[['barge',113,1,3.2,-120],['boat',100,1,5,60],['boat',160,-1,5.5,-60],['barge',150,-1,2.6,420],['boat',122,-1,4,300]].map(([k,z,d,v,x])=>{const m=mesh(GEO[k],vmat,x,-3.2,z);m.rotation.y=d>0?0:Math.PI;return{m,d,v}});
for(const[x,z]of[[34,184],[158,184]])mesh(GEO.barge,vmat,x,-3.2,z-1);
const plane=mesh(GEO.jet,vmat,902.5,0,0);let pt=14;
let T=0;const life=dt=>{T+=dt;step(dt);water.value=T;
 for(const t of trains){t.s=(t.s+dt*19)%1700;const h=(t.s-850)*t.d;t.c.forEach((c,i)=>{const x=h-t.d*i*20;c.position.x=x;c.visible=Math.abs(x)<640})}
 for(const b of boats){b.m.position.x+=b.d*b.v*dt;if(b.m.position.x*b.d>900)b.m.position.x=-900*b.d;b.m.position.y=-3.2+Math.sin(T*1.1+b.v)*.1}
 for(const[g,k]of spin){if(k==='wheel')g.rotation.z+=dt*.07;else g.rotation.y=Math.sin(T*.06)*1.1+.6}turb.forEach((t,i)=>t.rotation.z-=dt*(.7+i*.04));rotor.rotation.y+=dt*3;
 pt=(pt+dt)%46;const u=pt/46,z=560-u*1900,cl=Math.max(0,u-.38);plane.rotation.set(0,Math.PI/2,0);plane.position.set(902.5,cl*cl*900,z);plane.rotateZ(cl>0?Math.min(.2,cl):0);plane.visible=u<.97};
life(.01);
// the closest trees swap to a leafy model
const TN=110,TH=inst(GEO.treeHi,vmat,Array.from({length:TN},()=>[0,-99,0]),{dyn:1}),slots=[];for(const m of treeLo){const e=new THREE.Matrix4();for(let i=0;i<m.count;i++){m.getMatrixAt(i,e);slots.push({m,i,e:e.clone(),p:V(0,0,0).setFromMatrixPosition(e)})}}
let hiSet=[];const gone=new THREE.Matrix4().makeScale(0,0,0),leaf=()=>{for(const s of hiSet)s.m.setMatrixAt(s.i,s.e);const was=hiSet;hiSet=slots.filter(s=>(s.d=s.p.distanceToSquared(cam.position))<230*230&&seen(s.p,230)).sort((a,b)=>a.d-b.d).slice(0,TN);hiSet.forEach((s,i)=>{s.m.setMatrixAt(s.i,gone);TH.setMatrixAt(i,s.e)});TH.count=hiSet.length;TH.visible=TH.count>0;TH.instanceMatrix.needsUpdate=true;for(const m of new Set([...was,...hiSet].map(s=>s.m)))m.instanceMatrix.needsUpdate=true};

{const u=DEVS.filter(d=>!d.inn);instC(GEO.unit,vmat,u.map(d=>[...d.p,0,1,1,1,0xffffff]));instC(GEO.pole,vmat,u.filter(d=>d.pole).map(d=>[...d.p,0,1,1,1,0xffffff]))}
// ---------- labels and panel
let area=null,topic=null,sel=-1,inside=false,run=!still,tour=false,fly=null,touched=false;
const mk=(cls,html,fn,t)=>{const b=document.createElement('button');b.className=cls;b.innerHTML=html;if(t)b.setAttribute('aria-label',t);b.onclick=fn;$('tags').append(b);return b};
const sim=new Sim(DEVS);let AL=sim.alerts();
const tags=AREAS.map(a=>mk('tag',`<span>${esc(a.name)}<em class="n"></em></span>`,()=>{stopTour();goArea(a)}));
const ttags=TOP.map(t=>mk('tag',`<span>${esc(t.name)}<em class="n"></em></span>`,()=>{stopTour();goTopic(t)}));
const dots=DEVS.map((d,i)=>mk('dot',`<i></i><span>${esc(d.n)}</span>`,()=>{stopTour();goDevice(i)},d.n));
const goTo=(t,p,ms=1700)=>{fly={t0:performance.now(),ms:still?1:ms,a:cam.position.clone(),b:ctl.target.clone(),p,t}};
const wide=()=>Math.max(1,1.25/cam.aspect);
const ghost=v=>{inside=v;for(const m of mats.hosp){m.transparent=v;m.opacity=v?.13:1;m.depthWrite=!v;m.needsUpdate=true}for(const m of meshes.hosp)m.castShadow=!v;for(const m of meshes.inn)m.visible=v;for(const s of signs)s.visible=!v;$('inside').setAttribute('aria-pressed',v)};
const goArea=a=>{area=a;topic=null;sel=-1;ghost(false);const t=V(...a.t);goTo(t,t.clone().add(V(...a.o).multiplyScalar(wide())));panel()};
const goTopic=t=>{topic=t;area=t.a;sel=-1;ghost(t.ids.filter(i=>DEVS[i].inn).length>5);const c=V(...t.c);goTo(c,c.clone().add(V(...t.o).normalize().multiplyScalar(Math.max(74,t.r*3.1)*wide())));panel()};
const goDevice=i=>{sel=i;const d=DEVS[i],t=V(...d.p);topic=d.t;area=topic.a;ghost(!!d.inn);goTo(t,t.clone().add((d.inn?V(12,8,30):V(...topic.o).normalize().multiplyScalar(44)).multiplyScalar(wide())));panel()};
const HOME=()=>[V(20,26,-40),V(20,26,-40).add(V(265,176,372).multiplyScalar(Math.min(1.9,wide())))];
const goHome=()=>{area=null;topic=null;sel=-1;ghost(false);goTo(...HOME());panel()};
const row=i=>`<li><button data-d="${i}"><span>${esc(DEVS[i].n)}<small>${esc(DEVS[i].place)}</small></span><b class="v" data-v="${i}"></b></button></li>`,bind=p=>{p.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{stopTour();goArea(AREAS[b.dataset.a])});p.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{stopTour();goTopic(TOP[b.dataset.t])});p.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{stopTour();goDevice(+b.dataset.d)})};
const areaRows=()=>AREAS.map((a,i)=>`<li><button data-a="${i}"><span>${esc(a.name)}</span><b>${a.topics.length*10}<em class="n" data-na="${i}"></em></b></button></li>`).join('');
const alertRows=()=>AL.length?AL.map(i=>`<li><button data-d="${i}"><span>${esc(sim.d[i].p.msg)}<small>${esc(DEVS[i].n)}, ${esc(DEVS[i].place)}</small></span></button></li>`).join(''):'<li class="note">No alerts right now.</li>',homeRows=()=>`<ul class="list">${areaRows()}</ul><h3>Simulated alerts now</h3><ul class="list" id="als">${alertRows()}</ul>`;
const nowBox=i=>{const q=sim.d[i],p=q.p;let g='';if(!p.ok){const lo=Math.min(p.lo,p.bad),hi=Math.max(p.lo,p.hi,p.bad),y=v=>52-(v-lo)/((hi-lo)||1)*48,b=[y(p.hi),y(p.lo)];g=`<svg viewBox="0 0 270 56" preserveAspectRatio="none" role="img" aria-label="Simulated values over the last two minutes"><rect x="0" y="${Math.max(0,b[0]-1).toFixed(1)}" width="270" height="${(b[1]-b[0]+2).toFixed(1)}" fill="${q.alert?'#2c4a94':'#d3e1fc'}"/><polyline fill="none" stroke="${q.alert?'#fff':'#1c56d6'}" stroke-width="2" vector-effect="non-scaling-stroke" points="${q.h.map((v,k)=>(k*270/(q.h.length-1)).toFixed(1)+','+y(v).toFixed(1)).join(' ')}"/></svg><span>Last 2 minutes. The band is the normal range.</span>`}
 return`<span>${esc(p.label)}, simulated</span><strong>${esc(q.txt)}</strong><em>${q.alert?'Alert: '+esc(p.msg):'Normal'}</em>${g}`};
const live=()=>{const p=$('panel');p.querySelectorAll('[data-v]').forEach(b=>{const q=sim.d[b.dataset.v];b.textContent=q.txt;b.classList.toggle('bad',q.alert)});const ca=AREAS.map(a=>AL.filter(i=>DEVS[i].t.a===a).length),ct=TOP.map(t=>AL.filter(i=>DEVS[i].t===t).length);p.querySelectorAll('[data-na]').forEach(e=>e.textContent=ca[e.dataset.na]||'');p.querySelectorAll('[data-nt]').forEach(e=>e.textContent=ct[e.dataset.nt]||'');
 const say=(b,n)=>{const e=b.querySelector('.n'),s=n||'';if(e.textContent!==String(s)){e.textContent=s;b.hw=0}};tags.forEach((b,i)=>say(b,ca[i]));ttags.forEach((b,i)=>say(b,ct[i]));dots.forEach((b,i)=>{const a=sim.d[i].alert;if(b.al!==a){b.al=a;b.classList.toggle('al',a);b.setAttribute('aria-label',DEVS[i].n+(a?', alert: '+sim.d[i].p.msg:''))}});
 const n=$('now');if(n&&sel>=0){n.innerHTML=nowBox(sel);n.classList.toggle('bad',sim.d[sel].alert)}const l=$('als'),k=AL.join();if(l&&l.k!==k&&!l.contains(document.activeElement)){if(l.k!==undefined){l.innerHTML=alertRows();bind(l)}l.k=k}};
const panel=()=>{const p=$('panel');let h;const back=t=>`<button class="back" id="back">${esc(t)}</button>`;
 if(sel>=0){const d=DEVS[sel],r=(k,v)=>v?`<dt>${k}</dt><dd>${esc(v)}</dd>`:'';h=back(d.t.name)+`<h2>${esc(d.n)}</h2><p>${d.what?esc(d.what.replace(/([^.])$/,'$1.')):'The KC Fleet wall lists only the name of this device so far.'}</p><div class="now" id="now"></div><dl>${r('Where',d.place)}${r('Answers',d.q)}${r('Parts',d.parts)}${r('Power',d.power)}${r('Code',d.c)}</dl>`}
 else if(topic)h=back(topic.a.name)+`<h2>${esc(topic.name)}</h2><p>10 devices</p><ul class="list">${topic.ids.map(row).join('')}</ul>`;
 else if(area)h=back('Whole city')+`<h2>${esc(area.name)}</h2><p>${area.topics.length*10} devices in ${area.topics.length} topics</p><ul class="list">${TOP.filter(t=>t.a===area).map(t=>`<li><button data-t="${t.i}"><span>${esc(t.name)}</span><b>10<em class="n" data-nt="${t.i}"></em></b></button></li>`).join('')}</ul>`;
 else h=`<div class="hd"><h2>One city, 350 devices</h2></div><input id="find" type="search" placeholder="Find a device" aria-label="Find a device by name, code, topic or place"><div id="res">${homeRows()}</div>`;
 p.innerHTML=h;p.scrollTop=0;bind(p);if($('back'))$('back').onclick=()=>{stopTour();sel>=0?goTopic(topic):topic?goArea(area):goHome()};
 if($('find'))$('find').oninput=e=>{const q=e.target.value.trim().toLowerCase(),r=$('res');if(!q)r.innerHTML=homeRows();else{const m=DEVS.map((d,i)=>i).filter(i=>{const d=DEVS[i];return[d.n,d.c,d.t.name,d.place,d.parts].join(' ').toLowerCase().includes(q)});r.innerHTML='<ul class="list">'+(m.length?m.slice(0,40).map(row).join('')+(m.length>40?`<li class="note">${m.length-40} more. Type more to narrow it down.</li>`:''):'<li class="note">No device matches that.</li>')+'</ul>'}bind(r);live()};live()};
let ti=0,tn=0;const stopTour=()=>{tour=false;$('tour').setAttribute('aria-pressed',false)};
$('tour').onclick=()=>{tour=!tour;$('tour').setAttribute('aria-pressed',tour);tn=0};
$('inside').onclick=()=>{stopTour();const v=!inside;if(v&&area!==AREAS[0])goArea(AREAS[0]);ghost(v)};
$('home').onclick=()=>{stopTour();goHome()};$('play').onclick=()=>{run=!run;document.body.classList.toggle('paused',!run);$('play').textContent=run?'Pause':'Play'};$('play').textContent=run?'Pause':'Play';
ctl.addEventListener('start',()=>{fly=null;touched=true;stopTour()});

const size=()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();if(!touched&&!area&&!fly){const[t,p]=HOME();ctl.target.copy(t);cam.position.copy(p)}};
const ro=new ResizeObserver(size);ro.observe(view);size();ghost(false);panel();
// opening move: glide in from above the river
if(!still){const[t,p]=HOME();cam.position.copy(p).add(V(260,150,240));ctl.target.copy(t);goTo(t,p,3800)}
$('wait').remove();document.body.classList.add('ready');

const SUN=V(-.62,.74,.5).normalize();let fc=0,lv=0,last=performance.now(),slow=0,cnt=0,acc=0;const v=V(0,0,0);
window.kc={sim,ren,cam,ctl,scene,THREE,DEVS,TOP,goTopic,goArea,goDevice,fps:0};
const frame=now=>{const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;cnt++;acc+=raw;if(acc>1.5){const f=cnt/acc;kc.fps=f;cnt=0;acc=0;if(f>5&&f<22&&!document.hidden&&++slow>2&&dpr>1){dpr=Math.max(1,dpr*.82);ren.setPixelRatio(dpr);size();slow=0}else if(f>=22)slow=0}
 if(run){life(dt);if(sim.run(dt)){AL=sim.alerts();live()}}paint();walkP(T);if(fc%20===0)leaf();
 if(tour){tn-=dt;if(tn<=0){goArea(AREAS[ti++%AREAS.length]);tn=9}}
 if(fly){const t=Math.min(1,Math.max(0,(now-fly.t0)/fly.ms)),e=t<.5?4*t**3:1-(2-2*t)**3/2;cam.position.lerpVectors(fly.a,fly.p,e);ctl.target.lerpVectors(fly.b,fly.t,e);if(t>=1)fly=null}
 ctl.autoRotate=tour&&!fly;ctl.autoRotateSpeed=.7;ctl.target.y=Math.max(0,ctl.target.y);ctl.update();if(cam.position.y<2)cam.position.y=2;
 const D=cam.position.distanceTo(ctl.target);const nr=Math.max(1,D*.03);if(Math.abs(nr-cam.near)>nr*.05){cam.near=nr;cam.updateProjectionMatrix()}
 sky.position.copy(cam.position);const ext=[70,120,200,330,520,760].find(e=>e>D*.95)||900,q=ext/12,tx=Math.round(ctl.target.x/q)*q,tz=Math.round(ctl.target.z/q)*q;sun.target.position.set(tx,0,tz);sun.position.copy(SUN).multiplyScalar(900).add(sun.target.position);
 if(lv!==ext){lv=ext;const c=sun.shadow.camera;c.left=c.bottom=-ext;c.right=c.top=ext;c.near=200;c.far=1800;c.updateProjectionMatrix();sun.shadow.normalBias=ext/900;sun.shadow.radius=ext<200?2.4:1.4}
 ren.shadowMap.needsUpdate=fc++%3===0;ren.render(scene,cam);
 const w=view.clientWidth,h=view.clientHeight,put=(b,p,show,ox)=>{if(!show){if(!b.off){b.off=true;b.hidden=true}return}b.off=false;v.set(...p).project(cam);const ok=show&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;b.hidden=!ok;if(ok&&ox){const c=b.firstElementChild,hw=(b.hw||=c.offsetWidth/2)+8,x=(v.x+1)/2*w;c.style.marginLeft=(x<hw?hw-x:x>w-hw?w-hw-x:0)+'px';const y=(1-v.y)/2*h;if(y<(x<300?110:x>w-200?112:54)||y>h-70||x<0||x>w){b.hidden=true;return}}if(ok)b.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px)`};
 tags.forEach((b,i)=>put(b,AREAS[i].at,!area&&D>150&&!(i===4&&w<500),1));ttags.forEach((b,i)=>put(b,TOP[i].at,area&&!topic&&TOP[i].a===area,1));dots.forEach((b,i)=>{const d=DEVS[i];put(b,d.p,topic===d.t||(b.al&&(!area||area===d.t.a)&&!topic));if(b.on!==(i===sel)){b.on=i===sel;b.setAttribute('aria-pressed',b.on)}});
 requestAnimationFrame(frame)};requestAnimationFrame(frame);
