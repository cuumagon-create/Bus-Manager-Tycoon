import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createTerminalWorld } from './world-upgrade.js';
import { getSeatCapacity, INITIAL_BIG_BUS_AKAP } from './fleet-catalog.js';

// --- Bus Manager Tycoon: upgraded Indonesian terminal scene ---
const canvas = document.querySelector('#busScene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#10251f');
scene.fog = new THREE.Fog('#10251f', 34, 100);
const camera = new THREE.PerspectiveCamera(39, 1, .1, 180);
camera.position.set(10, 6.2, 12.5);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
// Image-based lighting: a procedural HDR-like sky reflection gives coach paint,
// glass and metal trim believable highlights without a heavyweight HDR download.
const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;
const envCtx=envCanvas.getContext('2d');
const skyGradient=envCtx.createLinearGradient(0,0,0,512);
skyGradient.addColorStop(0,'#35566b');skyGradient.addColorStop(.42,'#9ab6bd');
skyGradient.addColorStop(.58,'#d8c9a7');skyGradient.addColorStop(1,'#5b6257');
envCtx.fillStyle=skyGradient;envCtx.fillRect(0,0,1024,512);
for(let i=0;i<18;i++){
 const x=(i*173+61)%1024,y=65+(i%5)*35;
 const cloud=envCtx.createRadialGradient(x,y,4,x,y,65+(i%3)*18);
 cloud.addColorStop(0,'rgba(255,255,255,.25)');cloud.addColorStop(1,'rgba(255,255,255,0)');
 envCtx.fillStyle=cloud;envCtx.fillRect(x-90,y-50,180,100);
}
const sunGlow=envCtx.createRadialGradient(730,145,3,730,145,115);
sunGlow.addColorStop(0,'rgba(255,238,198,.95)');sunGlow.addColorStop(.12,'rgba(255,229,176,.35)');sunGlow.addColorStop(1,'rgba(255,229,176,0)');
envCtx.fillStyle=sunGlow;envCtx.fillRect(600,20,260,250);
const environment=new THREE.CanvasTexture(envCanvas);
environment.mapping=THREE.EquirectangularReflectionMapping;
environment.colorSpace=THREE.SRGBColorSpace;
scene.environment=environment;
// Fine asphalt grain and subtle aggregate variation, generated locally for fast loading.
const asphaltCanvas=document.createElement('canvas');asphaltCanvas.width=512;asphaltCanvas.height=512;
const asphaltCtx=asphaltCanvas.getContext('2d');
asphaltCtx.fillStyle='#343a38';asphaltCtx.fillRect(0,0,512,512);
for(let i=0;i<24000;i++){
 const v=70+Math.floor(Math.random()*70);asphaltCtx.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.18)+')';
 const size=Math.random()*2.1+.25;asphaltCtx.fillRect(Math.random()*512,Math.random()*512,size,size);
}
const asphaltTexture=new THREE.CanvasTexture(asphaltCanvas);
asphaltTexture.wrapS=asphaltTexture.wrapT=THREE.RepeatWrapping;
asphaltTexture.repeat.set(18,18);asphaltTexture.colorSpace=THREE.SRGBColorSpace;
asphaltTexture.anisotropy=4;
scene.add(new THREE.HemisphereLight(0xd9eee7, 0x263329, 1.8));
const sun = new THREE.DirectionalLight(0xffe5bd, 3.0);
sun.position.set(12, 20, 10); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=4; sun.shadow.camera.left=-28; sun.shadow.camera.right=28; sun.shadow.camera.top=28; sun.shadow.camera.bottom=-28;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x86b7d0, .85); fill.position.set(-12,8,-12); scene.add(fill);
const mat=(color,metalness=0,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const box=(parent,w,h,d,material,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
const cylinder=(parent,rt,rb,h,material,x,y,z,segments=16)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;};
const roundedPanel=(parent,w,h,r,material,x,y,z,orientation='side',side=1)=>{
 const shape=new THREE.Shape();
 shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);
 shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
 shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
 shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
 shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,8),material);
 mesh.position.set(x,y,z);
 if(orientation==='side'&&side<0)mesh.rotation.y=Math.PI;
 if(orientation==='front')mesh.rotation.y=Math.PI/2;
 if(orientation==='back')mesh.rotation.y=-Math.PI/2;
 mesh.castShadow=false;parent.add(mesh);return mesh;
};
const curvedSidePanel=(parent,w,h,r,material,x,y,z,side=1)=>{
 const mesh=roundedPanel(parent,w,h,r,material,x,y,z,'side',side);
 const positions=mesh.geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const px=positions.getX(i)/(w*.5),py=positions.getY(i)/(h*.5);
  // Subtle convex glazing follows the rounded coach side instead of sitting
  // as a perfectly flat rectangle on top of the body shell.
  positions.setZ(i,.026*(1-px*px)+.008*(1-py*py));
 }
 positions.needsUpdate=true;
 mesh.geometry.computeVertexNormals();
 return mesh;
};
// Curved, swept coach windscreens: the upper edge sits behind the lower edge,
// following the characteristic rake of modern Indonesian touring coaches.
const curvedWindshield=(parent,w,h,material,x,y,z,direction=1)=>{
 const positions=[],indices=[],nx=12,ny=8;
 for(let iy=0;iy<=ny;iy++){
  const v=iy/ny;
  for(let ix=0;ix<=nx;ix++){
   const u=ix/nx,across=(u-.5)*w;
   const curvature=.11*(1-Math.pow(u*2-1,2));
   positions.push(x-direction*v*.25+curvature,y+(v-.5)*h,z+across);
  }
 }
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
  const a=iy*(nx+1)+ix,b=a+1,c=a+nx+2,d=a+nx+1;
  indices.push(a,b,d,b,c,d);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,material);mesh.material.side=THREE.DoubleSide;
 mesh.castShadow=false;parent.add(mesh);return mesh;
};
const archTrim=(parent,x,y,z,side,radius,material)=>{
 const points=[];
 for(let i=0;i<=24;i++){
  const a=Math.PI*i/24;
  points.push(new THREE.Vector3(x+Math.cos(a)*radius,y+Math.sin(a)*radius,z));
 }
 const curve=new THREE.CatmullRomCurve3(points);
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,32,.045,8,false),material);
 mesh.castShadow=false;parent.add(mesh);return mesh;
};


// Ground, terminal apron and marked bus bays
const groundMaterial=mat(0x293c32,0,.96);groundMaterial.map=asphaltTexture;groundMaterial.roughnessMap=asphaltTexture;groundMaterial.envMapIntensity=.25;
const ground= new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMaterial);
ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);
const asphalt=mat(0x252d2c,0,.94), concrete=mat(0x9a9b8d,0,.92), cream=mat(0xd9cba9,0,.72);
// PBR-style asphalt aggregate with subtle tyre wear and sealed repair patches.
const roadCanvas=document.createElement('canvas');roadCanvas.width=1024;roadCanvas.height=1024;
const roadCtx=roadCanvas.getContext('2d');
roadCtx.fillStyle='#353a38';roadCtx.fillRect(0,0,1024,1024);
for(let i=0;i<42000;i++){
 const shade=62+Math.floor(Math.random()*48),alpha=.08+Math.random()*.18,size=.35+Math.random()*2.1;
 roadCtx.fillStyle='rgba('+shade+','+shade+','+shade+','+alpha+')';
 roadCtx.fillRect(Math.random()*1024,Math.random()*1024,size,size);
}
// Faint longitudinal tyre-polish bands and irregular maintenance seams.
for(const band of [345,382,642,679]){
 const grad=roadCtx.createLinearGradient(0,band-34,0,band+34);
 grad.addColorStop(0,'rgba(10,14,13,0)');
 grad.addColorStop(.5,'rgba(13,17,16,.22)');
 grad.addColorStop(1,'rgba(10,14,13,0)');
 roadCtx.fillStyle=grad;roadCtx.fillRect(0,band-34,1024,68);
}
roadCtx.strokeStyle='rgba(18,23,21,.28)';roadCtx.lineWidth=7;
roadCtx.beginPath();roadCtx.moveTo(80,210);roadCtx.lineTo(430,226);roadCtx.lineTo(610,218);roadCtx.stroke();
roadCtx.beginPath();roadCtx.moveTo(520,815);roadCtx.lineTo(780,802);roadCtx.lineTo(950,808);roadCtx.stroke();
const roadTexture=new THREE.CanvasTexture(roadCanvas);
roadTexture.wrapS=roadTexture.wrapT=THREE.RepeatWrapping;
roadTexture.repeat.set(1,1);roadTexture.colorSpace=THREE.SRGBColorSpace;roadTexture.anisotropy=4;
asphalt.map=roadTexture;asphalt.roughnessMap=roadTexture;asphalt.needsUpdate=true;
box(scene,54,.12,20,asphalt,0,-.015,-9);
box(scene,33,.16,10,concrete,0,.015,4);
for(let x=-23;x<=23;x+=5){
 box(scene,.12,.025,8,mat(0xe5d6a9),x,.09,-7);
 box(scene,2.1,.025,.12,mat(0xe5d6a9),x,.09,-11);
}
// Terminal building with glass frontage and covered passenger platform
const terminal=new THREE.Group(); scene.add(terminal);
box(terminal,19,3.3,5.2,mat(0xd8c9a7),-6,1.65,-15);
box(terminal,20,.22,6.4,mat(0x18332d,.25,.38),-6,3.35,-13.8);
box(terminal,21,.16,7.2,mat(0x101d1a,.35,.42),-6,3.55,-13.8);
// Deep-framed terminal glazing: six correctly aligned bays, bronze mullions,
 // stone sills and transoms give the frontage a proper architectural rhythm.
const facadeFrame=mat(0x34433d,.62,.32),facadeStone=mat(0xb7a987,.08,.72);
for(let x=-15;x<=0;x+=3){
 const cx=x+1.45;
 box(terminal,.14,2.7,.13,facadeStone,x,1.35,-10.55);
 box(terminal,2.55,2.05,.045,mat(0x28474a,.35,.18),cx,1.55,-10.48);
 // Recessed metal frame sits just proud of the glass.
 box(terminal,.085,2.16,.075,facadeFrame,cx-1.31,1.55,-10.545);
 box(terminal,.085,2.16,.075,facadeFrame,cx+1.31,1.55,-10.545);
 box(terminal,2.7,.085,.075,facadeFrame,cx,2.63,-10.545);
 box(terminal,2.7,.11,.09,facadeStone,cx,.46,-10.55);
 box(terminal,.055,1.98,.065,facadeFrame,cx,1.55,-10.55);
 box(terminal,2.48,.055,.065,facadeFrame,cx,1.48,-10.55);
}
// Continuous granite-look base course and a slim fascia cap anchor the facade.
box(terminal,19.15,.24,.16,facadeStone,-6,.16,-10.59);
box(terminal,19.3,.12,.18,facadeFrame,-6,3.22,-10.56);
box(terminal,4,.72,.12,mat(0x0d211d),-6,2.65,-10.42);
box(terminal,3.7,.07,.05,mat(0xd6ad62,.5,.3),-6,2.25,-10.32);
const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;
const signCtx=signCanvas.getContext('2d');
signCtx.fillStyle='#10251f';signCtx.fillRect(0,0,1024,256);
signCtx.strokeStyle='#d6ad62';signCtx.lineWidth=12;signCtx.strokeRect(14,14,996,228);
signCtx.textAlign='center';signCtx.fillStyle='#f4e5c3';signCtx.font='900 76px Arial';signCtx.fillText('TERMINAL ANTAR KOTA',512,112);
signCtx.fillStyle='#d6ad62';signCtx.font='700 38px Arial';signCtx.fillText('KEPENG TRANS  •  BUS DEPARTURE',512,184);
const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;
const signBoard=new THREE.Mesh(new THREE.PlaneGeometry(3.55,.88),new THREE.MeshBasicMaterial({map:signTexture}));
signBoard.position.set(-6,2.72,-10.22);terminal.add(signBoard);
// Canopy roof, supports, ticket counters
box(terminal,15,.18,5.2,-1===0?cream:mat(0x243b34,.3,.4),-3,3.1,-5.2);
for(let x=-10;x<=4;x+=3.5) box(terminal,.16,3,.16,mat(0xc3b18a),x,1.5,-3.1);
for(let x=-10;x<=1;x+=3.7){box(terminal,2.8,1.05,.55,mat(0x34443d),x,1.0,-9.4);box(terminal,2.65,.08,.6,mat(0xd6ad62),x,1.56,-9.4);}

// Lighting poles and tropical landscaping
const poleMat=mat(0x303c37,.65,.3), leafMat=mat(0x286344), trunkMat=mat(0x79563a);
for(const x of [-22,22]){
 for(const z of [-15,0,12]){
  cylinder(scene,.09,.13,5,poleMat,x,2.5,z,10);
  box(scene,.95,.09,.14,poleMat,x+.35,4.95,z);
  const glow=new THREE.Mesh(new THREE.BoxGeometry(.72,.06,.18),new THREE.MeshBasicMaterial({color:0xffe2a6}));
  glow.position.set(x+.35,4.88,z);scene.add(glow);
 }
}
for(const [x,z] of [[-25,-1],[25,-1],[-24,-22],[25,-22],[-19,12],[19,12]]){
 cylinder(scene,.18,.28,2.5,trunkMat,x,1.15,z,9);
 for(let i=0;i<7;i++){
  const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,2.5,7),leafMat);
  leaf.position.set(x+Math.cos(i*Math.PI/3.5)*.55,2.5,z+Math.sin(i*Math.PI/3.5)*.55);
  leaf.rotation.z=Math.cos(i*Math.PI/3.5)*.75;leaf.rotation.x=Math.sin(i*Math.PI/3.5)*.75;scene.add(leaf);
 }
}
for(let i=0;i<9;i++){
 const hill=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat(i%2?0x315642:0x3b654a));
 hill.scale.set(5,2.8,2.8);hill.position.set(-34+i*8,1.3,-34);scene.add(hill);
}

// Terminal life: passenger silhouettes, luggage, safety bollards and traffic cones.
const passengerShirts=[0x284f75,0x8b4937,0x536b4d,0x6e587f,0xb18a48].map(c=>mat(c,0,.72));
const passengerPants=[0x202b36,0x34312d,0x253d35].map(c=>mat(c,0,.85));
const skinMat=mat(0xb9825f,0,.82),bagMat=mat(0x252b2b,.05,.7);
function createPassenger(x,z,index){
 const person=new THREE.Group();person.position.set(x,0,z);
 const shirt=passengerShirts[index%passengerShirts.length],pants=passengerPants[index%passengerPants.length];
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.43,4,8),shirt);torso.position.y=1.12;torso.castShadow=true;person.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.125,12,10),skinMat);head.position.y=1.53;head.castShadow=true;person.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0x211c19));hair.position.y=1.59;person.add(hair);
 for(const side of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.42,3,6),pants);leg.position.set(side*.085,.48,0);leg.castShadow=true;person.add(leg);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.34,3,6),shirt);arm.position.set(side*.22,1.12,0);arm.rotation.z=side*.12;person.add(arm);
  const shoe=box(person,.13,.07,.22,bagMat,side*.085,.08,.025);
 }
 const luggage=box(person,.34,.42,.24,bagMat,.36,.27,.16);
 luggage.geometry=new THREE.BoxGeometry(.34,.42,.24);
 person.rotation.y=(index%2?Math.PI:0)+.15;
 scene.add(person);return person;
}
[[-4.8,-5.8],[-2.5,-5.95],[.1,-5.75],[2.4,-5.9],[4.5,-5.7]].forEach(([x,z],i)=>createPassenger(x,z,i));
const bollardMat=mat(0xd9d4c5,.15,.5),coneMat=mat(0xe66e2f,0,.55);
for(let x=-9;x<=9;x+=3){
 cylinder(scene,.09,.11,.78,bollardMat,x,.39,-1.1,12);
 cylinder(scene,.12,.12,.12,mat(0xd6ad62),x,.72,-1.1,12);
}
for(const [x,z] of [[-7,1],[7,1],[-7,-3],[7,-3]]){
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.22,.62,12),coneMat);
 cone.position.set(x,.31,z);cone.castShadow=true;scene.add(cone);
 cylinder(scene,.25,.25,.07,mat(0x222927),x,.035,z,12);
}

// --- 0.10.0: more believable Indonesian PO terminal grounds ---
const roadLine=mat(0xe6dfc8,0,.8), curbMat=mat(0xb8b7a9,0,.9), darkGlass=mat(0x183239,.42,.2);
const road=box(scene,58,.1,8,asphalt,0,-.005,15.5);
for(let x=-27;x<=27;x+=6){
 box(scene,2.7,.018,.12,roadLine,x,.055,15.5);
}
for(let x=-23;x<=23;x+=5){
 box(scene,2.2,.02,.16,roadLine,x,.065,11.3);
}
for(let i=0;i<9;i++){
 box(scene,.72,.025,3.6,mat(0xf0eee3),-4+i*.9,.075,8.2);
}
for(const x of [-28,28]){
 box(scene,.45,.3,19,curbMat,x,.08,6.5);
}
box(scene,58,.22,.48,curbMat,0,.04,19.7);
box(scene,58,.22,.48,curbMat,0,.04,10.8);
// Entrance gate and security post.
const gate=new THREE.Group();scene.add(gate);
box(gate,2.8,2.2,2.2,cream,14,1.1,5.6);
box(gate,2.35,1.05,.06,darkGlass,14,1.45,4.47);
box(gate,3.1,.18,2.5,mat(0x18332d,.25,.4),14,2.28,5.6);
box(gate,5.6,.16,.2,mat(0xd6ad62,.45,.3),17.3,2.3,5.6);
cylinder(gate,.09,.09,2.9,mat(0xe9e3d2),17.3,1.45,5.6,12);
const barrier=box(gate,4.1,.12,.16,mat(0xf2eee2),19.2,1.95,5.6);
barrier.rotation.z=-.08;
for(let x=17.5;x<21.2;x+=.55) box(gate,.24,.14,.19,mat(0xd64b35),x,1.96,5.48);
// Diesel island with two dispensers and protective canopy.
const fuel=new THREE.Group();scene.add(fuel);
box(fuel,7,.16,4.4,mat(0x34413a),15,.16,-4.4);
for(const x of [13.2,16.8]){
 box(fuel,.72,1.65,.58,mat(0xe5e0d2),x,1.05,-4.4);
 box(fuel,.58,.42,.08,mat(0x142522),x,1.42,-4.08);
 box(fuel,.12,.9,.1,mat(0xd6ad62,.3,.4),x+.2,.9,-4.03);
}
box(fuel,8,.18,5.1,mat(0x1c332c,.28,.4),15,2.25,-4.4);
for(const x of [11.5,18.5]) box(fuel,.16,2.2,.16,mat(0xc4c9c2,.6,.3),x,1.1,-4.4);
// Workshop facade and service doors.
const workshop=new THREE.Group();scene.add(workshop);
box(workshop,8,3.8,5.2,mat(0x7f8b7e),17,1.9,-14.7);
box(workshop,8.5,.2,5.6,mat(0x243b34,.25,.4),17,3.85,-14.7);
for(const x of [14.5,17,19.5]){
 box(workshop,2.1,2.8,.08,mat(0x263b38),x,1.55,-12.05);
 box(workshop,1.85,.12,.1,mat(0xd6ad62),x,2.88,-11.98);
 for(let y=.55;y<2.6;y+=.48) box(workshop,1.8,.035,.08,mat(0x60736c),x,y,-11.98);
}
// Bus-wash gantry: arch uprights, overhead rail and spray nozzles.
const wash=new THREE.Group();scene.add(wash);
for(const x of [-1.8,1.8]){
 box(wash,.18,3.5,.2,mat(0x8a9a92),x,1.75,-23.5);
 for(let y=.6;y<3.1;y+=.55) cylinder(wash,.045,.045,.36,mat(0x78a9bd),x,y,-23.38,8);
}
box(wash,3.8,.2,.28,mat(0x344d48),0,3.5,-23.5);
for(let x=-1.4;x<=1.4;x+=.7) cylinder(wash,.045,.045,.42,mat(0x78a9bd),x,3.25,-23.5,8);
box(wash,4.6,.12,.55,mat(0xd6ad62,.35,.4),0,3.82,-23.5);
// Destination and facility signs.
function makeFacilitySign(label,x,z){
 const c=document.createElement('canvas');c.width=512;c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle='#10251f';ctx.fillRect(0,0,512,128);
 ctx.strokeStyle='#d6ad62';ctx.lineWidth=7;ctx.strokeRect(6,6,500,116);
 ctx.fillStyle='#f5e9ce';ctx.font='900 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,67);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.78),new THREE.MeshBasicMaterial({map:tex}));
 sign.position.set(x,3.05,z);scene.add(sign);
}
makeFacilitySign('ISI SOLAR',15,-1.75);
makeFacilitySign('BENGKEL & CUCI BUS',17,-11.95);

// Coach construction: separate body, glazing, trim, mirrors, lights, wheels and roof equipment.
const COACH_PROFILES={
 'JETBUS 5 SHD':{roof:3.15,shoulder:2.96,windowY:2.55,windowH:.91,windowW:.78,windowStep:.91,frontTilt:.105,doubleDeck:false},
 'LEGACY SR3':{roof:3.08,shoulder:2.88,windowY:2.52,windowH:.86,windowW:.82,windowStep:.94,frontTilt:.075,doubleDeck:false},
 'AVANTE H8':{roof:3.28,shoulder:3.08,windowY:2.62,windowH:.98,windowW:.86,windowStep:.96,frontTilt:.14,doubleDeck:false},
 'DOUBLE DECKER':{roof:4.18,shoulder:3.96,windowY:2.52,windowH:.82,windowW:.78,windowStep:.91,frontTilt:.12,doubleDeck:true}
};
function createCoach({paint=0xb68d4c,accent=0xf0d18b,position=[1,.02,3],scale=1,lengthScale=1.5,model='JETBUS 5 SHD'}={}){
 const profile=COACH_PROFILES[model]||COACH_PROFILES['JETBUS 5 SHD'];
 const g=new THREE.Group(); scene.add(g);g.position.set(...position);g.scale.set(scale*lengthScale,scale*1.24,scale*1.04);g.userData.model=model;
 if(model==='JETBUS 5 SHD')g.userData.spec=INITIAL_BIG_BUS_AKAP;
 const body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.48,roughness:.235,clearcoat:.88,clearcoatRoughness:.16,envMapIntensity:1.65}), lower=mat(0x202725,.28,.36), luggageDoorMat=mat(0x303936,.32,.4), luggageInsetMat=mat(0x242c29,.18,.48), windowGasket=mat(0x101a1b,.22,.34), glass=new THREE.MeshPhysicalMaterial({color:0x172e35,metalness:.32,roughness:.105,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.35}), rubber=mat(0x080b0b,0,.92), chrome=mat(0xbfc8c1,.82,.2), trim=new THREE.MeshPhysicalMaterial({color:accent,metalness:.66,roughness:.22,clearcoat:.72,clearcoatRoughness:.18,envMapIntensity:1.55});
 const lamp=new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffd27a,emissiveIntensity:1.25});
 // Smooth multi-section coach shell: rounded roof shoulders and tapered front/rear.
 // The ring-based surface removes the flat extruded slab look while staying mobile-friendly.
 // Sculpted coach shell: interpolate longitudinal stations and round each
 // cross-section so the roof shoulders, beltline and lower skirt flow together.
 const shellStations=[
  [-3.92,.78,profile.shoulder-.72,profile.roof-.42],
  [-3.82,.94,profile.shoulder-.28,profile.roof-.16],
  [-3.58,1.075,profile.shoulder-.04,profile.roof-.035],
  [-3.28,1.105,profile.shoulder,profile.roof],
  [2.98,1.105,profile.shoulder,profile.roof],
  [3.36,1.09,profile.shoulder-.025,profile.roof-.025],
  [3.64,1.02,profile.shoulder-.20,profile.roof-.12],
  [3.86,.86,profile.shoulder-.82,profile.roof-.48]
 ];
 const sectionShape=[
  [.60,-.78],[.60,.78],[.67,1],[.82,1],[profile.shoulder-.18,.985],
  [profile.shoulder,.91],[profile.roof-.12,.78],[profile.roof,.56],
  [profile.roof,-.56],[profile.roof-.12,-.78],[profile.shoulder,-.91],
  [profile.shoulder-.18,-.985],[.82,-1],[.67,-1]
 ];
 const stationCurves=sectionShape.map((_,pointIndex)=>new THREE.CatmullRomCurve3(
  shellStations.map(([x,width,shoulder,roof])=>{
   const [y,zRatio]=sectionShape[pointIndex];
   const normalizedY=y===profile.shoulder?shoulder:y===profile.roof?roof:
    y===profile.shoulder-.18?shoulder-.18:y===profile.roof-.12?roof-.12:y;
   return new THREE.Vector3(x,normalizedY,zRatio*width);
  }),false,'catmullrom',.35
 ));
 const longitudinalSegments=36, crossSegments=28;
 const shellPositions=[],shellIndices=[];
 for(let ix=0;ix<=longitudinalSegments;ix++){
  const u=ix/longitudinalSegments;
  const ringPoints=stationCurves.map(curve=>curve.getPoint(u));
  const ringCurve=new THREE.CatmullRomCurve3(ringPoints,true,'catmullrom',.28);
  for(let iz=0;iz<crossSegments;iz++){
   const p=ringCurve.getPoint(iz/crossSegments);
   shellPositions.push(p.x,p.y,p.z);
  }
 }
 for(let ix=0;ix<longitudinalSegments;ix++){
  for(let iz=0;iz<crossSegments;iz++){
   const a=ix*crossSegments+iz,b=ix*crossSegments+(iz+1)%crossSegments;
   const c=(ix+1)*crossSegments+(iz+1)%crossSegments,d=(ix+1)*crossSegments+iz;
   shellIndices.push(a,d,b,b,d,c);
  }
 }
 // Alpha-cut the actual side shell behind passenger glazing. This creates
 // real openings into the cabin instead of opaque painted panels behind glass.
 const windowMaskCanvas=document.createElement('canvas');
 windowMaskCanvas.width=1024;windowMaskCanvas.height=512;
 const maskCtx=windowMaskCanvas.getContext('2d');
 maskCtx.fillStyle='#ffffff';maskCtx.fillRect(0,0,windowMaskCanvas.width,windowMaskCanvas.height);
 maskCtx.globalCompositeOperation='destination-out';
 const maskRect=(x,y,w,h,r=8)=>{
  const px=(x-w/2+4.1)/8.2*windowMaskCanvas.width;
  const py=(4.5-(y+h/2))/4.5*windowMaskCanvas.height;
  const pw=w/8.2*windowMaskCanvas.width,ph=h/4.5*windowMaskCanvas.height;
  maskCtx.beginPath();maskCtx.roundRect(px,py,pw,ph,r);maskCtx.fill();
 };
 for(let x=-3.05;x<=2.45;x+=profile.windowStep)maskRect(x,profile.windowY,profile.windowW+.025,profile.windowH+.025,7);
 // The entrance is a full-height glazed door with two separate leaves.
 maskRect(2.82,2.15,.49,1.46,7);
 maskRect(3.34,2.15,.49,1.46,7);
 if(profile.doubleDeck){
  for(let x=-3.05;x<=2.45;x+=.91)maskRect(x,3.52,.805,.65,7);
 }
 maskCtx.globalCompositeOperation='source-over';
 const windowMaskTexture=new THREE.CanvasTexture(windowMaskCanvas);
 windowMaskTexture.colorSpace=THREE.SRGBColorSpace;
 windowMaskTexture.needsUpdate=true;
 const shellMaterial=body.clone();
 shellMaterial.map=windowMaskTexture;
 shellMaterial.transparent=true;
 shellMaterial.alphaTest=.5;
 shellMaterial.depthWrite=true;
 const shellUvs=[];
 for(let i=0;i<shellPositions.length;i+=3){
  shellUvs.push((shellPositions[i]+4.1)/8.2,shellPositions[i+1]/4.5);
 }
 const shellGeometry=new THREE.BufferGeometry();
 shellGeometry.setAttribute('position',new THREE.Float32BufferAttribute(shellPositions,3));
 shellGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(shellUvs,2));
 shellGeometry.setIndex(shellIndices);shellGeometry.computeVertexNormals();
 const shell=new THREE.Mesh(shellGeometry,shellMaterial);
 shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
 // Visible executive cabin: seat backs, headrests, cushions and centre aisle.
 const seatFabric=mat(0x4b3930,.08,.72),seatPiping=mat(0xc5a36c,.18,.55),cabinFloor=mat(0x282e2c,0,.88);
 box(g,6.25,.08,1.96,cabinFloor,-.05,1.12,0);
 for(let row=0;row<10;row++){
  const x=-2.65+row*.53;
  for(const side of [-1,1]){
   const z=side*.56;
   box(g,.39,.48,.13,seatFabric,x,1.76,z);
   box(g,.40,.12,.40,seatFabric,x-.09,1.48,z);
   box(g,.30,.17,.12,seatPiping,x,2.06,z);
   box(g,.025,.32,.014,seatPiping,x-.13,1.78,z+side*.071);
  }
 }
 // Executive cabin ceiling, warm indirect lighting and overhead luggage racks.
 // Kept low-profile so the fittings remain visible through the passenger glazing.
 const cabinCeiling=mat(0x343a35,.04,.82),rackShell=mat(0x777b70,.34,.58),rackInset=mat(0x1c2522,.18,.58);
 box(g,6.05,.075,1.72,cabinCeiling,-.08,2.76,0);
 for(const side of [-1,1]){
  box(g,5.72,.045,.055,mat(0xe5c58b,.08,.32),-.08,2.69,side*.77);
  box(g,5.82,.075,.28,rackShell,-.08,2.42,side*.86);
  box(g,5.62,.035,.22,rackInset,-.08,2.475,side*.86);
  for(let support=0;support<8;support++){
   const x=-2.72+support*.75;
   const bracket=box(g,.045,.22,.055,chrome,x,2.55,side*.91);
   bracket.rotation.z=-.18;
  }
  // Continuous handrail below the rack and small reading-light housings.
  box(g,5.65,.035,.035,chrome,-.08,2.29,side*.72);
  for(let light=0;light<5;light++){
   const x=-2.35+light*1.12;
   box(g,.22,.025,.07,mat(0xffe0a0,.05,.24),x,2.66,side*.48);
  }
 }
 // Driver cockpit: sculpted dash, instrument binnacle, steering wheel and seat.
 const dashMat=mat(0x202a28,.22,.48),dashTrim=mat(0x87938d,.48,.34);
 box(g,.98,.17,1.92,dashMat,3.04,1.72,0);
 box(g,.68,.22,.72,lower,3.22,1.88,0);
 box(g,.46,.045,.54,dashTrim,3.23,2.015,0);
 // Instrument display and three recessed gauge bezels face the driver.
 const gaugeDark=mat(0x07110f,.12,.42),gaugeGlass=new THREE.MeshPhysicalMaterial({color:0x9bc0b2,emissive:0x315b4a,emissiveIntensity:.42,roughness:.18,metalness:.22});
 box(g,.035,.20,.42,gaugeDark,3.49,1.91,-.36);
 for(const z of [-.48,-.36,-.24]){
  const gauge=new THREE.Mesh(new THREE.CircleGeometry(.043,18),gaugeGlass);
  gauge.rotation.y=Math.PI/2;gauge.position.set(3.512,1.92,z);g.add(gauge);
 }
 // Steering column and thick three-spoke steering wheel.
 const steeringColumn=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.36,12),chrome);
 steeringColumn.rotation.z=Math.PI/2;steeringColumn.position.set(3.28,1.91,-.42);g.add(steeringColumn);
 const steeringWheel=new THREE.Group();
 steeringWheel.position.set(3.105,2.02,-.42);
 steeringWheel.rotation.y=Math.PI/2;
 g.add(steeringWheel);
 const steeringRim=new THREE.Mesh(new THREE.TorusGeometry(.235,.035,10,32),rubber);
 steeringWheel.add(steeringRim);
 const wheelHub=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.065,16),chrome);
 wheelHub.rotation.x=Math.PI/2;
 steeringWheel.add(wheelHub);
 for(const angle of [0,Math.PI*2/3,Math.PI*4/3]){
  const spoke=new THREE.Mesh(new THREE.BoxGeometry(.045,.205,.035),chrome);
  spoke.position.y=.112;
  spoke.rotation.z=angle;
  steeringWheel.add(spoke);
 }
 g.userData.steeringWheel=steeringWheel;
 // Driver seat, headrest, armrests and floor-mounted gear selector.
 box(g,.42,.58,.48,seatFabric,2.63,1.65,-.43);
 box(g,.34,.18,.43,seatFabric,2.53,2.02,-.43);
 box(g,.43,.12,.52,seatFabric,2.82,1.35,-.43);
 for(const z of [-.72,-.14])box(g,.28,.055,.055,seatPiping,2.65,1.78,z);
 // Driver avatar: a seated Indonesian coach captain visible through the windscreen.
 // Separate torso, neck, head, uniform, arms and hands give the cockpit human scale.
 const uniformMat=mat(0x263d36,.04,.78),uniformTrim=mat(0xd6ad62,.28,.48);
 const driverSkin=mat(0xb98262,0,.84),driverHair=mat(0x171b19,0,.92);
 const driverTorso=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.36,4,8),uniformMat);
 driverTorso.position.set(2.72,1.91,-.43);driverTorso.rotation.z=-.08;driverTorso.castShadow=true;g.add(driverTorso);
 const driverNeck=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.13,10),driverSkin);
 driverNeck.position.set(2.79,2.22,-.43);g.add(driverNeck);
 const driverHead=new THREE.Mesh(new THREE.SphereGeometry(.145,16,12),driverSkin);
 driverHead.scale.set(1.02,1.16,.92);driverHead.position.set(2.82,2.39,-.43);driverHead.castShadow=true;g.add(driverHead);
 const driverHairCap=new THREE.Mesh(new THREE.SphereGeometry(.15,16,8,0,Math.PI*2,0,Math.PI*.58),driverHair);
 driverHairCap.position.set(2.82,2.445,-.43);g.add(driverHairCap);
 // A small ear and nose make the side profile read from the passenger-side camera.
 const driverEar=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),driverSkin);
 driverEar.position.set(2.82,2.39,-.575);g.add(driverEar);
 const driverNose=new THREE.Mesh(new THREE.ConeGeometry(.035,.09,8),driverSkin);
 driverNose.rotation.z=-Math.PI/2;driverNose.position.set(2.955,2.365,-.43);g.add(driverNose);
 // Sleeves and forearms connect naturally to the steering wheel at the driver's chest.
 const addDriverLimb=(start,end,radius,material)=>{
  const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),delta=b.clone().sub(a);
  const limb=new THREE.Mesh(new THREE.CapsuleGeometry(radius,Math.max(.04,delta.length()-radius*2),4,8),material);
  limb.position.copy(a).add(b).multiplyScalar(.5);
  limb.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  limb.castShadow=true;g.add(limb);return limb;
 };
 for(const side of [-1,1]){
  const shoulder=[2.78,2.10,-.43+side*.14];
  const elbow=[2.98,2.04,-.43+side*.12];
  const hand=[3.10,2.05,-.43+side*.16];
  addDriverLimb(shoulder,elbow,.064,uniformMat);
  const forearm=addDriverLimb(elbow,hand,.047,driverSkin);
  // The forearm and palm share the steering wheel's pivot, keeping the wrist
  // connected to the rim as the player turns the wheel.
  steeringWheel.attach(forearm);
  const palm=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),driverSkin);
  steeringWheel.add(palm);
  palm.position.set(-side*.16,.03,.005);
 }
 // Uniform collar and shoulder piping add a subtle fleet-driver detail.
 box(g,.16,.055,.16,uniformTrim,2.79,2.115,-.43);
 const epaulette=box(g,.18,.035,.11,uniformTrim,2.73,2.12,-.57);
 epaulette.rotation.z=-.08;
 const gearLever=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.34,10),chrome);
 gearLever.position.set(2.96,1.43,-.08);gearLever.rotation.z=-.22;g.add(gearLever);
 const gearKnob=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),rubber);
 gearKnob.position.set(2.92,1.60,-.08);g.add(gearKnob);
 // Roof-mounted air-conditioning pods and service hatches.
 for(const x of [-1.65,.55]){
  box(g,1.35,.13,.72,mat(0x9ba39b,.45,.52),x,profile.roof+.08,0);
  for(let z=-.22;z<=.23;z+=.15)box(g,.96,.025,.035,lower,x,profile.roof+.155,z);
 }
 for(const x of [-2.8,2.5])box(g,.52,.045,.72,trim,x,profile.roof+.035,0);
 box(g,7.18,.26,2.32,lower,0,.49,0);
 box(g,6.82,.10,2.38,trim,-.05,1.65,0);
 box(g,6.95,.08,2.39,lower,-.05,.78,0);
 // Front/rear caps and large panoramic windscreen
 box(g,.16,1.28,2.2,body,3.72,1.55,0);
 curvedWindshield(g,2.08,profile.doubleDeck?.88:1.08,glass,3.83,2.48,0,1);
 if(profile.doubleDeck)roundedPanel(g,2.08,.68,.12,glass,3.825,3.61,0,'front');
 box(g,.12,.13,2.24,lower,3.82,3.08,0);
 // Illuminated route display, shaped badge and layered front fascia details.
 const destinationCanvas=document.createElement('canvas');
 destinationCanvas.width=512;destinationCanvas.height=128;
 const destinationCtx=destinationCanvas.getContext('2d');
 destinationCtx.fillStyle='#071411';destinationCtx.fillRect(0,0,512,128);
 destinationCtx.fillStyle='#f2d18a';destinationCtx.font='900 48px Arial';
 destinationCtx.textAlign='center';destinationCtx.fillText('SURABAYA  •  MALANG',256,80);
 const destinationTexture=new THREE.CanvasTexture(destinationCanvas);
 destinationTexture.colorSpace=THREE.SRGBColorSpace;
 const destination=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.32),new THREE.MeshBasicMaterial({map:destinationTexture}));
 destination.rotation.y=Math.PI/2;destination.position.set(3.91,2.92,0);g.add(destination);
 box(g,.045,.39,1.72,chrome,3.88,2.92,0);
 const badge=new THREE.Mesh(new THREE.CircleGeometry(.13,24),trim);
 badge.rotation.y=Math.PI/2;badge.position.set(3.91,1.17,0);g.add(badge);
 // Lower fog lamps and sculpted bumper corner inserts.
 for(const z of [-.96,.96]){
  box(g,.10,.12,.22,lamp,3.88,.91,z);
  box(g,.08,.24,.07,chrome,3.89,.78,z);
 }
 // Distinctive upper destination panel and wipers on the front glass.
 box(g,.12,.25,1.58,lower,3.82,3.04,0);
 for(const z of [-.58,.58]){
  const wiper=box(g,.035,.025,.62,chrome,3.835,2.02,z);
  wiper.rotation.x=(z<0?-.08:.08);
 }
 // Recessed rubber perimeter follows the original panoramic front glass.
 // Keep the single glazing layer: duplicate overlapping panes cause z-fighting.
 curvedWindshield(g,2.22,1.07,windowGasket,3.80,2.45,0,1);
 if(profile.doubleDeck)roundedPanel(g,2.18,.78,.10,windowGasket,3.79,3.61,0,'front');
 // Stainless wiper pivots and slim blades sit along the lower windscreen edge.
 for(const z of [-.58,.58]){
  const pivot=new THREE.Mesh(new THREE.CylinderGeometry(.052,.052,.04,16),chrome);
  pivot.rotation.z=Math.PI/2;pivot.position.set(3.875,2.02,z);g.add(pivot);
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.018,.024,.34,8),chrome);
  arm.rotation.x=Math.PI/2;
  arm.position.set(3.88,2.035,z+(z<0?.08:-.08));g.add(arm);
  const blade=box(g,.035,.025,.58,rubber,3.89,2.055,z);
  blade.rotation.x=z<0?-.035:.035;
 }
 // Side passenger windows, pillars, luggage doors and side mirrors
 for(const side of [-1,1]){
  const z=side*1.105;
  for(let x=-3.05;x<=2.45;x+=profile.windowStep){
   curvedSidePanel(g,profile.windowW+.075,profile.windowH+.075,.09,windowGasket,x,profile.windowY,z,side);
   curvedSidePanel(g,profile.windowW,profile.windowH,.075,glass,x,profile.windowY,z+side*.006,side);
   // Four-sided stainless window surround and a narrow lower rain channel.
   box(g,.045,profile.windowH+.11,.055,chrome,x+profile.windowW/2-.02,profile.windowY,z+side*.035);
   box(g,.045,profile.windowH+.11,.055,chrome,x-profile.windowW/2+.02,profile.windowY,z+side*.035);
   box(g,profile.windowW+.035,.035,.055,chrome,x,profile.windowY+profile.windowH/2+.018,z+side*.035);
   box(g,profile.windowW+.035,.035,.055,trim,x,profile.windowY-profile.windowH/2-.018,z+side*.035);
  }
  if(profile.doubleDeck){
   for(let x=-3.05;x<=2.45;x+=.91){
    curvedSidePanel(g,.855,.695,.085,mat(0x101a1b,.22,.34),x,3.52,z,side);
    curvedSidePanel(g,.78,.62,.07,glass,x,3.52,z+side*.006,side);
    box(g,.045,.72,.055,chrome,x+.39,3.52,z+side*.035);
    box(g,.045,.72,.055,chrome,x-.39,3.52,z+side*.035);
    box(g,.815,.035,.055,chrome,x,3.52+.327,z+side*.035);
    box(g,.815,.035,.055,trim,x,3.52-.327,z+side*.035);
   }
   box(g,6.55,.075,.045,trim,-.02,3.02,side*1.12);
  }
  // Full-height two-leaf passenger entrance with black seals, split glazing,
  // stainless vertical rails, grab handle and illuminated boarding step.
  curvedSidePanel(g,1.12,1.62,.075,windowGasket,3.08,2.13,z,side);
  curvedSidePanel(g,.475,1.43,.045,glass,2.82,2.15,z+side*.018,side);
  curvedSidePanel(g,.475,1.43,.045,glass,3.34,2.15,z+side*.018,side);
  box(g,.045,1.52,.055,chrome,2.52,2.13,z+side*.04);
  box(g,.045,1.52,.055,chrome,3.64,2.13,z+side*.04);
  box(g,.035,1.43,.06,lower,3.08,2.15,z+side*.05);
  box(g,.055,.38,.035,chrome,2.93,2.08,z+side*.065);
  box(g,.78,.34,.045,body,2.95,1.45,z);
  box(g,.62,.035,.055,chrome,2.95,1.23,z+side*.03);
  box(g,1.02,.10,.44,lower,3.08,1.08,side*1.14);
  box(g,.82,.025,.36,trim,3.08,1.14,side*1.16);
  for(const stepX of [2.78,3.38]) box(g,.08,.035,.34,chrome,stepX,.96,side*1.15);
  // Aerodynamic touring-coach mirrors: swept support, deep black housing,
  // reflective outer glass and a slim integrated amber repeater.
  const mirrorArm=new THREE.Mesh(new THREE.CylinderGeometry(.032,.045,.48,10),chrome);
  mirrorArm.rotation.x=Math.PI/2;
  mirrorArm.position.set(3.46,2.87,side*1.40);
  g.add(mirrorArm);
  const mirrorBrace=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.28,10),lower);
  mirrorBrace.rotation.set(Math.PI/2,0,-.34);
  mirrorBrace.position.set(3.54,2.91,side*1.48);
  g.add(mirrorBrace);
  roundedPanel(g,.37,.51,.105,lower,3.57,2.99,side*1.60,'side',side);
  const mirrorGlass=new THREE.MeshPhysicalMaterial({color:0x9eb8bb,metalness:.72,roughness:.16,clearcoat:1,clearcoatRoughness:.06});
  roundedPanel(g,.275,.385,.075,mirrorGlass,3.57,3.00,side*1.615,'side',side);
  box(g,.055,.07,.23,mat(0xffa13a,.15,.28),3.57,2.78,side*1.635);
  // side marker lamps
  for(const x of [-2.8,0,2.7]) box(g,.11,.12,.045,lamp,x,.98,side*1.2);
 }
 // Front fascia, grille, headlamps and bumper
 // Sculpted front corner pillars and lower air intake give the coach a layered nose.
 for(const side of [-1,1]){
  const pillar=box(g,.13,.95,.11,body,3.61,2.48,side*.99);
  pillar.rotation.z=-.19;
  box(g,.09,.62,.12,chrome,3.69,2.35,side*1.035);
 }
 box(g,.075,.22,1.86,lower,3.88,1.88,0);
 for(const side of [-1,1]){
  box(g,.055,.035,.55,chrome,3.89,1.79,side*.48);
  box(g,.055,.035,.55,chrome,3.89,1.69,side*.48);
 }
 box(g,.55,.34,.035,lower,3.84,1.18,0);
 for(let z=-.28;z<=.29;z+=.12) box(g,.48,.025,.045,chrome,3.87,1.17,z);
 // Layered front lamp clusters: dark recessed housing, clear lens,
 // separate projector optics and amber turn-signal strip.
 const headlampHousing=mat(0x111b1b,.38,.28);
 const projectorLens=new THREE.MeshPhysicalMaterial({color:0xe7f0e9,metalness:.12,roughness:.08,transmission:.12,clearcoat:1});
 const amberLens=new THREE.MeshPhysicalMaterial({color:0xff9a32,metalness:.18,roughness:.16,clearcoat:1});
 for(const side of [-1,1]){
  const z=side*.78;
  box(g,.105,.30,.48,headlampHousing,3.865,1.57,z);
  roundedPanel(g,.43,.245,.065,projectorLens,3.925,1.58,z,'front');
  for(const offset of [-.115,.115]){
   const optic=new THREE.Mesh(new THREE.CircleGeometry(.067,20),lamp);
   optic.rotation.y=Math.PI/2;optic.position.set(3.932,1.58,z+offset);g.add(optic);
   const reflector=new THREE.Mesh(new THREE.TorusGeometry(.074,.012,6,20),chrome);
   reflector.rotation.y=Math.PI/2;reflector.position.set(3.938,1.58,z+offset);g.add(reflector);
  }
  roundedPanel(g,.39,.055,.02,amberLens,3.93,1.405,z,'front');
  box(g,.10,.12,.36,mat(0x8a2420),3.86,1.27,z);
 }
 box(g,.18,.16,2.45,chrome,3.82,.72,0);

 // Front registration plate and recessed lower intake finish the coach nose.
 const frontIntake=mat(0x0b1111,.28,.5);
 const frontIntakeFrame=mat(0x89938c,.72,.28);
 box(g,.035,.245,.66,frontIntake,3.925,1.18,0);
 for(const y of [1.055,1.305]) box(g,.045,.025,.72,frontIntakeFrame,3.94,y,0);
 for(const z of [-.34,.34]) box(g,.045,.27,.025,frontIntakeFrame,3.94,1.18,z);
 for(let y=1.09;y<=1.27;y+=.045) box(g,.055,.014,.59,chrome,3.95,y,0);
 // Deep vertical radiator vanes sit behind the horizontal grille bars.
 // The alternating dark fins create visible depth without a heavy mesh texture.
 for(let z=-.255;z<=.256;z+=.064){
  box(g,.035,.205,.018,mat(0x111817,.22,.58),3.918,1.18,z);
 }
 // Wrap-around bumper end caps and corner rub strips soften the flat front edge.
 for(const side of [-1,1]){
  const bumperCap=roundedPanel(g,.32,.19,.095,lower,3.79,.72,side*1.12,'front',side);
  const bumperRub=roundedPanel(g,.22,.055,.045,chrome,3.80,.72,side*1.14,'front',side);
 }
 const frontPlateCanvas=document.createElement('canvas');
 frontPlateCanvas.width=512;frontPlateCanvas.height=144;
 const frontPlateCtx=frontPlateCanvas.getContext('2d');
 frontPlateCtx.fillStyle='#e8e9e1';frontPlateCtx.fillRect(0,0,512,144);
 frontPlateCtx.strokeStyle='#171d1b';frontPlateCtx.lineWidth=10;frontPlateCtx.strokeRect(5,5,502,134);
 frontPlateCtx.fillStyle='#101513';frontPlateCtx.font='900 78px Arial';frontPlateCtx.textAlign='center';
 frontPlateCtx.fillText('W 7012 KT',256,99);
 const frontPlateTexture=new THREE.CanvasTexture(frontPlateCanvas);
 frontPlateTexture.colorSpace=THREE.SRGBColorSpace;
 const frontPlate=new THREE.Mesh(new THREE.PlaneGeometry(.62,.175),new THREE.MeshBasicMaterial({map:frontPlateTexture}));
 frontPlate.rotation.y=Math.PI/2;frontPlate.position.set(3.965,.78,0);g.add(frontPlate);
 // Stainless registration-plate lamps and bumper corner rubbers.
 for(const z of [-.39,.39]){
  box(g,.045,.055,.055,chrome,3.94,.895,z);
  box(g,.06,.12,.075,lower,3.91,.65,z*2.35);
 }

 // Rear coach fascia: panoramic rear glass, demister lines, service grille,
 // layered LED tail lamps, registration plate and full-width impact bumper.
 const rearGasket=mat(0x101819,.18,.38);
 const rearGlass=new THREE.MeshPhysicalMaterial({color:0x152b31,metalness:.28,roughness:.12,clearcoat:1,clearcoatRoughness:.06,side:THREE.DoubleSide});
 roundedPanel(g,1.72,1.02,.11,rearGasket,-3.91,2.62,0,'back');
 roundedPanel(g,1.58,.88,.085,rearGlass,-3.935,2.62,0,'back');
 for(let y=2.24;y<=2.98;y+=.105) box(g,.018,.012,1.48,mat(0x82918e,.45,.42),-3.951,y,0);
 box(g,.045,.055,1.84,chrome,-3.945,2.045,0);
 // Ventilation slats are recessed into the lower engine-service door.
 roundedPanel(g,1.62,.63,.075,lower,-3.92,1.48,0,'back');
 for(let y=1.23;y<=1.75;y+=.105){
  box(g,.035,.026,1.38,chrome,-3.95,y,0);
 }
 const redLens=new THREE.MeshPhysicalMaterial({color:0x9d171c,emissive:0x4a0508,emissiveIntensity:.22,roughness:.22,clearcoat:1});
 const rearAmberLens=new THREE.MeshPhysicalMaterial({color:0xff8a22,emissive:0x5a2100,emissiveIntensity:.18,roughness:.2,clearcoat:1});
 const reverseLens=new THREE.MeshPhysicalMaterial({color:0xdce8df,emissive:0x27332d,emissiveIntensity:.08,roughness:.16,clearcoat:1});
 for(const z of [-.94,.94]){
  box(g,.075,.78,.34,lower,-3.945,1.63,z);
  for(const [y,h,material] of [[1.88,.18,redLens],[1.64,.16,rearAmberLens],[1.42,.14,redLens],[1.22,.12,reverseLens]]){
   roundedPanel(g,.24,h,.035,material,-3.99,y,z,'back');
  }
  box(g,.035,.82,.39,chrome,-3.955,1.63,z);
 }
 box(g,.045,.11,1.68,trim,-3.96,.99,0);
 box(g,.12,.24,2.38,lower,-3.89,.61,0);
 box(g,.08,.055,2.25,chrome,-3.96,.72,0);
 // Rear company name and illuminated route/registration panels.
 const rearTextCanvas=document.createElement('canvas');
 rearTextCanvas.width=768;rearTextCanvas.height=192;
 const rearTextCtx=rearTextCanvas.getContext('2d');
 rearTextCtx.fillStyle='#101b18';rearTextCtx.fillRect(0,0,768,192);
 rearTextCtx.strokeStyle='#d6ad62';rearTextCtx.lineWidth=8;rearTextCtx.strokeRect(8,8,752,176);
 rearTextCtx.textAlign='center';rearTextCtx.fillStyle='#f3e4c2';
 rearTextCtx.font='900 58px Arial';rearTextCtx.fillText('KEPENG TRANS',384,82);
 rearTextCtx.fillStyle='#d6ad62';rearTextCtx.font='700 30px Arial';
 rearTextCtx.fillText('SURABAYA  •  MALANG',384,139);
 const rearTextTexture=new THREE.CanvasTexture(rearTextCanvas);
 rearTextTexture.colorSpace=THREE.SRGBColorSpace;
 const rearBrand=new THREE.Mesh(new THREE.PlaneGeometry(1.16,.29),new THREE.MeshBasicMaterial({map:rearTextTexture}));
 rearBrand.rotation.y=-Math.PI/2;rearBrand.position.set(-3.982,2.045,0);g.add(rearBrand);
 const plateCanvas=document.createElement('canvas');
 plateCanvas.width=512;plateCanvas.height=160;
 const plateCtx=plateCanvas.getContext('2d');
 plateCtx.fillStyle='#e6e6df';plateCtx.fillRect(0,0,512,160);
 plateCtx.strokeStyle='#171d1b';plateCtx.lineWidth=12;plateCtx.strokeRect(6,6,500,148);
 plateCtx.fillStyle='#111';plateCtx.font='900 82px Arial';plateCtx.textAlign='center';
 plateCtx.fillText('W 7012 KT',256,105);
 const plateTexture=new THREE.CanvasTexture(plateCanvas);
 plateTexture.colorSpace=THREE.SRGBColorSpace;
 const plate=new THREE.Mesh(new THREE.PlaneGeometry(.58,.18),new THREE.MeshBasicMaterial({map:plateTexture}));
 plate.rotation.y=-Math.PI/2;plate.position.set(-3.995,.91,0);g.add(plate);
 // Wheel assemblies: tire, rim, hub and lug nuts share one pivot so the
 // complete wheel rotates together instead of leaving a stationary hub.
 const wheelAssemblies=[];
 // Shared tyre and brake details keep the six-wheel coach readable without
 // multiplying unique geometry or materials on mobile devices.
 const treadBlockGeometry=new THREE.BoxGeometry(.15,.055,.255);
 const rimVentGeometry=new THREE.BoxGeometry(.045,.095,.018);
 const ventMat=mat(0x111817,.28,.46);
 const brakeDiscMat=mat(0x737c78,.78,.34);
 const brakeDiscGeometry=new THREE.TorusGeometry(.305,.018,6,32);
 const caliperMat=mat(0x9b3c2d,.38,.42);
 for(const x of [-2.75,-1.75,2.75]){
  for(const side of [-1,1]){
   const z=side*1.19;
   archTrim(g,x,.55,side*1.215,side,.58,trim);
   const wheel=new THREE.Group();
   wheel.position.set(x,.55,z);g.add(wheel);wheelAssemblies.push(wheel);
   const tire=new THREE.Mesh(new THREE.CylinderGeometry(.49,.49,.24,32),rubber);
   tire.rotation.x=Math.PI/2;tire.castShadow=true;wheel.add(tire);
   // Individual shoulder tread blocks wrap around the tyre circumference.
   for(let tread=0;tread<18;tread++){
    const angle=tread*Math.PI*2/18;
    const block=new THREE.Mesh(treadBlockGeometry,rubber);
    block.position.set(Math.cos(angle)*.487,Math.sin(angle)*.487,0);
    block.rotation.z=angle+Math.PI/2;wheel.add(block);
   }
   const brakeDisc=new THREE.Mesh(brakeDiscGeometry,brakeDiscMat);
   brakeDisc.position.z=side*.132;wheel.add(brakeDisc);
   const caliper=box(wheel,.12,.25,.065,caliperMat,.31,-.04,side*.145);
   caliper.rotation.z=-.28;
   const sidewall=new THREE.Mesh(new THREE.TorusGeometry(.405,.022,6,32),mat(0x171b1a,0,.82));
   sidewall.position.z=side*.126;wheel.add(sidewall);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.255,24),chrome);
   hub.rotation.x=Math.PI/2;hub.position.z=side*.012;wheel.add(hub);
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.27,16),trim);
   cap.rotation.x=Math.PI/2;cap.position.z=side*.02;wheel.add(cap);
   // Dark radial cooling apertures make the alloy wheel read as a real rim.
   for(let vent=0;vent<8;vent++){
    const angle=vent*Math.PI/4;
    const slot=new THREE.Mesh(rimVentGeometry,ventMat);
    slot.position.set(Math.cos(angle)*.185,Math.sin(angle)*.185,side*.151);
    slot.rotation.z=angle+Math.PI/2;wheel.add(slot);
   }
   const rimRing=new THREE.Mesh(new THREE.TorusGeometry(.19,.018,6,24),trim);
   rimRing.position.z=side*.137;wheel.add(rimRing);
   for(let bolt=0;bolt<8;bolt++){
    const a=bolt*Math.PI/4;
    const stud=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),chrome);
    stud.position.set(Math.cos(a)*.145,Math.sin(a)*.145,side*.15);wheel.add(stud);
   }
   const arch=new THREE.Mesh(new THREE.TorusGeometry(.52,.055,8,24,Math.PI),lower);
   arch.rotation.z=Math.PI;arch.position.set(x,.55,side*1.205);g.add(arch);
   // Thin stainless wheel-arch lip and evenly spaced fixing points.
   const archLip=new THREE.Mesh(new THREE.TorusGeometry(.565,.018,6,32,Math.PI),chrome);
   archLip.rotation.z=Math.PI;archLip.position.set(x,.55,side*1.222);g.add(archLip);
   for(let bolt=0;bolt<=8;bolt++){
    const a=Math.PI+(Math.PI*bolt/8);
    const rivet=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),chrome);
    rivet.position.set(x+Math.cos(a)*.565,.55+Math.sin(a)*.565,side*1.232);g.add(rivet);
   }
   // Flexible rear-edge mud flap with a reflective safety strip.
   const flap=box(g,.13,.48,.42,rubber,x-.54,.31,side*1.16);
   flap.rotation.z=-.045;
   box(g,.025,.075,.34,mat(0xd6ad62,.25,.42),x-.55,.14,side*1.18);
   box(g,.055,.075,.16,chrome,x-.53,.57,side*1.19);
  }
 }
 // Roof fairings, detailed HVAC pods, condenser grilles and antenna.
 const roofY=profile.roof+.06;
 box(g,6.3,.12,1.95,lower,-.15,roofY,0);
 const acShell=mat(0xc6c8bd,.42,.4),acInset=mat(0x303b38,.28,.48),acGrille=mat(0x8e9a94,.62,.34);
 const fanBladeMat=mat(0x596660,.48,.38);
 const fanDiscGeometry=new THREE.CircleGeometry(.205,20);
 const fanRingGeometry=new THREE.TorusGeometry(.215,.018,6,24);
 for(const x of [-1.5,0,1.35]){
  box(g,.98,.25,.78,acShell,x,roofY+.19,0);
  roundedPanel(g,.78,.17,.055,acInset,x,roofY+.20,.397,'side',1);
  roundedPanel(g,.78,.17,.055,acInset,x,roofY+.20,-.397,'side',-1);
  for(const side of [-1,1]){
   for(let k=-3;k<=3;k++) box(g,.018,.12,.018,acGrille,x+k*.105,roofY+.20,side*.412);
  }
  const fan=new THREE.Mesh(fanDiscGeometry,acInset);
  fan.rotation.x=-Math.PI/2;fan.position.set(x,roofY+.322,0);g.add(fan);
  const fanRing=new THREE.Mesh(fanRingGeometry,chrome);
  fanRing.rotation.x=-Math.PI/2;fanRing.position.set(x,roofY+.326,0);g.add(fanRing);
  for(let blade=0;blade<4;blade++){
   const a=blade*Math.PI/2;
   const vane=box(g,.25,.018,.055,fanBladeMat,x+Math.cos(a)*.07,roofY+.335,Math.sin(a)*.07);
   vane.rotation.y=-a;
  }
 }
 cylinder(g,.025,.025,.5,chrome,-2.9,roofY+.36,.35,8);
 // Gold livery, luggage-bay seams and readable company branding on both sides.
 const brandCanvas=document.createElement('canvas');
 brandCanvas.width=1024;brandCanvas.height=128;
 const brandCtx=brandCanvas.getContext('2d');
 brandCtx.clearRect(0,0,1024,128);
 brandCtx.textAlign='center';brandCtx.textBaseline='middle';
 brandCtx.fillStyle='#f6e8c7';brandCtx.font='900 66px Arial';
 brandCtx.shadowColor='#101710';brandCtx.shadowBlur=8;
 brandCtx.fillText('KEPENG TRANS',512,52);
 brandCtx.shadowBlur=0;brandCtx.fillStyle='#e5bd70';
 brandCtx.font='700 23px Arial';brandCtx.fillText('INDONESIAN COACH  •  EXECUTIVE CLASS',512,101);
 const brandTexture=new THREE.CanvasTexture(brandCanvas);
 brandTexture.colorSpace=THREE.SRGBColorSpace;brandTexture.anisotropy=4;
 const brandMaterial=new THREE.MeshBasicMaterial({map:brandTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 for(const side of [-1,1]){
  box(g,5.9,.18,.035,trim,-.05,1.42,side*1.19);
  box(g,5.6,.045,.04,chrome,-.1,1.27,side*1.2);
  box(g,6.1,.16,.04,lower,-.05,.83,side*1.19);
  // Individually modelled underfloor luggage-bay doors: recessed faces,
  // rounded perimeter seals, stainless catches and visible hinge details.
  const luggageBays=[[-.72,1.28],[.72,1.28],[2.02,.72]];
  for(const [x,width] of luggageBays){
   curvedSidePanel(g,width,.48,.055,luggageDoorMat,x,.99,side*1.205,side);
   curvedSidePanel(g,width-.105,.375,.04,luggageInsetMat,x,.99,side*1.218,side);
   box(g,.19,.035,.026,chrome,x+width*.27,1.105,side*1.235);
   box(g,.13,.025,.025,trim,x+width*.27,1.105,side*1.252);
   for(const hingeX of [x-width*.34,x+width*.34]){
    box(g,.045,.105,.025,chrome,hingeX,.99,side*1.238);
    box(g,.06,.025,.03,lower,hingeX,.99,side*1.255);
   }
   box(g,.025,.42,.035,lower,x-width/2,.99,side*1.225);
   box(g,.025,.42,.035,lower,x+width/2,.99,side*1.225);
  }
  // Rear-side engine cooling intake: recessed mesh, horizontal vanes and service fasteners.
  curvedSidePanel(g,.72,.43,.055,lower,-3.22,1.48,side*1.205,side);
  curvedSidePanel(g,.61,.32,.035,luggageInsetMat,-3.22,1.48,side*1.222,side);
  for(let ventY=1.36;ventY<=1.60;ventY+=.06){
   box(g,.56,.018,.035,chrome,-3.22,ventY,side*1.245);
  }
  for(const ventX of [-3.52,-2.92]){
   for(const ventY of [1.31,1.65]){
    const fastener=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.018,10),chrome);
    fastener.rotation.x=Math.PI/2;fastener.position.set(ventX,ventY,side*1.25);g.add(fastener);
   }
  }
  // Continuous lower skirt, polished rub strip and amber side reflectors.
  box(g,5.7,.035,.035,mat(0xf0d38d,.25,.35),-.05,.68,side*1.22);
  for(const x of [-3.05,-1.48,.05,1.55,2.95]){
   const marker=new THREE.Mesh(new THREE.BoxGeometry(.16,.055,.035),new THREE.MeshStandardMaterial({color:0xffa23c,emissive:0xff7b20,emissiveIntensity:.18,roughness:.3}));
   marker.position.set(x,.82,side*1.235);g.add(marker);
  }
  const brand=new THREE.Mesh(new THREE.PlaneGeometry(2.65,.34),brandMaterial);
  brand.position.set(-.12,1.88,side*1.112);
  if(side<0)brand.rotation.y=Math.PI;
  g.add(brand);
 }
 g.userData.wheels=wheelAssemblies;
 return g;
}
const bus=createCoach({paint:0xb68d4c,accent:0xe5bd70,position:[1,.02,3.2],scale:1,model:'JETBUS 5 SHD'});
bus.rotation.y=-.22;
// Coach lighting and signalling hardware for the driving mode.
const headlightBeams=[];
for(const side of [-1,1]){
 const beam=new THREE.SpotLight(0xffe7b3,0,34,Math.PI/8,.42,1.4);
 beam.position.set(3.82,1.52,side*.78);
 beam.target.position.set(17,.3,side*1.4);
 bus.add(beam);bus.add(beam.target);headlightBeams.push(beam);
}
const indicatorMaterial=new THREE.MeshStandardMaterial({color:0xff8a28,emissive:0xff6a12,emissiveIntensity:0,roughness:.35});
const indicatorLamps=[];
for(const x of [3.9,-3.92])for(const side of [-1,1]){
 const lampMesh=new THREE.Mesh(new THREE.BoxGeometry(.1,.13,.22),indicatorMaterial.clone());
 lampMesh.position.set(x,1.62,side*.96);bus.add(lampMesh);indicatorLamps.push({mesh:lampMesh,side});
}
// Side repeater lamps sit on the coach beltline and share the turn-signal cadence.
for(const x of [2.35,-2.85])for(const side of [-1,1]){
 const repeater=new THREE.Mesh(new THREE.BoxGeometry(.075,.12,.035),indicatorMaterial.clone());
 repeater.position.set(x,1.69,side*1.125);
 bus.add(repeater);indicatorLamps.push({mesh:repeater,side});
}
const vehicleLights={headlights:false,indicator:'off'};
 // Rear lighting is driven by the same brake and gear state as the touch controls.
 const brakeLampMaterial=new THREE.MeshStandardMaterial({color:0x9d171c,emissive:0xff1717,emissiveIntensity:.16,roughness:.24});
 const reverseLampMaterial=new THREE.MeshStandardMaterial({color:0xe8eee5,emissive:0xd9f4ff,emissiveIntensity:.08,roughness:.2});
 const brakeLamps=[],reverseLamps=[];
 for(const side of [-1,1]){
  const brakeLamp=new THREE.Mesh(new THREE.BoxGeometry(.035,.095,.19),brakeLampMaterial.clone());
  brakeLamp.position.set(-4.035,1.42,side*.94);bus.add(brakeLamp);brakeLamps.push(brakeLamp);
  const reverseLamp=new THREE.Mesh(new THREE.BoxGeometry(.035,.075,.14),reverseLampMaterial.clone());
  reverseLamp.position.set(-4.04,1.22,side*.94);bus.add(reverseLamp);reverseLamps.push(reverseLamp);
 }
// Hybrid driving: direct control of the lead coach.
const driveState={active:false,forward:false,reverse:false,brake:false,handbrake:false,steer:0,speed:0};
// Adjustable third-person chase camera for mobile driving.
const driveCamera={distance:16,height:7.4,yaw:0};
function driveCameraOffset(){return new THREE.Vector3(-driveCamera.distance,driveCamera.height,driveCamera.distance*.43).applyAxisAngle(new THREE.Vector3(0,1,0),bus.rotation.y+driveCamera.yaw);}
const driveHud=document.querySelector('#driveHud');
const driveToggle=document.querySelector('#driveModeToggle');
const driveSpeed=document.querySelector('#driveSpeed');
const reverseToggle=document.querySelector('#driveReverse');
function updateGearButton(){reverseToggle.textContent=driveState.reverse?'GIGI R · MUNDUR':'GIGI D · MAJU';reverseToggle.setAttribute('aria-pressed',String(driveState.reverse));reverseToggle.classList.toggle('selected',driveState.reverse);}
reverseToggle.addEventListener('click',()=>{driveState.reverse=!driveState.reverse;driveState.forward=false;updateGearButton();});
updateGearButton();
const lightsButton=document.querySelector('#driveLights');
const leftIndicatorButton=document.querySelector('#driveIndicatorLeft');
const rightIndicatorButton=document.querySelector('#driveIndicatorRight');
lightsButton.addEventListener('click',()=>{
 vehicleLights.headlights=!vehicleLights.headlights;
 headlightBeams.forEach(light=>light.intensity=vehicleLights.headlights?3.2:0);
 lightsButton.setAttribute('aria-pressed',String(vehicleLights.headlights));
 lightsButton.classList.toggle('selected',vehicleLights.headlights);
});
function setIndicator(mode){
 vehicleLights.indicator=vehicleLights.indicator===mode?'off':mode;
 leftIndicatorButton.setAttribute('aria-pressed',String(vehicleLights.indicator==='left'));
 rightIndicatorButton.setAttribute('aria-pressed',String(vehicleLights.indicator==='right'));
 leftIndicatorButton.classList.toggle('selected',vehicleLights.indicator==='left');
 rightIndicatorButton.classList.toggle('selected',vehicleLights.indicator==='right');
}
leftIndicatorButton.addEventListener('click',()=>setIndicator('left'));
rightIndicatorButton.addEventListener('click',()=>setIndicator('right'));
// A short two-tone horn cue; browser audio starts only after the player's tap.
let hornContext=null;
document.querySelector('#driveHorn').addEventListener('pointerdown',()=>{
 try{
  hornContext=hornContext||new (window.AudioContext||window.webkitAudioContext)();
  if(hornContext.state==='suspended')hornContext.resume();
  const now=hornContext.currentTime;
  [392,494].forEach((frequency,index)=>{
   const oscillator=hornContext.createOscillator(),gain=hornContext.createGain();
   oscillator.type='sawtooth';oscillator.frequency.value=frequency;
   gain.gain.setValueAtTime(.0001,now+index*.055);
   gain.gain.exponentialRampToValueAtTime(.055,now+index*.055+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,now+.42);
   oscillator.connect(gain);gain.connect(hornContext.destination);
   oscillator.start(now+index*.055);oscillator.stop(now+.44);
  });
 }catch(error){console.warn('Horn audio unavailable',error);}
});
function setDriveMode(active){
 driveState.active=active;
 document.body.classList.toggle('driving-mode',active);
 driveHud.classList.toggle('active',active);
 driveHud.setAttribute('aria-hidden',String(!active));
 driveToggle.textContent=active?'MODE MENGEMUDI':'MODE MANAJEMEN';
 driveToggle.setAttribute('aria-pressed',String(active));
 if(active){controls.enabled=false;driveCamera.distance=16;driveCamera.height=7.4;driveCamera.yaw=0;controls.target.copy(bus.position).add(new THREE.Vector3(0,1.55,0));camera.position.copy(bus.position).add(driveCameraOffset());}
 else{controls.enabled=true;driveState.forward=false;driveState.reverse=false;driveState.brake=false;driveState.handbrake=false;driveState.steer=0;driveState.speed=0;updateGearButton();joystickKnob.style.transform='translate(0px, 0px)';driveSpeed.textContent='0';}
 // Re-measure after the full-screen layout transition so the 3D viewport
 // uses the entire safe-area-aware mobile display.
 requestAnimationFrame(()=>{resize();});
}
driveToggle.addEventListener('click',()=>setDriveMode(!driveState.active));
document.querySelector('#driveExit').addEventListener('click',()=>setDriveMode(false));
// Dedicated touch-friendly camera controls: zoom and rotate without interrupting driving.
document.querySelector('#cameraZoomOut').addEventListener('click',()=>{driveCamera.distance=THREE.MathUtils.clamp(driveCamera.distance+2,10,27);});
document.querySelector('#cameraZoomIn').addEventListener('click',()=>{driveCamera.distance=THREE.MathUtils.clamp(driveCamera.distance-2,10,27);});
document.querySelector('#cameraRotateLeft').addEventListener('click',()=>{driveCamera.yaw-=.28;});
document.querySelector('#cameraRotateRight').addEventListener('click',()=>{driveCamera.yaw+=.28;});
// Drag directly on the 3D view to orbit the chase camera; vertical drag adjusts its height.
const cameraPointers=new Map();
let cameraLastX=0,cameraLastY=0,cameraPinchDistance=0;
const pointerDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
canvas.addEventListener('pointerdown',e=>{
 if(!driveState.active||e.target!==canvas)return;
 canvas.setPointerCapture(e.pointerId);
 cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cameraPointers.size===1){cameraLastX=e.clientX;cameraLastY=e.clientY;}
 if(cameraPointers.size===2){const pts=[...cameraPointers.values()];cameraPinchDistance=pointerDistance(pts[0],pts[1]);}
});
canvas.addEventListener('pointermove',e=>{
 if(!cameraPointers.has(e.pointerId))return;
 const previous=cameraPointers.get(e.pointerId);
 cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cameraPointers.size>=2){
  const pts=[...cameraPointers.values()],nextDistance=pointerDistance(pts[0],pts[1]);
  if(cameraPinchDistance>0)driveCamera.distance=THREE.MathUtils.clamp(driveCamera.distance+(cameraPinchDistance-nextDistance)*.045,10,27);
  cameraPinchDistance=nextDistance;
 }else{
  const dx=e.clientX-cameraLastX,dy=e.clientY-cameraLastY;
  cameraLastX=e.clientX;cameraLastY=e.clientY;
  driveCamera.yaw+=dx*.006;
  driveCamera.height=THREE.MathUtils.clamp(driveCamera.height-dy*.035,3.8,11);
 }
});
function releaseCameraPointer(e){
 cameraPointers.delete(e.pointerId);
 if(cameraPointers.size===1){const p=[...cameraPointers.values()][0];cameraLastX=p.x;cameraLastY=p.y;}
 if(cameraPointers.size<2)cameraPinchDistance=0;
}
canvas.addEventListener('pointerup',releaseCameraPointer);canvas.addEventListener('pointercancel',releaseCameraPointer);
document.querySelector('#cameraReset').addEventListener('click',()=>{
 driveCamera.distance=16;driveCamera.height=7.4;driveCamera.yaw=0;
});
// Mobile analog steering; desktop keyboard steering shares the same input state.
const joystick=document.querySelector('#driveJoystick');
const joystickKnob=document.querySelector('#driveJoystickKnob');
let joystickPointer=null, joystickSteer=0;
const driveKeys=new Set();
function moveJoystick(e){
 const ring=joystick.querySelector('.joystick-ring');
 const rect=ring.getBoundingClientRect(), knobRect=joystickKnob.getBoundingClientRect();
 const center=rect.left+rect.width/2;
 const radius=Math.max(1,(Math.min(rect.width,rect.height)-knobRect.width)/2);
 const dx=THREE.MathUtils.clamp(e.clientX-center,-radius,radius);
 joystickSteer=dx/radius;
 driveState.steer=joystickSteer;
 joystickKnob.style.transform=`translate(${dx}px, 0px)`;
}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();joystickPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);moveJoystick(e);});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickPointer)moveJoystick(e);});
function releaseJoystick(e){if(e.pointerId!==joystickPointer)return;joystickPointer=null;joystickSteer=0;driveState.steer=(driveKeys.has('ArrowLeft')||driveKeys.has('a')?-1:0)+(driveKeys.has('ArrowRight')||driveKeys.has('d')?1:0);joystickKnob.style.transform='translate(0px, 0px)';}
joystick.addEventListener('pointerup',releaseJoystick);
joystick.addEventListener('pointercancel',releaseJoystick);
document.querySelectorAll('[data-drive]').forEach(button=>{
 const key=button.dataset.drive;
 const start=e=>{e.preventDefault();driveState[key]=true;button.setPointerCapture?.(e.pointerId);};
 const stop=e=>{e.preventDefault();driveState[key]=false;};
 button.addEventListener('pointerdown',start);
 button.addEventListener('pointerup',stop);
 button.addEventListener('pointercancel',stop);
 button.addEventListener('lostpointercapture',stop);
});
window.addEventListener('keydown',e=>{
 if(!driveState.active)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' '].includes(k))e.preventDefault();
 if((k==='ArrowUp'||k==='w')&&!e.repeat)driveState.forward=true;
 if((k==='ArrowDown'||k==='s')&&!e.repeat)driveState.brake=true;
 if(k==='ArrowLeft'||k==='a'||k==='ArrowRight'||k==='d')driveKeys.add(k);
 if(!joystickPointer)driveState.steer=(driveKeys.has('ArrowLeft')||driveKeys.has('a')?-1:0)+(driveKeys.has('ArrowRight')||driveKeys.has('d')?1:0);
});
window.addEventListener('keyup',e=>{
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k==='ArrowUp'||k==='w')driveState.forward=false;
 if(k==='ArrowDown'||k==='s')driveState.brake=false;
 driveKeys.delete(k);
 if(!joystickPointer)driveState.steer=(driveKeys.has('ArrowLeft')||driveKeys.has('a')?-1:0)+(driveKeys.has('ArrowRight')||driveKeys.has('d')?1:0);
});
// Prevent stuck throttle or steering when Safari interrupts a touch or keyboard session.
window.addEventListener('blur',()=>{
 driveState.forward=false;driveState.brake=false;driveState.handbrake=false;
 driveState.steer=0;driveKeys.clear();joystickPointer=null;joystickSteer=0;
 joystickKnob.style.transform='translate(0px, 0px)';
});
// A second coach parked in the far bay adds scale and life to the terminal.
const distantBus=createCoach({paint:0x263e39,accent:0xc7d7cb,position:[-12,.02,-7],scale:.67,model:'LEGACY SR3'});
distantBus.rotation.y=Math.PI*.98;
const avanteBus=createCoach({paint:0x9b3030,accent:0xf0d7b5,position:[12,.02,-12],scale:.55,model:'AVANTE H8'});
avanteBus.rotation.y=Math.PI*.94;
const doubleDeckerBus=createCoach({paint:0x233e55,accent:0x8bc4d6,position:[-18,.02,7],scale:.48,model:'DOUBLE DECKER'});
doubleDeckerBus.rotation.y=.08;

// Expanded living terminal environment: architecture, interior, city blocks,
// road traffic and animated pedestrians. Kept modular for future GLB assets.
const terminalWorld=createTerminalWorld(THREE,scene,{box,cylinder,mat});

// Scheduled-looking coach traffic on the public road adds a moving fleet layer.
// It is independent of the player's manually driven lead coach.
const roadCoach=createCoach({paint:0xe5e4dc,accent:0x9b3430,position:[-23,.02,15.5],scale:.82,model:'JETBUS 5 SHD'});
roadCoach.rotation.y=0;
roadCoach.userData.roadProgress=0;
roadCoach.userData.roadSpeed=4.6;


// Camera controls: mouse drag on desktop, one-finger orbit and pinch zoom on phones.
const controls=new OrbitControls(camera,canvas);
controls.target.set(0,1.45,0);controls.enableDamping=true;controls.dampingFactor=.065;
controls.minDistance=7;controls.maxDistance=48;controls.maxPolarAngle=Math.PI*.49;controls.update();
let lastPortraitLayout=null;
function resize(){
 const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),portrait=w<h;
 renderer.setSize(w,h,false);camera.aspect=w/h;
 if(portrait!==lastPortraitLayout&&!driveState.active){
  if(portrait){
   // Portrait framing presents the coach from its front quarter so its length
   // recedes into the tall screen instead of shrinking across a narrow width.
   camera.position.set(10.5,5.25,6.4);
   controls.target.set(.15,1.45,0);
   controls.minDistance=5.5;controls.maxDistance=34;
  }else{
   camera.position.set(10,6.2,12.5);
   controls.target.set(0,1.45,0);
   controls.minDistance=7;controls.maxDistance=48;
  }
  lastPortraitLayout=portrait;controls.update();
 }
 camera.updateProjectionMatrix();
}
if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
resize();
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 terminalWorld.update(dt,t);
 const indicatorOn=Math.floor(t*2.2)%2===0;
 indicatorLamps.forEach(({mesh,side})=>{
  const active=indicatorOn&&(vehicleLights.indicator==='both'||vehicleLights.indicator=== (side<0?'left':'right'));
  mesh.material.emissiveIntensity=active?2.8:0;
 });
 // Brake lamps brighten under service/parking brake; white reverse lamps follow R gear.
 brakeLamps.forEach(lamp=>{lamp.material.emissiveIntensity=(driveState.brake||driveState.handbrake)?3.2:.16;});
 reverseLamps.forEach(lamp=>{lamp.material.emissiveIntensity=driveState.reverse?2.4:.08;});
 const roadProgress=(roadCoach.userData.roadProgress+roadCoach.userData.roadSpeed*dt)%46;
 roadCoach.userData.roadProgress=roadProgress;
 roadCoach.position.x=-23+roadProgress;
 roadCoach.userData.wheels.forEach(w=>{w.rotation.z-=roadCoach.userData.roadSpeed*dt*1.8;});
 if(driveState.active){
  // Brake input takes priority over throttle; acceleration and braking have distinct rates.
  const targetSpeed=(driveState.handbrake||driveState.brake)?0:(driveState.forward?(driveState.reverse?-7:22):0);
  const previousSpeed=driveState.speed;
  const changingDirection=targetSpeed*driveState.speed<0;
  const rate=changingDirection?8:(Math.abs(targetSpeed)>Math.abs(driveState.speed)?2.8:(driveState.handbrake?16:(driveState.brake?8:1.35)));
  const speedStep=rate*dt;
  driveState.speed+=THREE.MathUtils.clamp(targetSpeed-driveState.speed,-speedStep,speedStep);
  const longitudinalAccel=dt>0.0001?(driveState.speed-previousSpeed)/dt:0;
  let yawRate=0,effectiveSteerAngle=0;
  if(Math.abs(driveState.speed)>.12){
   // Large coaches need a much smaller steering angle as road speed rises.
   const speedAuthority=THREE.MathUtils.clamp(1-Math.abs(driveState.speed)/27,.12,1);
   effectiveSteerAngle=driveState.steer*.42*speedAuthority;
   // Cap lateral acceleration to keep high-speed turns stable and believable.
   yawRate=driveState.speed*Math.tan(effectiveSteerAngle)/9.2;
   const maxYawRate=1.55/Math.max(Math.abs(driveState.speed),1);
   yawRate=THREE.MathUtils.clamp(yawRate,-maxYawRate,maxYawRate);
   bus.rotation.y-=yawRate*dt;
   const forward=new THREE.Vector3(1,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),bus.rotation.y);
   bus.position.addScaledVector(forward,driveState.speed*dt);
   bus.position.x=THREE.MathUtils.clamp(bus.position.x,-27,27);
   bus.position.z=THREE.MathUtils.clamp(bus.position.z,-2.5,19.5);
  }
  // Subtle chassis pitch and body roll communicate acceleration, braking and cornering.
  const pitchTarget=THREE.MathUtils.clamp(longitudinalAccel*.003,-.035,.045);
  const rollTarget=THREE.MathUtils.clamp(-yawRate*.035,-.045,.045);
  bus.rotation.z=THREE.MathUtils.damp(bus.rotation.z,pitchTarget,5.5,dt);
  bus.rotation.x=THREE.MathUtils.damp(bus.rotation.x,rollTarget,4.5,dt);
  driveSpeed.textContent=String(Math.round(Math.abs(driveState.speed)*3.6));
  // Chase camera follows both bus position and heading, like a third-person coach camera.
  // Offset is defined in the bus' local frame so turns remain readable on a phone screen.
  const target=bus.position.clone().add(new THREE.Vector3(0,1.55,0));
  // Rear three-quarter chase view: keeps the coach ahead of the camera and its full body readable on portrait phones.
   const chaseOffset=driveCameraOffset();
  const desiredCamera=bus.position.clone().add(chaseOffset);
  const followBlend=1-Math.exp(-5.5*dt);
  controls.target.lerp(target,followBlend);
  camera.position.lerp(desiredCamera,followBlend);
 }
 controls.update();
 bus.userData.wheels.forEach(w=>{
  w.rotation.z+=driveState.active?driveState.speed*dt*1.8:t*.0008;
  // Only the forward axle pivots into the turn; rear axles remain aligned.
  // Wheel mesh local yaw is opposite the vehicle's steering-angle convention.
  const steeringAngle=w.position.x>2.5&&driveState.active?-effectiveSteerAngle:0;
  w.rotation.y=THREE.MathUtils.damp(w.rotation.y,steeringAngle,9,dt);
 });
 if(bus.userData.steeringWheel){
  // The steering rim's spin axis is its local Z axis (the wheel faces the driver).
  // Animate around that axis so the rim visibly turns with the front axle.
  const steeringTarget=driveState.active? -driveState.steer*.72:0;
  bus.userData.steeringWheel.rotation.z=THREE.MathUtils.damp(bus.userData.steeringWheel.rotation.z,steeringTarget,10,dt);
 }
 renderer.render(scene,camera);
}
animate();

// --- Local prototype simulation (server-authoritative multiplayer comes later) ---
const seed={balance:2500000000,fleet:3,drivers:4,facilityLevel:1,passengers:184,day:1,hour:8,minute:0,auto:true,earned:0,spent:0,leadCoach:INITIAL_BIG_BUS_AKAP,routes:[{from:'Surabaya',to:'Malang',fare:85000,minutes:150,bus:1,load:34,service:'Reguler',capacity:59},{from:'Surabaya',to:'Solo',fare:165000,minutes:345,bus:2,load:28,service:'Executive',capacity:48}]};
let state={...seed};
try{const saved=JSON.parse(localStorage.getItem('bmt-save-v04')||localStorage.getItem('bmt-save-v03')||localStorage.getItem('bmt-save-v02')||'null');if(saved)state={...seed,...saved};}catch{}
const moneyEl=document.querySelector('#money'),fleetEl=document.querySelector('#fleetCount'),passEl=document.querySelector('#passengers'),toast=document.querySelector('#toast');
const clockEl=document.querySelector('#gameClock'),autoEl=document.querySelector('#autoStatus'),incomeEl=document.querySelector('#dailyIncome');
function rupiah(n){return 'Rp '+Math.round(n).toLocaleString('id-ID');}
function save(){try{localStorage.setItem('bmt-save-v04',JSON.stringify(state));}catch{}}
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),2600);}
function updateUI(){moneyEl.textContent=rupiah(state.balance);fleetEl.innerHTML=`${state.fleet} <small>BUS</small>`;passEl.textContent=state.passengers.toLocaleString('id-ID');clockEl.textContent=`HARI ${String(state.day).padStart(2,'0')} · ${String(state.hour).padStart(2,'0')}:${String(state.minute).padStart(2,'0')}`;autoEl.textContent=state.auto?'● OTOMATIS AKTIF':'Ⅱ DIJEDA';autoEl.classList.toggle('paused',!state.auto);incomeEl.textContent=rupiah(state.earned-state.spent);}
function addActivity(title,desc,value,negative=false){const row=document.createElement('div');row.className='activity-row';row.innerHTML=`<span class="activity-icon ${negative?'expense':''}">${negative?'−':'↗'}</span><div><strong>${title}</strong><small>${desc}</small></div><b class="${negative?'negative':''}">${negative?'− ':'+'}${value}</b>`;document.querySelector('#activity').prepend(row);}
const routes=state.routes;
function code(city){return city.slice(0,3).toUpperCase();}
function renderBusOptions(){
 const select=document.querySelector('#routeBus');if(!select)return;
 const assigned=new Set(routes.map(r=>Number(r.bus)).filter(Boolean));
 const available=Array.from({length:Math.max(0,state.fleet)},(_,i)=>i+1).filter(id=>!assigned.has(id));
 const previous=Number(select.value);
 select.innerHTML='';
 if(!available.length){const option=document.createElement('option');option.value='';option.textContent='Semua bus sudah memiliki trayek';select.append(option);select.disabled=true;return;}
 select.disabled=false;
 available.forEach(id=>{const option=document.createElement('option');option.value=String(id);option.textContent='Bus '+String(id).padStart(3,'0')+' · tersedia';select.append(option);});
 if(available.includes(previous))select.value=String(previous);
}
function renderRoutes(){const panel=document.querySelector('.route-panel');panel.querySelectorAll('.route-card').forEach(el=>el.remove());const count=panel.querySelector('.route-count');count.textContent=`${routes.length} TRAYEK AKTIF`;const button=document.querySelector('#newRoute');routes.forEach((r,i)=>{const card=document.createElement('div');card.className='route-card';card.innerHTML=`<div class="route-top"><span class="route-tag ${r.service==='Reguler'?'':'premium'}">${r.service.toUpperCase()}</span><span class="route-state">● BUS ${String(r.bus||i+1).padStart(3,'0')}</span></div><div class="route-line"><strong>${code(r.from)}</strong><div class="route-track"><i></i><span>± ${Math.floor(r.minutes/60)} JAM ${String(r.minutes%60).padStart(2,'0')} MENIT</span></div><strong>${code(r.to)}</strong></div><div class="route-bottom"><span>${r.from} → ${r.to}</span><b>${rupiah(r.fare)} / kursi</b></div>`;panel.insertBefore(card,button);});renderBusOptions();}
renderRoutes();
// Schedule-based operations: buses depart, travel, then earn revenue on arrival.
state.activeTrips=Array.isArray(state.activeTrips)?state.activeTrips:[];
state.routeNextDeparture=state.routeNextDeparture&&typeof state.routeNextDeparture==='object'?state.routeNextDeparture:{};
function simMinutes(){return state.day*1440+state.hour*60+state.minute;}
function processOperations(){
 const now=simMinutes();
 // Complete trips whose travel time has elapsed.
 const arriving=state.activeTrips.filter(t=>t.arrivalAt<=now);
 state.activeTrips=state.activeTrips.filter(t=>t.arrivalAt>now);
 for(const trip of arriving){
  const gross=trip.fare*trip.load;
  const fuel=trip.minutes*5200,crew=trip.minutes*1100;
  const efficiency=1-Math.max(0,state.facilityLevel-1)*.04;
  const net=gross-(fuel+crew)*efficiency;
  state.balance+=net;state.earned+=gross;state.spent+=(fuel+crew)*efficiency;
  state.passengers+=trip.load;
  addActivity(`Bus ${String(trip.bus).padStart(3,'0')} tiba · ${trip.to}`,`${trip.from} — ${trip.to} · ${trip.load} penumpang`,rupiah(net),net<0);
 }
 // Dispatch a bus only when it is free and its route departure is due.
 for(let i=0;i<routes.length;i++){
  const route=routes[i],key=String(route.bus||i+1);
  if(state.routeNextDeparture[key]===undefined)state.routeNextDeparture[key]=now;
  const busy=state.activeTrips.some(t=>String(t.bus)===key);
  if(!busy&&now>=state.routeNextDeparture[key]){
   const capacity=route.capacity||getSeatCapacity(route.service);
   const demand=0.68+Math.random()*0.27;
   const load=Math.max(8,Math.round(capacity*demand));
   const trip={bus:Number(route.bus)||i+1,from:route.from,to:route.to,fare:route.fare,minutes:route.minutes,load,arrivalAt:now+route.minutes};
   state.activeTrips.push(trip);
   state.routeNextDeparture[key]=now+Math.max(180,Math.round(route.minutes*1.25));
   addActivity(`Bus ${String(trip.bus).padStart(3,'0')} berangkat`,`${route.from} — ${route.to} · ${load}/${capacity} kursi terisi`,`OTW ${Math.floor(route.minutes/60)}j ${route.minutes%60}m`);
  }
 }
}
function advanceClock(){if(!state.auto)return;state.minute+=10;if(state.minute>=60){state.minute=0;state.hour++;if(state.hour>=24){state.hour=0;state.day++;const payroll=state.drivers*1200000;state.balance-=payroll;state.spent+=payroll;addActivity('Pembayaran gaji kru',`${state.drivers} sopir · Hari ${state.day}`,rupiah(payroll),true);}}processOperations();updateUI();save();}
setInterval(advanceClock,10000);
updateUI();
document.querySelector('#dispatchBtn').addEventListener('click',()=>{state.auto=!state.auto;updateUI();save();notify(state.auto?'Operasional otomatis dilanjutkan.':'Operasional otomatis dijeda.');document.querySelector('#dispatchBtn').innerHTML=state.auto?'JEDA OPERASIONAL <b>Ⅱ</b>':'LANJUTKAN OPERASIONAL <b>↗</b>';});
document.querySelector('#buyBus').addEventListener('click',()=>{const price=475000000;if(state.balance<price){notify('Saldo perusahaan tidak mencukupi.');return;}state.balance-=price;state.fleet++;updateUI();renderBusOptions();const row=document.createElement('div');row.className='bus-row';row.innerHTML=`<div class="bus-thumb gold">BUS</div><div class="bus-info"><strong>Executive Coach ${String(state.fleet).padStart(3,'0')}</strong><span>Coach Premium • Armada baru</span><small class="status-idle">● DI GARASI · SIAP JALAN</small></div><b class="bus-price">READY</b>`;document.querySelector('#fleetList').append(row);addActivity('Pembelian armada baru','Executive Coach '+String(state.fleet).padStart(3,'0'),rupiah(price),true);save();notify('Bus baru berhasil ditambahkan ke garasi.');});
document.querySelector('#garageBtn').addEventListener('click',()=>document.querySelector('#garage').scrollIntoView({behavior:'smooth',block:'center'}));
const routeModal=document.querySelector('#routeModal');
function closeRouteModal(){routeModal.classList.remove('open');routeModal.setAttribute('aria-hidden','true');}
document.querySelector('#newRoute').addEventListener('click',()=>{routeModal.classList.add('open');routeModal.setAttribute('aria-hidden','false');});
document.querySelector('#closeRoute').addEventListener('click',closeRouteModal);
routeModal.addEventListener('click',e=>{if(e.target===routeModal)closeRouteModal();});
document.querySelector('#routeForm').addEventListener('submit',e=>{e.preventDefault();const from=document.querySelector('#routeFrom').value,to=document.querySelector('#routeTo').value,fare=Number(document.querySelector('#routeFare').value),minutes=Number(document.querySelector('#routeDuration').value),service=document.querySelector('#routeClass').value;if(from===to){notify('Kota asal dan tujuan harus berbeda.');return;}if(routes.some(r=>r.from===from&&r.to===to)){notify('Trayek tersebut sudah terdaftar.');return;}const bus=Number(document.querySelector('#routeBus').value);if(!bus){notify('Semua bus sudah memiliki trayek. Beli bus baru atau ubah penugasan armada.');return;}const load=service==='Luxury'?18:service==='Super Executive'?24:service==='Executive'?30:36;routes.push({from,to,fare,minutes,bus,load,service});renderRoutes();save();closeRouteModal();notify(`Trayek ${from} — ${to} berhasil dibuka.`);});

document.querySelector('#hireDriver').addEventListener('click',()=>{const cost=8000000;if(state.balance<cost){notify('Saldo perusahaan tidak mencukupi untuk rekrutmen.');return;}state.balance-=cost;state.drivers++;state.spent+=cost;document.querySelector('#driverCount').textContent=state.drivers+' SOPIR';addActivity('Sopir baru direkrut',`Total kru pengemudi: ${state.drivers} orang`,rupiah(cost),true);updateUI();save();notify('Sopir baru berhasil direkrut. Gaji Rp 1,2 juta per hari.');});
document.querySelector('#upgrade').addEventListener('click',()=>{if(state.facilityLevel>=5){notify('Fasilitas garasi sudah mencapai level maksimum.');return;}const cost=150000000*state.facilityLevel;if(state.balance<cost){notify('Saldo perusahaan tidak mencukupi untuk upgrade.');return;}state.balance-=cost;state.spent+=cost;state.facilityLevel++;document.querySelector('#facilityLevel').textContent='LEVEL '+state.facilityLevel;addActivity('Upgrade fasilitas garasi',`Garasi naik ke level ${state.facilityLevel} · efisiensi biaya operasional meningkat`,rupiah(cost),true);updateUI();save();notify(`Garasi berhasil ditingkatkan ke level ${state.facilityLevel}.`);});
if(document.querySelector('#driverCount'))document.querySelector('#driverCount').textContent=state.drivers+' SOPIR';
if(document.querySelector('#facilityLevel'))document.querySelector('#facilityLevel').textContent='LEVEL '+state.facilityLevel;

