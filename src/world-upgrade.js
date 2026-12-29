import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * Procedural terminal-world upgrade.
 * Adds layered architecture, visible terminal interiors, roadside traffic,
 * pedestrian movement, street furniture and tropical landscaping.
 * Kept separate from the management simulation so the world can be replaced
 * by authored GLB assets later without rewriting game systems.
 */
export function createTerminalWorld(THREERef, scene, helpers) {
  const { box, cylinder, mat } = helpers;
  const traffic = [];
  const walkers = [];
  const shared = {
    asphalt: mat(0x252d2c, 0, .94),
    concrete: mat(0x777f78, 0, .88),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x18353a, metalness: .32, roughness: .12, clearcoat: 1 }),
    dark: mat(0x17231f, .18, .42),
    gold: mat(0xd4ad68, .48, .3),
    white: mat(0xe8e7dc, .05, .48),
    rubber: mat(0x090d0d, 0, .96),
    leaf: [mat(0x24583c), mat(0x34704a), mat(0x477c4d)],
    skin: mat(0xb98262, 0, .82),
    shirts: [0x315a78, 0x8c4938, 0x536c4d, 0x705a80, 0xb18a48].map(c => mat(c, 0, .78)),
    pants: [0x202b36, 0x34312d, 0x253d35].map(c => mat(c, 0, .9))
  };
  const addBox = (parent, w, h, d, material, x, y, z, bevel = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const addBeamBetween = (parent, start, end, radius, material) => {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const direction = b.clone().sub(a);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 8), material);
    beam.position.copy(a).add(b).multiplyScalar(.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    beam.castShadow = true; parent.add(beam); return beam;
  };
  const addTextBoard = (text, sub, width, height, x, y, z) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#10231e'; ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#d6ad62'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 1000, 232);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4e7c9'; ctx.font = '900 68px Arial'; ctx.fillText(text, 512, 92);
    ctx.fillStyle = '#d6ad62'; ctx.font = '700 31px Arial'; ctx.fillText(sub, 512, 174);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
    board.position.set(x, y, z);
    scene.add(board);
    return board;
  };

  // Terminal interior: ticket counters, departure monitors, benches and queue rails.
  const interior = new THREE.Group();
  scene.add(interior);
  for (let i = 0; i < 4; i++) {
    const x = -12.7 + i * 3.9;
    addBox(interior, 2.5, .92, .72, mat(0x34453e), x, .58, -11.65);
    addBox(interior, 2.48, .075, .74, shared.gold, x, 1.07, -11.65);
    addBox(interior, 2.1, .48, .06, shared.dark, x, 1.47, -11.98);
    addBox(interior, 1.85, .07, .035, mat(0x70a9a0, .1, .28), x, 1.53, -11.93);
  }
  // Departure board visible through the glass frontage.
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1024; boardCanvas.height = 512;
  const bctx = boardCanvas.getContext('2d');
  bctx.fillStyle = '#081512'; bctx.fillRect(0, 0, 1024, 512);
  bctx.fillStyle = '#d6ad62'; bctx.font = '900 54px Arial'; bctx.fillText('JADWAL KEBERANGKATAN', 44, 78);
  bctx.fillStyle = '#e9eee7'; bctx.font = '700 38px Arial';
  [['08:00','MALANG','EXECUTIVE','GATE 01'],['08:30','SOLO','PATAS','GATE 02'],['09:00','JAKARTA','SLEEPER','GATE 03'],['09:30','BANDUNG','EXECUTIVE','GATE 04']].forEach((r,i)=>{
    const y=160+i*82;
    bctx.fillText(r[0],44,y); bctx.fillText(r[1],235,y);
    bctx.fillStyle='#a7b9ad'; bctx.font='600 29px Arial'; bctx.fillText(r[2],500,y);
    bctx.fillStyle='#d6ad62'; bctx.font='700 29px Arial'; bctx.fillText(r[3],790,y);
    bctx.fillStyle='#e9eee7'; bctx.font='700 38px Arial';
  });
  const boardTexture = new THREE.CanvasTexture(boardCanvas);
  boardTexture.colorSpace = THREE.SRGBColorSpace;
  const departureBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: boardTexture }));
  departureBoard.position.set(-6, 2.15, -12.15);
  interior.add(departureBoard);

  // Passenger waiting lounge: seating rows and queue separators.
  for (let row = 0; row < 2; row++) {
    for (let seat = 0; seat < 5; seat++) {
      const x = -13.5 + seat * 3.0;
      const z = -13.4 - row * 1.05;
      addBox(interior, 2.05, .16, .48, mat(0x34443d), x, .55, z);
      addBox(interior, 2.05, .42, .13, mat(0x34443d), x, .83, z - .18);
      for (const side of [-1, 1]) addBox(interior, .09, .48, .52, shared.dark, x + side * .91, .78, z);
    }
  }
  for (let i=0;i<7;i++) {
    const x=-14+i*2.45;
    cylinder(scene,.035,.035,.82,mat(0xc5bda7,.45,.38),x,.41,-8.3,10);
    cylinder(scene,.045,.045,.05,shared.gold,x,.82,-8.3,10);
  }
  addTextBoard('KEPENG TRANS','PUSAT KEBERANGKATAN ANTARKOTA',5.8,1.45,-6,4.3,-10.12);

  // Expanded terminal canopy with structural trusses and realistic fascia.
  const canopy = new THREE.Group();
  scene.add(canopy);
  addBox(canopy, 17, .22, 6.2, mat(0x253c34, .28, .38), -4, 4.05, -5.1);
  addBox(canopy, 17.2, .16, .18, shared.gold, -4, 3.91, -2.05);
  for (let x=-11.5; x<=3.5; x+=3) {
    addBox(canopy,.18,3.8,.2,mat(0x9b9e8e,.48,.35),x,1.9,-2.2);
    addBox(canopy,.32,.12,6.1,shared.dark,x,3.72,-5.1);
    // Twin diagonal steel braces make the canopy read as a real terminal
    // structure instead of a floating flat slab.
    addBeamBetween(canopy,[x,3.25,-2.25],[x,4.0,-4.75],.065,mat(0x8c9a91,.62,.3));
    addBeamBetween(canopy,[x,3.25,-7.75],[x,4.0,-5.45],.065,mat(0x8c9a91,.62,.3));
    addBox(canopy,.32,.16,.34,shared.gold,x,3.32,-2.22);
    addBox(canopy,.32,.16,.34,shared.gold,x,3.32,-7.82);
    for(let z=-7.4;z<=-2.7;z+=1.15) addBox(canopy,.055,.055,.055,shared.gold,x,3.58,z);
  }
  for(let x=-11;x<=3;x+=2.8) {
    addBox(canopy,2.35,.035,.035,mat(0x84948b,.55,.35),x,3.68,-5.1);
  }
  // Roof glazing, fascia lighting and drainage details.
  const skylightMat = new THREE.MeshPhysicalMaterial({color:0x78999a,metalness:.18,roughness:.16,transmission:.18,transparent:true,opacity:.78,clearcoat:1});
  for (const x of [-8.2,-4.1,0]) {
    addBox(canopy,3.35,.055,1.12,shared.dark,x,4.185,-5.1);
    addBox(canopy,3.18,.035,.94,skylightMat,x,4.22,-5.1);
    for (const z of [-5.63,-4.57]) addBox(canopy,3.2,.035,.035,shared.gold,x,4.24,z);
  }
  const fasciaLight = new THREE.MeshBasicMaterial({color:0xffe4b0});
  addBox(canopy,16.2,.045,.055,fasciaLight,-4,3.79,-2.0);
  for (const x of [-11.5,-8.5,-5.5,-2.5,.5,3.5]) {
    addBeamBetween(canopy,[x,3.5,-2.1],[x,1.0,-2.1],.035,shared.dark);
  }
  // Gate numbers and boarding platform islands.
  for(let i=0;i<5;i++){
    const x=-10+i*4.2;
    addBox(scene,3.25,.12,1.05,mat(0x48574f),x,.12,-1.65);
    addBox(scene,2.95,.035,.12,shared.gold,x,.2,-2.1);
    addTextBoard('GATE 0'+(i+1),'BOARDING PLATFORM',1.2,.34,x,2.85,-2.08);
  }

  // Roadside lane details, pedestrian crossing, drainage and street furniture.
  for(let x=-27;x<=27;x+=4.5) {
    addBox(scene,2.3,.018,.12,shared.white,x,.063,15.5);
  }
  for(const z of [11.7,19.2]) {
    addBox(scene,58,.12,.22,mat(0xb6b5a7),0,.04,z);
  }
  for(let i=0;i<11;i++){
    addBox(scene,.52,.02,4.5,shared.white,-5+i*.98,.065,8.5);
  }
  for(let x=-26;x<=26;x+=2.8) {
    addBox(scene,.16,.12,.24,mat(0x65716a),x,.13,20.05);
  }

  // Correctly aligned lane paint for traffic travelling along the X axis.
  // Double amber centre divider separates the two opposing traffic lanes.
  for (const z of [15.38,15.68]) {
    for (let x=-27.2;x<=27.2;x+=3.25) {
      addBox(scene,2.05,.022,.075,shared.gold,x,.078,z);
    }
  }
  // Continuous white shoulder lines run parallel to the carriageway.
  for (const z of [11.88,19.02]) {
    addBox(scene,56.5,.025,.095,shared.white,0,.078,z);
  }
  // Short reflective lane-edge studs add depth without excessive geometry.
  const roadStud=mat(0xe1d7b6,.28,.34);
  for(let x=-26;x<=26;x+=2.6){
    for(const z of [12.12,18.78]){
      const stud=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.12),roadStud);
      stud.position.set(x,.085,z);scene.add(stud);
    }
  }
  // Direction arrows point with the actual traffic flow in each lane.
  function addLaneArrow(x,z,direction){
    const arrow=new THREE.Group();arrow.position.set(x,.082,z);
    if(direction<0)arrow.rotation.y=Math.PI;
    scene.add(arrow);
    addBox(arrow,1.12,.022,.105,shared.white,0,0,0);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.29,.62,3),shared.white);
    tip.rotation.z=-Math.PI/2;tip.position.set(.78,.012,0);arrow.add(tip);
  }
  for(const x of [-18,0,18]){
    addLaneArrow(x,13.7,1);
    addLaneArrow(x,17.15,-1);
  }
  // Stop bars before the terminal crossing and gate access junction.
  for(const x of [-6.1,6.1]){
    addBox(scene,.18,.025,3.05,shared.white,x,.078,13.7);
    addBox(scene,.18,.025,3.05,shared.white,x,.078,17.15);
  }
  // High-contrast zebra crossings positioned just ahead of both stop lines.
  // Individual bars follow the road width so the crossing remains readable
  // from the elevated free camera and on narrow mobile screens.
  const zebraPaint = new THREE.MeshStandardMaterial({color:0xe7e5d9,roughness:.82});
  const crossingEdge = mat(0x555d58,0,.94);
  for(const x of [-8.65,8.65]){
    for(let z=12.45;z<=18.15;z+=.82){
      const bar=new THREE.Mesh(new THREE.BoxGeometry(.46,.026,.57),zebraPaint);
      bar.position.set(x,.091,z);bar.receiveShadow=true;scene.add(bar);
    }
    // Short dark anti-skid bands frame each crossing.
    addBox(scene,.075,.018,5.95,crossingEdge,x-.31,.083,15.3);
    addBox(scene,.075,.018,5.95,crossingEdge,x+.31,.083,15.3);
  }
  // Drain covers and storm-water channels along the forecourt edge.
  for(let x=-25;x<=25;x+=5){
    addBox(scene,.95,.025,.42,mat(0x414945,.3,.72),x,.075,20.45);
    for(let slot=-3;slot<=3;slot++) addBox(scene,.055,.012,.32,shared.dark,x+slot*.12,.092,20.45);
  }

  // Indonesian urban edge: articulated low-rise shop-houses with rounded
  // plaster masses, recessed glazing, sun shades, balconies and roof hardware.
  const buildingColors=[0x8b948b,0xc0b39b,0x667a75,0x9c8e7d,0x7b8c83];
  const windowGlass=[0x31505a,0x263e43,0x3a5960].map(c=>new THREE.MeshPhysicalMaterial({color:c,metalness:.22,roughness:.22,clearcoat:.7}));
  const frameMat=mat(0xd2c8b4,.18,.58), balconyMetal=mat(0x384a43,.62,.38);
  for(let i=0;i<12;i++){
    const x=-33+i*6;
    const height=5.2+(i%4)*1.65;
    const width=4.5+(i%3)*.65;
    const building=new THREE.Group();
    building.position.set(x,0,-32-(i%2)*4);
    scene.add(building);
    const shell=new THREE.Mesh(new RoundedBoxGeometry(width,height,3.8,2,.16),mat(buildingColors[i%buildingColors.length]));
    shell.position.y=height/2;shell.castShadow=true;shell.receiveShadow=true;building.add(shell);
    // Projecting floor bands and a parapet cap break up the flat tower silhouette.
    for(let floor=1;floor<Math.floor(height/1.45);floor++){
      const level=floor*1.45;
      addBox(building,width+.12,.095,3.94,frameMat,0,level,0);
      const count=Math.max(2,Math.floor(width/1.2));
      for(let col=0;col<count;col++){
        const wx=-width/2+.65+col*1.2, wy=.95+(floor-1)*1.45;
        const paneW=.58, paneH=.72, paneZ=1.94;
        addBox(building,paneW,paneH,.045,windowGlass[(i+floor+col)%windowGlass.length],wx,wy,paneZ);
        // Slim stone reveals and lintel make each opening read as a recess.
        addBox(building,.075,paneH+.12,.09,frameMat,wx-paneW/2-.045,wy,paneZ+.025);
        addBox(building,.075,paneH+.12,.09,frameMat,wx+paneW/2+.045,wy,paneZ+.025);
        addBox(building,paneW+.16,.075,.09,frameMat,wx,wy+paneH/2+.045,paneZ+.025);
        addBox(building,paneW+.16,.075,.09,frameMat,wx,wy-paneH/2-.045,paneZ+.025);
        // Alternate shallow balconies add depth without crowding the street.
        if((col+floor+i)%2===0){
          addBox(building,.92,.075,.48,mat(0x777d72),wx,wy-.43,2.16);
          addBox(building,.92,.055,.045,balconyMetal,wx,wy-.04,2.39);
          for(const side of [-1,1]) addBox(building,.045,.28,.045,balconyMetal,wx+side*.44,wy-.19,2.39);
          for(let rail=-1;rail<=1;rail++) addBox(building,.035,.24,.035,balconyMetal,wx+rail*.3,wy-.18,2.39);
        }
      }
    }
    // Ground-floor shopfront and a narrow sign fascia.
    addBox(building,width*.72,1.18,.055,windowGlass[i%windowGlass.length],0,.78,1.94);
    addBox(building,width*.78,.24,.13,shared.dark,0,1.55,2.0);
    addBox(building,width+.28,.2,4.05,mat(0x394b43),0,height+.08,0);
    // Rooftop water tanks and service plant, common on Indonesian shop-houses.
    if(i%3!==1){
      const tank=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.92,16),mat(0x596e70,.12,.48));
      tank.position.set(width*.22,height+.68,-.35);tank.castShadow=true;building.add(tank);
      addBox(building,.12,.18,.12,balconyMetal,width*.22,height+1.22,-.35);
      addBox(building,1.35,.22,.9,mat(0x59615a),-width*.22,height+.2,-.35);
    }
  }

  // Tropical street trees with layered foliage and planted medians.
  function makeTree(x,z,scale=1){
    const tree=new THREE.Group();tree.position.set(x,0,z);tree.scale.setScalar(scale);scene.add(tree);
    cylinder(tree,.16,.25,2.9,mat(0x745238),0,1.45,0,10);
    for(let i=0;i<9;i++){
      const angle=i*Math.PI*2/9;
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.82,1),shared.leaf[i%3]);
      crown.position.set(Math.cos(angle)*.55,3.15+(i%3)*.2,Math.sin(angle)*.55);
      crown.scale.set(.9,1.15,.9);crown.castShadow=true;tree.add(crown);
    }
    const planter=new THREE.Mesh(new THREE.CylinderGeometry(.75,.88,.22,16),mat(0x6e7568));
    planter.position.y=.11;planter.receiveShadow=true;tree.add(planter);
  }
  [[-25,7,1.1],[25,7,1.1],[-29,-7,.9],[29,-7,.9],[-23,-25,1.2],[23,-25,1.2],[-15,22,.8],[15,22,.8]].forEach(v=>makeTree(...v));

  // Road traffic uses bevelled coachwork rather than intersecting hard-edged boxes.
  const rounded = (parent,w,h,d,material,x,y,z,r=.08) => {
    const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w*.22,h*.22,d*.22)),material);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  };
  function makeTrafficVehicle(type, color, x, z, direction, speed){
    const vehicle=new THREE.Group();
    const wheelMeshes=[];
    const bodyMat=new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.3});
    const length=type==='van'?3.8:3.15, height=type==='van'?1.65:1.35;
    const glass=new THREE.MeshPhysicalMaterial({color:0x172e35,metalness:.28,roughness:.14,clearcoat:1,clearcoatRoughness:.08});
    const chrome=mat(0xb8bdb5,.78,.24);
    // Lower sill, curved shoulder line and raised passenger cabin.
    rounded(vehicle,length*.9,.56,1.48,bodyMat,0,.73,0,.16);
    rounded(vehicle,length*.48,height*.43,1.36,bodyMat,-.12,1.18,0,.15);
    rounded(vehicle,length*.39,.39,1.385,glass,-.12,1.22,0,.085);
    // Individual side glazing keeps visible pillars between windows.
    for(const side of [-1,1]){
      for(const wx of [-length*.22,-.12,length*.19]){
        rounded(vehicle,type==='van'?.62:.52,.31,.025,glass,wx,1.23,side*.696,.045);
      }
      // Wheel-arch lips, tyres and machined alloy hubs.
      for(const wx of [-length*.29,length*.29]){
        const arch=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,8,24,Math.PI),chrome);
        arch.rotation.z=Math.PI;arch.position.set(wx,.43,side*.75);vehicle.add(arch);
        const tire=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.19,24),shared.rubber);
        tire.rotation.x=Math.PI/2;tire.position.set(wx,.39,side*.76);vehicle.add(tire);wheelMeshes.push(tire);
        const hub=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.195,20),chrome);
        hub.rotation.x=Math.PI/2;hub.position.set(wx,.39,side*.76);vehicle.add(hub);
        const cap=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.2,16),shared.dark);
        cap.rotation.x=Math.PI/2;cap.position.set(wx,.39,side*.77);vehicle.add(cap);
      }
      rounded(vehicle,.28,.12,.035,mat(0xffe9b5,0,.22),length*.405,.78,side*.755,.035);
      rounded(vehicle,.24,.1,.035,mat(0xa82c25,0,.3),-length*.405,.76,side*.755,.03);
      rounded(vehicle,.32,.12,.05,chrome,.12,.67,side*.76,.025);
    }
    // Front windscreen, grille, registration plate and rear bumper.
    rounded(vehicle,.48,.38,1.39,glass,length*.16,1.24,0,.075);
    // Functional headlamps and brake lamps: their emissive state follows
    // the traffic signal so moving traffic reads clearly at a glance.
    const brakeLamps=[];
    const headlampMat=new THREE.MeshStandardMaterial({color:0xffefc9,emissive:0xffd99a,emissiveIntensity:1.15,roughness:.22});
    const brakeLampMat=new THREE.MeshStandardMaterial({color:0x8c1715,emissive:0x210000,emissiveIntensity:.35,roughness:.25});
    for(const side of [-1,1]){
      rounded(vehicle,.16,.105,.055,headlampMat,length*.455,.78,side*.53,.025);
      rounded(vehicle,.17,.12,.055,brakeLampMat,-length*.455,.78,side*.53,.025);
      brakeLamps.push(brakeLampMat);
    }
    rounded(vehicle,.12,.2,.94,shared.dark,length*.47,.62,0,.035);
    for(let zline=-.3;zline<=.31;zline+=.15)
      rounded(vehicle,.035,.025,.035,chrome,length*.505,.62,zline,.008);
    rounded(vehicle,.045,.18,.72,shared.white,length*.505,.48,0,.02);
    rounded(vehicle,.11,.18,1.42,chrome,-length*.47,.58,0,.025);
    vehicle.position.set(x,0,z);
    vehicle.rotation.y=direction>0?0:Math.PI;
    scene.add(vehicle);
    traffic.push({group:vehicle,wheels:wheelMeshes,brakeLamps,speed,direction,originZ:z});
  }
  makeTrafficVehicle('car',0xd9d9d0,-24,13.8,1,5.2);
  makeTrafficVehicle('van',0x315c79,8,17.2,-1,4.2);
  makeTrafficVehicle('car',0x9a3029,25,13.8,1,6.1);
  makeTrafficVehicle('van',0xc6a34e,-10,17.2,-1,3.8);

  // Working signal heads at the pedestrian crossing. Eastbound and westbound
  // traffic share a safe green phase; all lenses are emissive but only the
  // active aspect is illuminated at any moment.
  const signalHeads=[];
  const signalLensMaterials={
    red:new THREE.MeshStandardMaterial({color:0x7a1717,emissive:0x000000,roughness:.24}),
    amber:new THREE.MeshStandardMaterial({color:0x80501b,emissive:0x000000,roughness:.24}),
    green:new THREE.MeshStandardMaterial({color:0x17633a,emissive:0x000000,roughness:.24})
  };
  for(const x of [-7.4,7.4]){
    const pole=new THREE.Group();pole.position.set(x,0,x<0?10.65:19.55);scene.add(pole);
    cylinder(pole,.085,.11,4.15,mat(0x39443f,.68,.28),0,2.075,0,12);
    rounded(pole,.34,1.02,.29,shared.dark,0,3.55,0,.06);
    const aspects=[];
    for(const [index,key] of ['red','amber','green'].entries()){
      const lens=new THREE.Mesh(new THREE.SphereGeometry(.105,14,12),signalLensMaterials[key]);
      lens.position.set(0,3.87-index*.32,.16);pole.add(lens);aspects.push({key,material:signalLensMaterials[key]});
    }
    signalHeads.push(aspects);
  }

  // Walkable terminal forecourt: articulated simple people with gait animation.
  function makeWalker(x,z,index,from,to,speed){
    const person=new THREE.Group();
    const shirt=shared.shirts[index%shared.shirts.length],pants=shared.pants[index%shared.pants.length];
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.42,4,8),shirt);torso.position.y=1.12;torso.castShadow=true;person.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.125,14,12),shared.skin);head.position.y=1.53;head.castShadow=true;person.add(head);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0x211c19));hair.position.y=1.59;person.add(hair);
    const limbs=[];
    for(const side of [-1,1]){
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.43,3,7),pants);leg.position.set(side*.085,.48,0);person.add(leg);
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.34,3,7),shirt);arm.position.set(side*.22,1.1,0);person.add(arm);
      limbs.push({mesh:leg,phase:side*Math.PI},{mesh:arm,phase:-side*Math.PI});
    }
    const bag=addBox(person,.3,.4,.22,mat(0x292e2d),.34,.3,.12);
    person.position.set(x,0,z);scene.add(person);
    walkers.push({person,limbs,from,to,speed,phase:index});
  }
  makeWalker(-12,5.8,0,-12,10,0.62);
  makeWalker(11,6.2,1,11,3,.48);
  makeWalker(-4,7.2,2,-4,8,.4);
  makeWalker(5,4.8,3,5,-2,.34);
  makeWalker(-17,1.2,4,-17,7,.28);

  // Lamp posts with actual luminous heads and bases.
  for(const x of [-27,-18,18,27]){
    const post=new THREE.Group();post.position.set(x,0,9.5);scene.add(post);
    cylinder(post,.075,.12,5.8,mat(0x39443f,.65,.28),0,2.9,0,12);
    addBox(post,1.1,.08,.18,shared.dark,.45,5.65,0);
    const glow=new THREE.Mesh(new THREE.BoxGeometry(.75,.07,.2),new THREE.MeshBasicMaterial({color:0xffe3ad}));
    glow.position.set(.45,5.59,0);post.add(glow);
    const light=new THREE.PointLight(0xffdca2,1.2,13,2);light.position.set(.45,5.35,0);post.add(light);
  }


  // Boarding zone: tactile paving, illuminated bay markers and passenger
  // guidance rails make the coach interface read as a working Indonesian terminal.
  const tactileMat = mat(0xb7aa88, 0, .86);
  const railMat = mat(0x8b958d, .72, .28);
  const markerGlow = new THREE.MeshBasicMaterial({ color: 0xffd58a });
  for (let gate = 0; gate < 5; gate++) {
    const gx = -10 + gate * 4.2;
    // Raised tactile strip at the passenger edge, with repeated warning studs.
    addBox(scene, 2.9, .025, .34, tactileMat, gx, .205, -2.72);
    for (let stud = -5; stud <= 5; stud++) {
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .025, 8), shared.gold);
      dot.position.set(gx + stud * .22, .232, -2.72);
      scene.add(dot);
    }
    // Stainless queue rails guide passengers toward each boarding point.
    for (const side of [-1, 1]) {
      const railX = gx + side * 1.18;
      for (const rz of [-4.0, -3.25, -2.5]) {
        cylinder(scene, .035, .035, .92, railMat, railX, .46, rz, 10);
      }
      addBeamBetween(scene, [railX, .83, -4.0], [railX, .83, -2.5], .025, railMat);
      cylinder(scene, .065, .065, .055, markerGlow, railX, .94, -4.0, 10);
      cylinder(scene, .065, .065, .055, markerGlow, railX, .94, -2.5, 10);
    }
    // Low-profile amber docking lights along the bus stopping line.
    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(.24, .055, .12), markerGlow);
      lamp.position.set(gx + side * 1.42, .24, -1.98);
      scene.add(lamp);
    }
  }
  // Luggage trolleys beside the waiting hall; deliberately static and low-poly.
  const trolleyFrame = mat(0x9da7a0, .72, .3);
  const trolleyBag = mat(0x394d58, .08, .72);
  for (let cart = 0; cart < 3; cart++) {
    const cx = -15.1 + cart * 1.05;
    addBox(scene, .72, .055, .48, trolleyFrame, cx, .22, -6.95);
    addBox(scene, .055, .72, .055, trolleyFrame, cx - .31, .58, -6.95);
    addBox(scene, .055, .72, .055, trolleyFrame, cx + .31, .58, -6.95);
    addBox(scene, .56, .48, .38, trolleyBag, cx, .57, -6.95);
    for (const side of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.105, .105, .075, 12), shared.rubber);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(cx + side * .25, .12, -6.95);
      scene.add(wheel);
    }
    addBeamBetween(scene, [cx, .64, -6.72], [cx, .95, -6.35], .025, trolleyFrame);
  }

  // Street-level pedestrian infrastructure: raised sidewalks, kerbs,
  // tactile approach paving, shelter seating and a marked bus-stop pole.
  const sidewalkMat = mat(0x858b82, 0, .92);
  const kerbMat = mat(0xb5b6aa, .08, .78);
  for (const z of [10.72, 20.18]) {
    for (let x = -26; x <= 26; x += 3.25) {
      addBox(scene, 3.12, .16, 1.35, sidewalkMat, x, .02, z);
      addBox(scene, 3.12, .12, .16, kerbMat, x, .13, z + (z < 15 ? .72 : -.72));
    }
  }
  // Accessible curb ramps line up with both zebra crossings. The sloped
  // concrete plates bridge the sidewalk edge to carriageway level.
  const rampConcrete = new THREE.MeshStandardMaterial({ color: 0xaaa99d, roughness: .9, side: THREE.DoubleSide });
  const tactileYellow = mat(0xd7bd79, 0, .86);
  function addCurbRamp(x, zHigh, zLow, highAtStart) {
    const yHigh = .205, yLow = .095, halfWidth = .92;
    const positions = highAtStart
      ? [-halfWidth,yHigh,zHigh, halfWidth,yHigh,zHigh, -halfWidth,yLow,zLow, halfWidth,yLow,zLow]
      : [-halfWidth,yLow,zLow, halfWidth,yLow,zLow, -halfWidth,yHigh,zHigh, halfWidth,yHigh,zHigh];
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex([0,2,1,1,2,3]);
    geometry.computeVertexNormals();
    const ramp = new THREE.Mesh(geometry, rampConcrete);
    ramp.position.x = x; ramp.receiveShadow = true; scene.add(ramp);
    // Raised tactile warning studs at the sidewalk end of each ramp.
    const zTile = highAtStart ? zHigh + .12 : zHigh - .12;
    for (let col = -3; col <= 3; col++) {
      for (let row = 0; row < 2; row++) {
        const stud = new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.025,10), tactileYellow);
        stud.position.set(x + col * .22, yHigh + .016, zTile + (row - .5) * .13);
        scene.add(stud);
      }
    }
  }
  for (const x of [-8.65, 8.65]) {
    addCurbRamp(x, 11.42, 12.28, true);
    addCurbRamp(x, 19.48, 18.62, false);
  }
  // Existing tactile guidance strip remains at the central terminal approach.
  const tactileDots = mat(0xd4c49b, 0, .86);
  for (let x = -5.4; x <= 5.4; x += .36) {
    const tile = new THREE.Mesh(new THREE.BoxGeometry(.23, .025, .32), tactileDots);
    tile.position.set(x, .125, 10.18);
    scene.add(tile);
  }
  // A compact Indonesian roadside bus shelter with a glazed windbreak.
  const shelter = new THREE.Group();
  shelter.position.set(14.2, 0, 7.75);
  scene.add(shelter);
  const shelterSteel = mat(0x45564f, .68, .32);
  const shelterRoof = mat(0x253b34, .35, .4);
  const shelterGlass = new THREE.MeshPhysicalMaterial({color:0x78999a,metalness:.12,roughness:.18,transparent:true,opacity:.38,clearcoat:1});
  addBox(shelter, 4.8, .16, 1.75, shelterRoof, 0, 2.65, 0);
  for (const x of [-2.25, 2.25]) {
    addBox(shelter, .12, 2.55, .12, shelterSteel, x, 1.28, -.72);
    addBox(shelter, .12, 2.55, .12, shelterSteel, x, 1.28, .72);
  }
  addBox(shelter, 4.35, 1.55, .045, shelterGlass, 0, 1.55, -.72);
  addBox(shelter, 3.8, .12, .58, mat(0x34443d), 0, .72, .34);
  addBox(shelter, 3.8, .38, .12, mat(0x34443d), 0, .94, .62);
  addBox(shelter, 4.45, .045, .045, shared.gold, 0, 2.53, -.72);
  addBox(shelter, 4.25, .055, .055, new THREE.MeshBasicMaterial({color:0xffe5b5}), 0, 2.49, .78);
  // Route sign and timetable panel face the approaching traffic.
  addBox(shelter, .82, 1.12, .12, shared.dark, 2.12, 1.78, .82);
  addBox(shelter, .68, .78, .035, shared.gold, 2.12, 1.8, .9);
  addTextBoard('HALTE','KEPENG TRANS',1.15,.42,14.2,2.05,8.68);
  // Litter bins and low bollards protect the passenger waiting edge.
  for (const x of [10.9, 17.5]) {
    cylinder(scene, .2, .24, .72, mat(0x3b5148, .22, .62), x, .36, 9.15, 12);
    addBox(scene, .42, .07, .42, shared.dark, x, .75, 9.15);
  }
  for (let x = 9.2; x <= 19.2; x += 1.25) {
    cylinder(scene, .075, .11, .68, shelterSteel, x, .34, 9.9, 10);
    cylinder(scene, .085, .085, .045, shared.gold, x, .69, 9.9, 10);
  }

  return {
    update(dt, elapsed) {
      const signalTime=elapsed%29;
      const trafficPhase=signalTime<16?'green':signalTime<19?'amber':'red';
      for(const head of signalHeads){
        head.forEach(({key,material})=>{
          const active=key===trafficPhase;
          material.emissive.setHex(active?(key==='red'?0xff1717:key==='amber'?0xffa21a:0x19ff72):0x000000);
          material.emissiveIntensity=active?1.8:.0;
        });
      }
      for(const item of traffic){
        const x=item.group.position.x;
        const stopLine=item.direction>0?-7.4:7.4;
        const stoppingDistance=item.direction>0?stopLine-.9:stopLine+.9;
        let movement=item.speed*item.direction*dt;
        if(trafficPhase==='red'||trafficPhase==='amber'){
          if(item.direction>0&&x<stoppingDistance&&x+movement>stoppingDistance) movement=stoppingDistance-x;
          if(item.direction<0&&x>stoppingDistance&&x+movement<stoppingDistance) movement=stoppingDistance-x;
          if(item.direction>0&&x>=stoppingDistance&&x<stopLine+1.2) movement=0;
          if(item.direction<0&&x<=stoppingDistance&&x>stopLine-1.2) movement=0;
        }
        item.group.position.x+=movement;
        const braking=Math.abs(movement)<.0001 && (trafficPhase==='red'||trafficPhase==='amber');
        item.brakeLamps.forEach(lamp=>{lamp.emissive.setHex(braking?0xff241c:0x210000);lamp.emissiveIntensity=braking?2.4:.35;});
        if(item.direction>0 && item.group.position.x>31) item.group.position.x=-31;
        if(item.direction<0 && item.group.position.x<-31) item.group.position.x=31;
        item.group.position.z=item.originZ+Math.sin(elapsed*1.4+item.speed)*.018;
        item.wheels.forEach(wheel=>{wheel.rotation.z-=movement*2.8;});
      }
      for(const walker of walkers){
        const range=walker.to-walker.from;
        const x=walker.from+((elapsed*walker.speed+walker.phase*2.1)%(Math.abs(range)||1))*(Math.sign(range)||1);
        walker.person.position.x=x;
        walker.person.rotation.y=range>=0?Math.PI/2:-Math.PI/2;
        walker.limbs.forEach(({mesh,phase})=>{mesh.rotation.z=Math.sin(elapsed*5.4+phase+walker.phase)*.28;});
      }
    }
  };
}
