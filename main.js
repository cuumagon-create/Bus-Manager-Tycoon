import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- 3D Indonesia terminal scene + free camera ---
const canvas = document.querySelector('#busScene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#10251f');
scene.fog = new THREE.Fog('#10251f', 24, 65);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 120);
camera.position.set(9, 7, 12);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
scene.add(new THREE.HemisphereLight(0xcce7df, 0x1a2922, 2.0));
const sun = new THREE.DirectionalLight(0xffe0a6, 3.1); sun.position.set(8,14,7); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const fill = new THREE.DirectionalLight(0x79a9c4, 1.0); fill.position.set(-8,5,-7); scene.add(fill);
const mat=(color,metalness=0,roughness=.55)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat(0x263b31,0,.95)); ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; scene.add(ground);
// Terminal forecourt and road
const asphalt=mat(0x252e2b,0,.9), concrete=mat(0x8a9187,0,.9), roof=mat(0x263b35,.35,.4), cream=mat(0xd8c69c,.1,.6);
box(scene,34,.12,10,asphalt,0,0,-7);
for(let x=-15;x<16;x+=3) box(scene,1.2,.015,.12,cream,x,.07,-7);
box(scene,20,.22,5,concrete,-1,.02,2);
// terminal building, canopy and columns
box(scene,12,1.6,3.2,cream,-5,.9,-2.1);
box(scene,12,.18,4.5,roof,-5,1.85,-2.0);
for(let x=-10;x<1;x+=2.5) box(scene,.16,1.8,.16,mat(0xb7a987),x,.9,-.25);
box(scene,3,.65,.08,mat(0x102a27),-5,1.05,-.43);
// Indonesian tropical landscaping
const trunk=mat(0x76543a), leaves=mat(0x286347);
for(const [x,z] of [[-14,4],[12,4],[-13,-12],[13,-12],[-17,-2],[16,-2]]){
 const t=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,2.2,8),trunk);t.position.set(x,1.05,z);t.castShadow=true;scene.add(t);
 for(let i=0;i<6;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.5,2.4,7),leaves);leaf.position.set(x+Math.cos(i*Math.PI/3)*.45,2.15,z+Math.sin(i*Math.PI/3)*.45);leaf.rotation.z=Math.cos(i*Math.PI/3)*.8;leaf.rotation.x=Math.sin(i*Math.PI/3)*.8;scene.add(leaf);}
}
// A distant green hill silhouette
for(let i=0;i<7;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),mat(i%2?0x315642:0x3b654a));hill.scale.set(5,2.5,2);hill.position.set(-22+i*7,1.4,-24);scene.add(hill);}
// Detailed stylised intercity coach
const bodyMat=mat(0xb18a4c,.55,.28), darkMat=mat(0x111b19,.2,.35), glassMat=new THREE.MeshPhysicalMaterial({color:0x243f42,metalness:.25,roughness:.12,clearcoat:1,transparent:true,opacity:.9}), tireMat=mat(0x080b0a,0,.9), chrome=mat(0xc4c9bb,.8,.2), lampMat=new THREE.MeshStandardMaterial({color:0xffe5a6,emissive:0xffc75d,emissiveIntensity:1.5});
const bus=new THREE.Group(); scene.add(bus);
box(bus,6.4,1.45,1.75,bodyMat,0,1.42,0); box(bus,5.95,.42,1.78,darkMat,-.08,.52,0); box(bus,5.7,.9,1.70,glassMat,-.05,2.48,0); box(bus,1.05,.92,1.72,bodyMat,2.78,2.45,0); box(bus,.08,.83,1.73,chrome,2.2,2.45,0);
box(bus,5.8,.12,1.82,mat(0xd6b66f,.5,.25),-.05,1.02,0); box(bus,5.6,.09,1.84,darkMat,-.05,.83,0); box(bus,.13,.52,1.78,chrome,3.22,1.55,0); box(bus,.08,.38,1.78,chrome,-3.15,1.55,0);
box(bus,.08,.72,1.25,glassMat,3.31,2.5,0); box(bus,.1,.18,1.3,darkMat,3.34,2.98,0); box(bus,.13,.08,.48,lampMat,3.34,1.12,.57); box(bus,.13,.08,.48,lampMat,3.34,1.12,-.57);
for(let x=-2.45;x<1.9;x+=.83){box(bus,.035,.78,.035,chrome,x,2.47,.88);box(bus,.035,.78,.035,chrome,x,2.47,-.88);}
for(const x of [-2.25,1.85,2.65]) for(const z of [-.91,.91]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.22,24),tireMat);w.rotation.x=Math.PI/2;w.position.set(x,.52,z);w.castShadow=true;bus.add(w);const h=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.235,20),chrome);h.rotation.x=Math.PI/2;h.position.set(x,.52,z);bus.add(h);}
box(bus,4.7,.18,.75,darkMat,-.1,.36,0); bus.position.set(2,.02,3.4); bus.rotation.y=-.35;
const controls=new OrbitControls(camera,canvas); controls.target.set(0,1.1,0); controls.enableDamping=true; controls.dampingFactor=.06; controls.minDistance=6; controls.maxDistance=34; controls.maxPolarAngle=Math.PI*.48; controls.update();
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(canvas); resize();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);} animate();

// --- Local prototype simulation (server-authoritative multiplayer comes later) ---
const seed={balance:2500000000,fleet:3,drivers:4,facilityLevel:1,passengers:184,day:1,hour:8,minute:0,auto:true,earned:0,spent:0,routes:[{from:'Surabaya',to:'Malang',fare:85000,minutes:150,bus:1,load:34,service:'Reguler'},{from:'Surabaya',to:'Solo',fare:165000,minutes:345,bus:2,load:28,service:'Executive'}]};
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
function renderRoutes(){const panel=document.querySelector('.route-panel');panel.querySelectorAll('.route-card').forEach(el=>el.remove());const count=panel.querySelector('.route-count');count.textContent=`${routes.length} TRAYEK AKTIF`;const button=document.querySelector('#newRoute');routes.forEach((r,i)=>{const card=document.createElement('div');card.className='route-card';card.innerHTML=`<div class="route-top"><span class="route-tag ${r.service==='Reguler'?'':'premium'}">${r.service.toUpperCase()}</span><span class="route-state">● OTOMATIS</span></div><div class="route-line"><strong>${code(r.from)}</strong><div class="route-track"><i></i><span>± ${Math.floor(r.minutes/60)} JAM ${String(r.minutes%60).padStart(2,'0')} MENIT</span></div><strong>${code(r.to)}</strong></div><div class="route-bottom"><span>${r.from} → ${r.to}</span><b>${rupiah(r.fare)} / kursi</b></div>`;panel.insertBefore(card,button);});}
renderRoutes();
function operateHour(){if(!routes.length)return;const route=routes[(state.hour+state.day)%routes.length];const gross=route.fare*route.load;const fuel=route.minutes*5200;const crew=route.minutes*1100;const efficiency=1-Math.max(0,state.facilityLevel-1)*.04;const net=gross-(fuel+crew)*efficiency;state.balance+=net;state.earned+=gross;state.spent+=(fuel+crew)*efficiency;state.passengers+=route.load;addActivity(`Bus ${String(route.bus).padStart(3,'0')} · ${route.from} — ${route.to}`,`Jadwal otomatis ${String(state.hour).padStart(2,'0')}:00 · ${route.load} penumpang`,rupiah(net),net<0);}
function advanceClock(){if(!state.auto)return;state.minute+=10;if(state.minute>=60){state.minute=0;state.hour++;operateHour();if(state.hour>=24){state.hour=0;state.day++;const payroll=state.drivers*1200000;state.balance-=payroll;state.spent+=payroll;addActivity('Pembayaran gaji kru',`${state.drivers} sopir · Hari ${state.day}`,rupiah(payroll),true);}}updateUI();save();}
setInterval(advanceClock,10000);
updateUI();
document.querySelector('#dispatchBtn').addEventListener('click',()=>{state.auto=!state.auto;updateUI();save();notify(state.auto?'Operasional otomatis dilanjutkan.':'Operasional otomatis dijeda.');document.querySelector('#dispatchBtn').innerHTML=state.auto?'JEDA OPERASIONAL <b>Ⅱ</b>':'LANJUTKAN OPERASIONAL <b>↗</b>';});
document.querySelector('#buyBus').addEventListener('click',()=>{const price=475000000;if(state.balance<price){notify('Saldo perusahaan tidak mencukupi.');return;}state.balance-=price;state.fleet++;updateUI();const row=document.createElement('div');row.className='bus-row';row.innerHTML=`<div class="bus-thumb gold">BUS</div><div class="bus-info"><strong>Executive Coach ${String(state.fleet).padStart(3,'0')}</strong><span>Coach Premium • Armada baru</span><small class="status-idle">● DI GARASI · SIAP JALAN</small></div><b class="bus-price">READY</b>`;document.querySelector('#fleetList').append(row);addActivity('Pembelian armada baru','Executive Coach '+String(state.fleet).padStart(3,'0'),rupiah(price),true);save();notify('Bus baru berhasil ditambahkan ke garasi.');});
document.querySelector('#garageBtn').addEventListener('click',()=>document.querySelector('#garage').scrollIntoView({behavior:'smooth',block:'center'}));
const routeModal=document.querySelector('#routeModal');
function closeRouteModal(){routeModal.classList.remove('open');routeModal.setAttribute('aria-hidden','true');}
document.querySelector('#newRoute').addEventListener('click',()=>{routeModal.classList.add('open');routeModal.setAttribute('aria-hidden','false');});
document.querySelector('#closeRoute').addEventListener('click',closeRouteModal);
routeModal.addEventListener('click',e=>{if(e.target===routeModal)closeRouteModal();});
document.querySelector('#routeForm').addEventListener('submit',e=>{e.preventDefault();const from=document.querySelector('#routeFrom').value,to=document.querySelector('#routeTo').value,fare=Number(document.querySelector('#routeFare').value),minutes=Number(document.querySelector('#routeDuration').value),service=document.querySelector('#routeClass').value;if(from===to){notify('Kota asal dan tujuan harus berbeda.');return;}if(routes.some(r=>r.from===from&&r.to===to)){notify('Trayek tersebut sudah terdaftar.');return;}const load=service==='Luxury'?18:service==='Super Executive'?24:service==='Executive'?30:36;routes.push({from,to,fare,minutes,bus:Math.max(1,state.fleet),load,service});renderRoutes();save();closeRouteModal();notify(`Trayek ${from} — ${to} berhasil dibuka.`);});

document.querySelector('#hireDriver').addEventListener('click',()=>{const cost=8000000;if(state.balance<cost){notify('Saldo perusahaan tidak mencukupi untuk rekrutmen.');return;}state.balance-=cost;state.drivers++;state.spent+=cost;document.querySelector('#driverCount').textContent=state.drivers+' SOPIR';addActivity('Sopir baru direkrut',`Total kru pengemudi: ${state.drivers} orang`,rupiah(cost),true);updateUI();save();notify('Sopir baru berhasil direkrut. Gaji Rp 1,2 juta per hari.');});
document.querySelector('#upgrade').addEventListener('click',()=>{if(state.facilityLevel>=5){notify('Fasilitas garasi sudah mencapai level maksimum.');return;}const cost=150000000*state.facilityLevel;if(state.balance<cost){notify('Saldo perusahaan tidak mencukupi untuk upgrade.');return;}state.balance-=cost;state.spent+=cost;state.facilityLevel++;document.querySelector('#facilityLevel').textContent='LEVEL '+state.facilityLevel;addActivity('Upgrade fasilitas garasi',`Garasi naik ke level ${state.facilityLevel} · efisiensi biaya operasional meningkat`,rupiah(cost),true);updateUI();save();notify(`Garasi berhasil ditingkatkan ke level ${state.facilityLevel}.`);});
if(document.querySelector('#driverCount'))document.querySelector('#driverCount').textContent=state.drivers+' SOPIR';
if(document.querySelector('#facilityLevel'))document.querySelector('#facilityLevel').textContent='LEVEL '+state.facilityLevel;

