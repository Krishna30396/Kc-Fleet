// The hospital campus. Layer 'hosp' turns to glass in the inside view; layer 'inn' shows only then.
import * as THREE from 'three';
import {scene,R,pick,bx,cy,lam,mesh,fq,ln,GEO,vmat,label} from './kit.js';
import {trees,lamps,parked,walks} from './city.js';
const h=(x,y,z,w,q,d,s=0,r=0)=>bx(x,y,z,w,q,d,s,r,'hosp'),hc=(x,y,z,w,q,s=0)=>cy(x,y,z,w,q,s,'hosp'),n=(x,y,z,w,q,d,s=0)=>bx(x,y,z,w,q,d,s,0,'inn');
export const signs=[],BL=0x1c56d6,ROAD=0xc9d7f1;
const rail=(x,y,z,w,d)=>{for(const s of[-1,1]){h(x,y,z+s*d/2,w,1.1,.25);h(x+s*w/2,y,z,.25,1.1,d)}};
const units=(x,y,z,w,d,k)=>{for(let i=0;i<k;i++){const a=x+R(-.42,.42)*w,b=z+R(-.4,.4)*d;h(a,y,b,R(2,4),R(1.2,2.2),R(1.8,3),5)}};

// podium: glazed base, white bands, projecting canopy line
h(10,.2,-14,96,11.8,44,2);for(const y of[4,8,12])h(10,y-.2,-14,97.4,.45,45.4);rail(10,12.2,-14,96,44);units(-26,12.4,2,14,8,5);units(36,12.4,0,12,10,4);
// main ward tower: 14 floors, sun shades on every floor, glazed lift cores
h(0,12,-22,64,56,20,1);for(let f=1;f<=14;f++){h(0,12+f*4-.25,-11.7,64.6,.3,1.5);h(0,12+f*4-.25,-32.4,64.6,.25,.9)}
for(let i=0;i<=16;i++)h(-32+i*4,12,-11.5,.28,56,1);
h(-33.6,12,-22,4.4,60,13,3);h(33.8,12,-22,4.8,62,15,3);h(-36,12,-22,.6,61,14);h(36.4,12,-22,.6,63,16);
rail(0,68,-22,64,20);h(22,68,-24,17,4.6,12,5);h(22,72.6,-24,18,.4,13);units(9,68,-25,6,8,3);for(const x of[17,22,27])hc(x,73,-24,2.6,1.4);hc(29,73,-27,.4,11);hc(29,79,-27,1.6,.3);
// helipad on a steel deck
for(const a of[-22,-13,-4])for(const b of[-28,-16])h(a,68,b,.6,3.2,.6);hc(-13,71.2,-22,23,.7);hc(-13,71.1,-22,24.2,.3);
{const m=mesh(new THREE.RingGeometry(8.6,9.4,60).rotateX(-Math.PI/2),lam(BL),-13,71.98,-22,{cast:false});signs.push(m,label('H',9,9,-13,72,-22,{flat:1}))}
export const heli=mesh(GEO.heli,vmat,-13,71.9,-22);heli.rotation.y=.5;export const rotor=mesh(GEO.rotor,vmat,-13,75.6,-22);signs.push(heli,rotor);
// second tower, link bridge
h(56,12,-16,22,40,40,1);for(let f=1;f<=10;f++)h(56,12+f*4-.25,-16,23.2,.3,41.2);h(56,12,4.4,8,41,1.4,3);rail(56,52,-16,22,40);h(56,52,-18,13,3.6,16,5);units(56,52,-2,16,8,4);h(40.5,28,-20,9,4,6,3);h(40.5,44,-20,9,4,6,3);
// glass entrance hall and canopy
hc(6,.2,9,25,16,3);hc(6,16,9,26.4,.8);hc(6,16.8,9,14,1.2,3);h(6,5.4,25,30,.6,12);h(6,5.2,25,30.6,.3,12.6,3);for(const x of[-7,2,10,19])hc(x,.2,30,.6,5.2);
signs.push(label('Main entrance',15,2,6,7.1,31.2));h(6,6.1,30.9,16,2.1,.2);
// emergency wing with ambulance bay
h(-61,.2,-14,46,10,32,2);for(const y of[5,10.1])h(-61,y,-14,47.2,.5,33.2);rail(-61,10.4,-14,46,32);units(-61,10.4,-18,36,18,9);h(-46,10.2,-20,12,4,12,5);
h(-61,5.4,9,36,.8,15);h(-61,6.2,16.3,36,1.6,.4);for(const x of[-77,-66,-56,-45])hc(x,.2,15.4,.7,5.2);signs.push(label('Emergency',17,2.1,-61,7.05,16.6));
// rear diagnostics wing and chillers
h(-8,12,-39,70,6,10,2);h(-8,18,-39,71,.4,11);for(let i=0;i<6;i++)h(-36+i*8,.2,-46,6,3,5,5);
// signs on the tower
signs.push(label('KC Hospital',34,5.4,-10,64.2,-10.8));h(-10,61.4,-11.3,37,5.8,.7);
{const c=lam(BL);for(const[w,q]of[[7.4,2.4],[2.4,7.4]])signs.push(mesh(new THREE.BoxGeometry(w,q,.6),c,56,46,5.6))}
// multi-storey car park
bx(92,.2,-14,32,17,66,6);for(let f=0;f<=5;f++)bx(92,f*3.4+.1,-14,33,1,67);bx(92,18,-14,8,3,8,1);cy(80,.2,22,9,18,3);for(let i=0;i<20;i++)parked.push([pick(['car','suv']),pick([82,88,96,102]),-44+i%7*8.4,0,pick([0xffffff,0xc5d8fb])]);
for(const p of parked.slice(-20))p[6]=1;
// generator yard, oxygen tanks
bx(92,.2,36,14,3.6,5,5);bx(92,3.8,36,14.4,.3,5.4);for(let i=0;i<9;i++)bx(86.6+i*1.35,.9,38.6,.8,2.2,.2);cy(97,4,36,.7,3.4);cy(95.4,4,36,.7,3.4);bx(81.5,.2,36,3,2.4,3,5);for(let i=0;i<14;i++)bx(78+i*2.2,.2,43,.12,2,.12);bx(92.3,2.1,43,29,.1,.1);bx(92.3,1.2,43,29,.1,.1);
for(const x of[-98,-92.5]){cy(x,.9,-30,4,11);cy(x,.2,-30,4.6,.7);cy(x,11.9,-30,2.4,.8)}bx(-95,.2,-22,8,2,2.4,5);
// campus roads
fq(-100,33.5,9,37,ROAD,.27);fq(-67,11.2,75,9.5,ROAD,.27);fq(-34,33.5,9,37,ROAD,.27);fq(-34,11.2,9,9.5,ROAD,.27);
fq(6,36,50,7,ROAD,.27);fq(-17,44,7,16,ROAD,.27);fq(29,44,7,16,ROAD,.27);fq(56,28,42,32,ROAD,.27);fq(56,48,8,9,ROAD,.27);
for(const x of[-100,-34])for(let z=20;z<50;z+=5)fq(x,z,.2,2.4,0xffffff,.31);for(let i=0;i<9;i++)for(const z of[17.5,38.5]){fq(38+i*4.4,z,.18,6,0xffffff,.31);if(i<8&&R()<.8)parked.push([pick(['car','suv','car']),40.2+i*4.4,z,Math.PI/2*pick([1,-1]),pick([0xffffff,0xffffff,0xc5d8fb,0x6f9cf2])])}
for(let i=0;i<7;i++)fq(6,33+i*1,4,.55,0xffffff,.31);
parked.push(['amb',-72,5.4,0],['amb',-57,5.4,0],['car',-2,38,0,0xc5d8fb],['car',14,38,0]);
// planting: garden between the driveways, hedges, plaza trees
fq(-67,33,54,30,0xdce7fb,.26);fq(-67,33,54,2.6,0xf6f9ff,.29);fq(-67,33,2.6,30,0xf6f9ff,.29);cy(-67,.2,33,11,.6);cy(-67,.8,33,9,.1,3);cy(-67,.8,33,2,1.6);
for(let i=0;i<34;i++){const x=R(-92,-42),z=R(20,46);if(Math.hypot(x+67,z-33)>8&&Math.abs(z-33)>2.5)trees.push([x,.2,z,R(6),R(.7,1.05)])}
for(const x of[-10,-4,16,22])for(const z of[46])trees.push([x,.2,z,R(6),.8]);for(let i=0;i<9;i++)trees.push([-106,.2,-44+i*10,R(6),.8],[109,.2,-46+i*11,R(6),.8]);for(let i=0;i<14;i++)trees.push([-70+i*11,.2,-49.5,R(6),.75]);for(let i=0;i<6;i++)trees.push([36+i*7.6,.2,28,R(6),.62]);
for(const[x,z]of[[-12,30],[24,30],[44,28],[70,28],[-84,20],[-50,20]])lamps.push([x,.1,z,R(6)]);
walks.push([-28,46,34,46],[-6,28,18,34],[-90,33,-44,33],[-104,50,104,50],[-3,22,16,24],[-67,20,-67,47]);

// ---------- inside view: slabs, room walls, beds. Kept simple on purpose.
for(let f=0;f<14;f++)n(0,12+f*4,-22,63,.22,19.4);n(10,.25,-14,95,.15,43);n(56,12.1,-16,21,.2,39);
const bed=(x,y,z)=>{n(x,y+.55,z,1.1,.3,2.2);n(x,y+.85,z,1,.18,2.1);n(x,y+.3,z-1.15,1.1,1,.1);n(x,y+1.02,z-.75,.7,.14,.4);n(x-.45,y+.2,z-.9,.08,.4,.08);n(x+.45,y+.2,z+.9,.08,.4,.08);n(x+1.1,y+.2,z-.9,.5,.8,.5)};
for(const f of[5,6,7,8,10]){const y=12.2+f*4;for(let i=0;i<=7;i++)n(-31+i*8.86,y,-17.5,.14,2.9,8);for(let i=0;i<7;i++){if(f===10&&i===5||f===7&&i===4)continue;for(const q of[-2,1.6])bed(-26.6+i*8.86+q,y,-17)}n(0,y,-21.6,62,2.9,.14)}
// lower wards: assisted living and laboratory floors; second tower: pharmacy and sterile floors
for(const f of[2,3]){const y=12.2+f*4;for(let i=0;i<=7;i++)n(-31+i*8.86,y,-17.5,.14,2.9,8);n(0,y,-21.6,62,2.9,.14);for(let i=0;i<7;i++){const x=-26.6+i*8.86;if(f===2){bed(x-1.6,y,-17);n(x+2,y,-18,1.4,1,1.4)}else{n(x,y,-17.5,4.6,1,1.5);n(x-1,y+1,-17.6,1.4,1.1,1)}}}
for(const y of[16,20,24,28])n(56,y,-16,21,.2,38);for(const y of[20.2,24.2])for(let i=0;i<5;i++){n(48+i*4,y,-4,1.9,y<22?2:1.5,1.3);n(48+i*4+.6,y+.7,-3.3,.12,.8,.12);if(y>22)n(48+i*4,y+1.5,-4,1.2,.5,.9)}for(const y of[20.2,24.2])n(56,y,-8,20,2.9,.14);
// device objects: isolation door, sensors, nurse desk, lamp, hot water tank, corridor frame, fire door, bed 12 sensor
n(19.5,52.2,-15,1.3,2.3,.14);n(18.7,52.2,-15,.14,2.6,.3);n(20.3,52.2,-15,.14,2.6,.3);n(-22.6,40.2,-16,.08,1.4,.08);n(-22.6,41.4,-16,.4,.3,.12);n(-5,42.4,-16,.8,.7,.3);n(12,40.2,-15,4.4,1.1,1);n(12,41.3,-15.2,1.1,.7,.1);for(const x of[-15,-12])n(x,47.6,-16,2.4,.12,.6);
cy(34,.4,2,2.6,4.6,0,'inn');cy(37.4,.4,2,2.6,4.6,0,'inn');n(35.7,4.2,2,3,.25,.25);for(const x of[-22,-18])n(x,.4,4,.2,3.2,.2);n(-20,3.4,4,4.2,.25,.3);n(56,12.3,1,2.2,2.5,.16);n(54.8,12.3,1,.16,2.8,.4);n(57.2,12.3,1,.16,2.8,.4);n(56,15,1,2.6,.16,.4);
