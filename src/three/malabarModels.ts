import * as THREE from 'three';
import { MalabarTextureSet } from './malabarTextures';

function makeTire(radius: number, width: number): THREE.Group {
  const g = new THREE.Group();
  const rubber = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.9, metalness: 0.05 })
  );
  rubber.rotation.z = Math.PI / 2;
  rubber.castShadow = true;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 12),
    new THREE.MeshStandardMaterial({ color: 0xd6d1c8, roughness: 0.28, metalness: 0.78 })
  );
  hub.rotation.z = Math.PI / 2;
  g.add(rubber, hub);
  return g;
}

export interface VehicleMeshBundle {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  frontPivots?: THREE.Object3D[];
  brakeMeshes?: THREE.Mesh[];
  sirenRed?: THREE.Mesh;
  sirenBlue?: THREE.Mesh;
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
}

export function createAutoRickshaw(canopyHex = 0xf4b41a, bodyHex = 0x126e4d): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const greenPaint = new THREE.MeshPhysicalMaterial({
    color: bodyHex,
    roughness: 0.35,
    metalness: 0.25,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
  });
  const yellowCanopy = new THREE.MeshStandardMaterial({
    color: canopyHex,
    roughness: 0.58,
    metalness: 0.08,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x22201f, roughness: 0.6, metalness: 0.55 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xaad4de,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.55,
  });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6e1d5, roughness: 0.2, metalness: 0.92 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfff3cb,
    emissive: 0xffd584,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xff4a3d,
    emissive: 0xd9261c,
    emissiveIntensity: 0.8,
  });

  // Floor chassis
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 2.55), darkMetal);
  floor.position.set(0, 0.34, 0);
  floor.castShadow = true;
  floor.receiveShadow = true;
  group.add(floor);

  // Rear passenger tub
  const rearTub = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.68, 1.38), greenPaint);
  rearTub.position.set(0, 0.76, -0.58);
  rearTub.castShadow = true;
  rearTub.receiveShadow = true;
  group.add(rearTub);

  // Front tapered apron shield
  const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.76, 0.55), greenPaint);
  frontCowl.position.set(0, 0.78, 0.96);
  frontCowl.castShadow = true;
  group.add(frontCowl);

  // Front mudguard
  const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.66), greenPaint);
  mudguard.position.set(0, 0.54, 1.08);
  group.add(mudguard);

  // Windshield frame + glass
  const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.64, 0.08), darkMetal);
  wsFrame.position.set(0, 1.44, 0.95);
  wsFrame.rotation.x = -0.14;
  group.add(wsFrame);
  const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.5, 0.1), glass);
  wsGlass.position.set(0, 1.45, 0.95);
  wsGlass.rotation.x = -0.14;
  group.add(wsGlass);

  // Canopy roof (rounded feel)
  const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 2.26), yellowCanopy);
  canopyTop.position.set(0, 1.88, -0.1);
  canopyTop.castShadow = true;
  group.add(canopyTop);
  const canopyCrown = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 1.98), yellowCanopy);
  canopyCrown.position.set(0, 2.02, -0.12);
  group.add(canopyCrown);
  // Canopy rear panel
  const canopyBack = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.88, 0.12), yellowCanopy);
  canopyBack.position.set(0, 1.44, -1.21);
  canopyBack.castShadow = true;
  group.add(canopyBack);

  // Side support pillars
  const pillarPositions: [number, number, number][] = [
    [-0.64, 1.42, 0.88],
    [0.64, 1.42, 0.88],
    [-0.66, 1.42, -0.25],
    [0.66, 1.42, -0.25],
  ];
  pillarPositions.forEach(([x, y, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.86, 8), darkMetal);
    p.position.set(x, y, z);
    group.add(p);
  });

  // Interior seats
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x3f2c22, roughness: 0.88 });
  const rearSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.56), seatMat);
  rearSeat.position.set(0, 0.78, -0.78);
  const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.42), seatMat);
  driverSeat.position.set(0, 0.74, 0.3);
  group.add(rearSeat, driverSeat);

  // Twin headlights
  [-0.36, 0.36].forEach((x) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), chrome);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(x, 0.82, 1.24);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 12), headGlow);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, 0.82, 1.25);
    group.add(bezel, lens);
  });

  // Rear taillights (brake reactive)
  const brakeMeshes: THREE.Mesh[] = [];
  [-0.48, 0.48].forEach((x) => {
    const mat = tailGlow.clone();
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.06), mat);
    tl.position.set(x, 0.74, -1.29);
    brakeMeshes.push(tl);
    group.add(tl);
  });

  // Spare tire on rear
  const spare = makeTire(0.26, 0.15);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(0, 0.76, -1.36);
  group.add(spare);

  // Wheels: 1 steerable front, 2 rear
  const fwPivot = new THREE.Group();
  fwPivot.position.set(0, 0.28, 1.05);
  const fw = makeTire(0.28, 0.16);
  fwPivot.add(fw);
  const rl = makeTire(0.29, 0.18);
  rl.position.set(-0.74, 0.29, -0.72);
  const rr = makeTire(0.29, 0.18);
  rr.position.set(0.74, 0.29, -0.72);
  wheels.push(fw, rl, rr);
  group.add(fwPivot, rl, rr);

  // Contact shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.78, 1.18, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots: [fwPivot], brakeMeshes };
}

export function createScooter(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const redPaint = new THREE.MeshPhysicalMaterial({
    color: 0xc9352b,
    roughness: 0.28,
    metalness: 0.3,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
  });
  const leather = new THREE.MeshStandardMaterial({ color: 0x4b2a19, roughness: 0.85 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xede8dd, roughness: 0.16, metalness: 0.95 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.7 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffd27a,
    emissiveIntensity: 0.85,
  });

  // Floorboard
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.92), darkTrim);
  board.position.set(0, 0.32, 0.05);
  board.castShadow = true;
  group.add(board);

  // Front apron shield
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.2), redPaint);
  apron.position.set(0, 0.68, 0.56);
  apron.rotation.x = -0.18;
  apron.castShadow = true;
  group.add(apron);

  // Rear cowl body
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.88), redPaint);
  rear.position.set(0, 0.56, -0.44);
  rear.castShadow = true;
  group.add(rear);

  // Front fender
  const fender = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.44), redPaint);
  fender.position.set(0, 0.46, 0.68);
  group.add(fender);

  // Saddle
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.74), leather);
  seat.position.set(0, 0.84, -0.34);
  seat.castShadow = true;
  group.add(seat);

  // Steering column & handlebar
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.58, 10), redPaint);
  stem.position.set(0, 0.86, 0.46);
  stem.rotation.x = -0.16;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 10), chrome);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.14, 0.42);
  group.add(stem, bar);

  // Round headlamp
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 14), chrome);
  lamp.rotation.x = Math.PI / 2;
  lamp.position.set(0, 1.14, 0.52);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.15, 14), headGlow);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 1.14, 0.53);
  group.add(lamp, lens);

  // Mirrors
  [-0.36, 0.36].forEach((x) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), chrome);
    stalk.position.set(x, 1.24, 0.42);
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10), chrome);
    mirror.rotation.x = Math.PI / 2;
    mirror.position.set(x, 1.32, 0.42);
    group.add(stalk, mirror);
  });

  // Wheels (steerable front)
  const fwPivot = new THREE.Group();
  fwPivot.position.set(0, 0.24, 0.68);
  const fw = makeTire(0.24, 0.11);
  fwPivot.add(fw);
  const rw = makeTire(0.24, 0.12);
  rw.position.set(0, 0.24, -0.62);
  wheels.push(fw, rw);
  group.add(fwPivot, rw);

  // Rear brake light
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.75,
  });
  const brakeLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), brakeMat);
  brakeLight.position.set(0, 0.62, -0.9);
  group.add(brakeLight);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.45, 1.15, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots: [fwPivot], brakeMeshes: [brakeLight] };
}

export function createHeritageSedan(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const creamPaint = new THREE.MeshPhysicalMaterial({
    color: 0xf1e5c8,
    roughness: 0.24,
    metalness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
  });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.15, metalness: 0.95 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x2f4e58,
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72,
  });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfff5d4,
    emissive: 0xffd580,
    emissiveIntensity: 0.9,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.85,
  });

  // Lower sculpted body
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 4.18), creamPaint);
  body.position.set(0, 0.66, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Rounded hood dome
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 1.25), creamPaint);
  hood.position.set(0, 1.0, 1.38);
  hood.castShadow = true;
  group.add(hood);

  // Upper cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.6, 2.02), creamPaint);
  cabin.position.set(0, 1.26, -0.18);
  cabin.castShadow = true;
  group.add(cabin);

  // Glass greenhouse band
  const windows = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.44, 1.72), glass);
  windows.position.set(0, 1.26, -0.18);
  group.add(windows);

  // Roof rack bars
  [-0.58, 0.58].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.48), chrome);
    rail.position.set(x, 1.6, -0.2);
    group.add(rail);
  });

  // Chrome bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.18), chrome);
  frontBumper.position.set(0, 0.44, 2.12);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.18), chrome);
  rearBumper.position.set(0, 0.44, -2.12);
  group.add(frontBumper, rearBumper);

  // Chrome grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.08), chrome);
  grille.position.set(0, 0.72, 2.09);
  group.add(grille);

  // Twin headlights & brake-reactive taillights
  const brakeMeshes: THREE.Mesh[] = [];
  [-0.64, 0.64].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 14), chrome);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(x, 0.74, 2.08);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.11, 14), headGlow);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, 0.74, 2.09);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), tailGlow.clone());
    tl.position.set(x, 0.74, -2.1);
    brakeMeshes.push(tl);
    group.add(hl, lens, tl);
  });

  // 4 wheels (front 2 steerable)
  const frontPivots: THREE.Object3D[] = [];
  const wheelPos: [number, number, number, boolean][] = [
    [-0.86, 0.34, 1.32, true],
    [0.86, 0.34, 1.32, true],
    [-0.86, 0.34, -1.32, false],
    [0.86, 0.34, -1.32, false],
  ];
  wheelPos.forEach(([x, y, z, isFront]) => {
    const w = makeTire(0.34, 0.2);
    wheels.push(w);
    if (isFront) {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      p.add(w);
      frontPivots.push(p);
      group.add(p);
    } else {
      w.position.set(x, y, z);
      group.add(w);
    }
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.56, 1.08, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots, brakeMeshes };
}

export interface PlayerAvatarBundle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  gunMesh: THREE.Group;
  muzzleFlash: THREE.Mesh;
}

export function createPlayerAvatar(): PlayerAvatarBundle {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const skin = new THREE.MeshStandardMaterial({ color: 0xb97d50, roughness: 0.68 });
  const shirt = new THREE.MeshStandardMaterial({ color: 0xf4e3c2, roughness: 0.78 });
  const overshirt = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 });
  const amberTrim = new THREE.MeshStandardMaterial({ color: 0xffb020, roughness: 0.55 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.65 });
  const trousers = new THREE.MeshStandardMaterial({ color: 0x26323c, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1b1918, roughness: 0.55 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.75 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.82 });
  const shades = new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.12, metalness: 0.92 });

  // Pelvis & leather belt
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.26), trousers);
  pelvis.position.y = 0.88;
  pelvis.castShadow = true;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.065, 0.28), beltMat);
  belt.position.y = 0.95;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.04), amberTrim);
  buckle.position.set(0, 0.95, 0.145);
  bodyGroup.add(pelvis, belt, buckle);

  // Sculpted torso (rounded chest + open teal coastal overshirt + collar lapels)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.62, 12), shirt);
  torso.scale.set(1.12, 1, 0.65);
  torso.position.y = 1.24;
  torso.castShadow = true;
  const jacketL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.61, 0.29), overshirt);
  jacketL.position.set(-0.185, 1.24, 0.01);
  jacketL.castShadow = true;
  const jacketR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.61, 0.29), overshirt);
  jacketR.position.set(0.185, 1.24, 0.01);
  jacketR.castShadow = true;
  const jacketBack = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.62, 12), overshirt);
  jacketBack.scale.set(1.16, 1, 0.42);
  jacketBack.position.set(0, 1.24, -0.075);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.25), amberTrim);
  collar.position.set(0, 1.56, -0.02);
  bodyGroup.add(torso, jacketL, jacketR, jacketBack, collar);

  // Crossbody courier satchel strap + pack
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.34), beltMat);
  strap.position.set(0, 1.26, 0);
  strap.rotation.z = 0.56;
  const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.14), beltMat);
  satchel.position.set(-0.27, 1.0, -0.15);
  bodyGroup.add(strap, satchel);

  // Neck & sculpted head with ears, nose, beard & jawline
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.092, 0.15, 12), skin);
  neck.position.y = 1.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 16), skin);
  head.scale.set(0.92, 1.09, 0.98);
  head.position.y = 1.79;
  head.castShadow = true;
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.12, 10), hair);
  jaw.scale.set(1.06, 1, 1.04);
  jaw.position.set(0, 1.68, 0.035);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 6), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.755, 0.205);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skin);
  earL.scale.set(0.55, 1.1, 0.8);
  earL.position.set(-0.188, 1.78, 0);
  const earR = earL.clone();
  earR.position.x = 0.188;
  bodyGroup.add(neck, head, jaw, nose, earL, earR);

  // Layered styled hair + sideburns
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.214, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hair
  );
  hairCap.scale.set(0.95, 1.06, 1.04);
  hairCap.position.set(0, 1.83, -0.025);
  const hairWave = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.095, 0.16), hair);
  hairWave.position.set(0, 1.98, 0.05);
  hairWave.rotation.x = 0.22;
  bodyGroup.add(hairCap, hairWave);

  // Aviator sunglasses with gold bridge
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.04), shades);
  lensL.position.set(-0.072, 1.8, 0.19);
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.04), shades);
  lensR.position.set(0.072, 1.8, 0.19);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.03), amberTrim);
  bridge.position.set(0, 1.81, 0.2);
  bodyGroup.add(lensL, lensR, bridge);

  // Articulated legs with rounded thigh/knee/shin + sneakers
  const buildLeg = (sideX: number) => {
    const leg = new THREE.Group();
    leg.position.set(sideX, 0.84, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.084, 0.42, 10), trousers);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), trousers);
    knee.position.y = -0.4;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, 0.36, 10), trousers);
    shin.position.y = -0.58;
    shin.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.29), shoeMat);
    shoe.position.set(0, -0.77, 0.055);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.305), soleMat);
    sole.position.set(0, -0.825, 0.055);
    leg.add(thigh, knee, shin, shoe, sole);
    return leg;
  };
  const leftLeg = buildLeg(-0.135);
  const rightLeg = buildLeg(0.135);

  // Articulated arms with rolled sleeves + elbows + hands + watch
  const buildArm = (sideX: number, hasWatch: boolean) => {
    const arm = new THREE.Group();
    arm.position.set(sideX, 1.5, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.098, 10, 10), overshirt);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.28, 10), overshirt);
    sleeve.position.y = -0.14;
    sleeve.castShadow = true;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skin);
    elbow.position.y = -0.28;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.25, 10), skin);
    forearm.position.y = -0.41;
    forearm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), skin);
    hand.position.y = -0.55;
    arm.add(shoulder, sleeve, elbow, forearm, hand);
    if (hasWatch) {
      const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.038, 10), amberTrim);
      watch.position.y = -0.48;
      arm.add(watch);
    }
    return arm;
  };
  const leftArm = buildArm(-0.36, true);
  const rightArm = buildArm(0.36, false);

  // Compact tactical 9mm pistol attached to right hand (visible when armed!)
  const gunMesh = new THREE.Group();
  const gunSteel = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.3, metalness: 0.85 });
  const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.07), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.85 }));
  gunGrip.position.set(0, -0.05, -0.02);
  gunGrip.rotation.x = 0.2;
  const gunSlide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.062, 0.26), gunSteel);
  gunSlide.position.set(0, 0.03, 0.08);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 8), gunSteel);
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(0, 0.032, 0.23);
  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.095, 0.28, 7),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.rotation.x = Math.PI / 2;
  muzzleFlash.position.set(0, 0.032, 0.4);
  muzzleFlash.visible = false;
  gunMesh.add(gunGrip, gunSlide, gunBarrel, muzzleFlash);
  gunMesh.position.set(0, -0.54, 0.1);
  gunMesh.rotation.x = -Math.PI / 2;
  gunMesh.visible = false;
  rightArm.add(gunMesh);

  bodyGroup.add(leftLeg, rightLeg, leftArm, rightArm);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 18),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, gunMesh, muzzleFlash };
}

export function createColonialBuilding(
  w: number,
  h: number,
  d: number,
  facadeTex: THREE.CanvasTexture,
  roofTex: THREE.CanvasTexture,
  awningHex: number
): THREE.Group {
  const g = new THREE.Group();

  // Base plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.5, 0.5, d + 0.5),
    new THREE.MeshStandardMaterial({ color: 0x8d7b67, roughness: 0.9 })
  );
  plinth.position.y = 0.25;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main stucco block
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.85, metalness: 0.02 })
  );
  wall.position.y = 0.5 + h / 2;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Gabled pitched terracotta roof
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, Math.min(w, d) * 0.38, 4),
    new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.82 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.position.y = 0.5 + h + Math.min(w, d) * 0.19 - 0.05;
  roof.castShadow = true;
  g.add(roof);

  // Front shop awning facing +Z (road)
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.62, 0.16, 1.8),
    new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.78 })
  );
  awning.position.set(0, 3.2, d / 2 + 0.75);
  awning.rotation.x = 0.26;
  awning.castShadow = true;
  g.add(awning);

  // Upper balcony ledge + metal railing
  const balcony = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, 0.18, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xc2b5a3, roughness: 0.85 })
  );
  balcony.position.set(0, h * 0.55 + 0.35, d / 2 + 0.52);
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.45, metalness: 0.72 })
  );
  rail.position.set(0, h * 0.55 + 1.05, d / 2 + 1.04);
  g.add(balcony, rail);

  // Exterior AC condenser box
  const acUnit = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.64, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.6, metalness: 0.2 })
  );
  acUnit.position.set(w * 0.32, h * 0.62, d / 2 + 0.2);
  g.add(acUnit);

  // Iconic Indian rooftop water tank
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 1.05, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58 })
  );
  tank.position.set(-w * 0.24, h + 1.05, -d * 0.18);
  g.add(tank);

  // Brass wall lamp
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffe6b3,
      emissive: 0xffb347,
      emissiveIntensity: 1.1,
    })
  );
  lamp.position.set(-w * 0.28, 3.0, d / 2 + 0.3);
  g.add(lamp);

  return g;
}

export function createLighthouse(textures: MalabarTextureSet): {
  group: THREE.Group;
  beaconPivot: THREE.Group;
} {
  const group = new THREE.Group();

  // Rocky headland mound
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x7e6d5d, roughness: 0.96 });
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 11.5, 4.2, 12), rockMat);
  mound.position.y = 2.1;
  mound.receiveShadow = true;
  group.add(mound);

  // Secondary boulders
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.1 + (i % 3) * 0.6, 0),
      rockMat
    );
    b.position.set(Math.cos(a) * 8.2, 1.4, Math.sin(a) * 8.2);
    b.rotation.set(i, i * 0.5, 0);
    group.add(b);
  }

  // Tapered striped tower
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 3.2, 16.5, 20),
    new THREE.MeshStandardMaterial({ map: textures.lighthouseStripe, roughness: 0.68 })
  );
  tower.position.y = 4.2 + 8.25;
  tower.castShadow = true;
  tower.receiveShadow = true;
  group.add(tower);

  // Gallery deck
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.25, 0.7, 18),
    new THREE.MeshStandardMaterial({ color: 0x2f2b29, roughness: 0.5, metalness: 0.6 })
  );
  deck.position.y = 20.8;
  group.add(deck);

  // Glass lantern room
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.65, 2.6, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfff5c2,
      emissive: 0xffc64b,
      emissiveIntensity: 1.2,
      roughness: 0.15,
    })
  );
  lantern.position.y = 22.4;
  group.add(lantern);

  // Red dome cap
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xc23426, roughness: 0.45, metalness: 0.2 })
  );
  dome.position.y = 23.6;
  group.add(dome);

  // Rotating subtle light beam
  const beaconPivot = new THREE.Group();
  beaconPivot.position.y = 22.4;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe6a0,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 28, 16, 1, true), beamMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 14;
  beaconPivot.add(beam);
  group.add(beaconPivot);

  return { group, beaconPivot };
}

export function createCoconutPalm(height = 9.5, lean = 0.24): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.94 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x2f7d3a,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x5d3a1a, roughness: 0.85 });

  // Segmented slightly curving trunk
  const segs = 5;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const sh = height / segs;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 - t * 0.06, 0.29 - t * 0.06, sh * 1.12, 8),
      trunkMat
    );
    const tilt = lean * (t + 0.2);
    seg.position.set(cx + Math.sin(tilt) * sh * 0.4, cy + sh * 0.5, 0);
    seg.rotation.z = -tilt;
    seg.castShadow = true;
    g.add(seg);
    cx += Math.sin(tilt) * sh * 0.88;
    cy += Math.cos(tilt) * sh * 0.95;
  }

  // Crown group
  const crown = new THREE.Group();
  crown.position.set(cx, cy, 0);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.62, 4.1, 4), frondMat);
    frond.scale.set(1, 1, 0.14);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = angle;
    frond.rotation.x = 1.2 + (i % 2) * 0.28;
    frond.position.set(Math.sin(angle) * 1.75, -0.35, Math.cos(angle) * 1.75);
    frond.castShadow = true;
    crown.add(frond);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), coconutMat);
    nut.position.set(Math.cos(a) * 0.24, -0.25, Math.sin(a) * 0.24);
    crown.add(nut);
  }
  g.add(crown);
  return g;
}

export function createFishingBoat(hullHex = 0x1e6091): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.65, 5.1),
    new THREE.MeshStandardMaterial({ color: hullHex, roughness: 0.72 })
  );
  hull.position.y = 0.35;
  hull.castShadow = true;
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(1.82, 0.14, 5.2),
    new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.65 })
  );
  trim.position.y = 0.68;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.14, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x7a5130, roughness: 0.9 })
  );
  deck.position.y = 0.56;
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.9 })
  );
  mast.position.set(0, 1.9, 0.4);
  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.48, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.8 })
  );
  flag.position.set(0, 3.1, -0.05);
  g.add(hull, trim, deck, mast, flag);
  return g;
}

export function createBrassLampPost(): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 4.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.45, metalness: 0.78 })
  );
  pole.position.y = 2.2;
  pole.castShadow = true;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffc04d,
      emissiveIntensity: 1.25,
    })
  );
  bulb.position.y = 4.55;
  g.add(pole, bulb);
  return g;
}

export function createPoliceCruiser(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];
  const brakeMeshes: THREE.Mesh[] = [];

  const navy = new THREE.MeshPhysicalMaterial({
    color: 0x162b4a,
    roughness: 0.28,
    metalness: 0.4,
    clearcoat: 0.9,
  });
  const white = new THREE.MeshPhysicalMaterial({
    color: 0xf4f1ea,
    roughness: 0.3,
    metalness: 0.15,
    clearcoat: 0.85,
  });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6e1d5, roughness: 0.18, metalness: 0.92 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x263f4c,
    roughness: 0.1,
    transparent: true,
    opacity: 0.72,
  });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffe49e,
    emissiveIntensity: 1.0,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xc81e1e,
    emissiveIntensity: 0.85,
  });

  // Lower SUV chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.35), navy);
  lower.position.set(0, 0.74, 0);
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  // Side white stripe panels
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 2.3), white);
  stripe.position.set(0, 0.82, -0.05);
  group.add(stripe);

  // Upper boxy jeep cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.74, 2.55), white);
  cabin.position.set(0, 1.44, -0.35);
  cabin.castShadow = true;
  group.add(cabin);

  // Tinted glass wrap
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 2.24), glass);
  win.position.set(0, 1.44, -0.35);
  group.add(win);

  // Roof siren bar
  const barBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.1, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.5, metalness: 0.6 })
  );
  barBase.position.set(0, 1.86, 0.15);
  const sirenRed = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xd9261c, emissiveIntensity: 1.5 })
  );
  sirenRed.position.set(-0.32, 1.92, 0.15);
  const sirenBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.5 })
  );
  sirenBlue.position.set(0.32, 1.92, 0.15);
  group.add(barBase, sirenRed, sirenBlue);

  // Bull bar bumper & rear bumper
  const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 0.2), chrome);
  bullBar.position.set(0, 0.62, 2.26);
  const rearBump = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 0.16), chrome);
  rearBump.position.set(0, 0.48, -2.2);
  group.add(bullBar, rearBump);

  [-0.66, 0.66].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), headGlow);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(x, 0.84, 2.2);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), tailGlow.clone());
    tl.position.set(x, 0.82, -2.2);
    brakeMeshes.push(tl);
    group.add(hl, tl);
  });

  // Spare wheel on back door
  const spare = makeTire(0.34, 0.18);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(0, 0.96, -2.28);
  group.add(spare);

  // 4 steerable/spinning SUV tires
  const wCoords: [number, number, number, boolean][] = [
    [-0.94, 0.38, 1.4, true],
    [0.94, 0.38, 1.4, true],
    [-0.94, 0.38, -1.36, false],
    [0.94, 0.38, -1.36, false],
  ];
  wCoords.forEach(([x, y, z, isFront]) => {
    const w = makeTire(0.38, 0.24);
    wheels.push(w);
    if (isFront) {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      p.add(w);
      frontPivots.push(p);
      group.add(p);
    } else {
      w.position.set(x, y, z);
      group.add(w);
    }
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.58, 1.08, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots, brakeMeshes, sirenRed, sirenBlue };
}

export function createHelicopter(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const tealBody = new THREE.MeshPhysicalMaterial({
    color: 0x0d7a72,
    roughness: 0.26,
    metalness: 0.35,
    clearcoat: 0.9,
  });
  const amberTrim = new THREE.MeshStandardMaterial({
    color: 0xffb020,
    roughness: 0.35,
    metalness: 0.3,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x22201f, roughness: 0.55, metalness: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8be2f0,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.55,
  });

  // Landing skids
  [-1.05, 1.05].forEach((x) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), darkMetal);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(x, 0.18, 0.1);
    const strutF = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 8), darkMetal);
    strutF.position.set(x * 0.85, 0.58, 0.85);
    strutF.rotation.z = x > 0 ? 0.35 : -0.35;
    const strutB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 8), darkMetal);
    strutB.position.set(x * 0.85, 0.58, -0.75);
    strutB.rotation.z = x > 0 ? 0.35 : -0.35;
    group.add(skid, strutF, strutB);
  });

  // Main fuselage cabin
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.35, 3.1), tealBody);
  hull.position.set(0, 1.5, 0.05);
  hull.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 3.16), amberTrim);
  stripe.position.set(0, 1.25, 0.05);
  // Glass cockpit canopy dome
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.96, 16, 12), glass);
  canopy.scale.set(0.98, 0.72, 1.18);
  canopy.position.set(0, 1.62, 1.35);
  group.add(hull, stripe, canopy);

  // Tail boom & stabilizer fin
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 3.6, 10), tealBody);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.62, -3.15);
  boom.castShadow = true;
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 0.78), amberTrim);
  fin.position.set(0, 2.05, -4.7);
  group.add(boom, fin);

  // Main spinning rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.55, 0.05);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.65, 10), darkMetal);
  mast.position.y = -0.25;
  mainRotor.add(mast);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 7.6), darkMetal);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.castShadow = true;
    mainRotor.add(blade);
  }
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.18, 12), amberTrim);
  mainRotor.add(hubCap);
  group.add(mainRotor);

  // Tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.22, 2.05, -4.85);
  const tBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.55, 0.16), darkMetal);
  const tBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.55), darkMetal);
  tailRotor.add(tBlade1, tBlade2);
  group.add(tailRotor);

  // Ground shadow circle
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  return { group, wheels, mainRotor, tailRotor };
}

export function createHelipad(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.3, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x423e3a, roughness: 0.88 })
  );
  base.position.y = 0.14;
  base.receiveShadow = true;
  g.add(base);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.4, 4.95, 32),
    new THREE.MeshBasicMaterial({ color: 0xffb020, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.3;
  g.add(ring);

  // "H" marking
  const hMat = new THREE.MeshBasicMaterial({ color: 0xf4ece1, side: THREE.DoubleSide });
  const barL = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 4.2), hMat);
  barL.rotation.x = -Math.PI / 2;
  barL.position.set(-1.35, 0.31, 0);
  const barR = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 4.2), hMat);
  barR.rotation.x = -Math.PI / 2;
  barR.position.set(1.35, 0.31, 0);
  const barC = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.65), hMat);
  barC.rotation.x = -Math.PI / 2;
  barC.position.set(0, 0.31, 0);
  g.add(barL, barR, barC);

  return g;
}

export function createEnterableCafe(roofTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1dcc0, roughness: 0.84 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x6b513e, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.78 });
  const tealTrim = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.62 });

  // Interior floor (flush slightly above ground)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 9.6), floorMat);
  floor.position.y = 0.07;
  floor.receiveShadow = true;
  g.add(floor);

  // Back wall
  const back = new THREE.Mesh(new THREE.BoxGeometry(10.6, 4.8, 0.45), wallMat);
  back.position.set(0, 2.4, -4.6);
  back.castShadow = true;
  back.receiveShadow = true;
  g.add(back);

  // Side walls
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 9.6), wallMat);
  left.position.set(-5.1, 2.4, 0);
  left.castShadow = true;
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 9.6), wallMat);
  right.position.set(5.1, 2.4, 0);
  right.castShadow = true;
  g.add(left, right);

  // Front facade split with wide open walk-in doorway!
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.8, 0.45), wallMat);
  frontL.position.set(-3.7, 2.4, 4.6);
  frontL.castShadow = true;
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.8, 0.45), wallMat);
  frontR.position.set(3.7, 2.4, 4.6);
  frontR.castShadow = true;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.35, 0.5), tealTrim);
  lintel.position.set(0, 4.12, 4.6);
  g.add(frontL, frontR, lintel);

  // Terracotta cafe roof
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(8.2, 2.6, 4),
    new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.82 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.0;
  roof.castShadow = true;
  g.add(roof);

  // Front awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 1.9), tealTrim);
  awning.position.set(0, 3.45, 5.55);
  awning.rotation.x = 0.25;
  g.add(awning);

  // Interior service counter + warm brass pendant lamps
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.05, 1.15), woodMat);
  counter.position.set(0, 0.6, -2.2);
  counter.castShadow = true;
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.12, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xe6d3b3, roughness: 0.45 })
  );
  counterTop.position.set(0, 1.18, -2.2);
  g.add(counter, counterTop);

  // Cafe tables
  [-2.8, 2.8].forEach((tx) => {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), woodMat);
    tbl.position.set(tx, 0.82, 1.6);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.78, 8), woodMat);
    leg.position.set(tx, 0.42, 1.6);
    g.add(tbl, leg);
  });

  // Warm interior lights (point light inside for cozy glow!)
  const interiorLight = new THREE.PointLight(0xffcb78, 1.8, 18, 1.6);
  interiorLight.position.set(0, 3.7, 0);
  g.add(interiorLight);

  [-2.2, 2.2].forEach((lx) => {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xffb347, emissiveIntensity: 1.4 })
    );
    bulb.position.set(lx, 3.85, 0.4);
    g.add(bulb);
  });

  return g;
}

export interface NpcBundle {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
}

export function createNpcPedestrian(shirtHex: number, bottomHex: number): NpcBundle {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xb98055, roughness: 0.76 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.82 });
  const bottom = new THREE.MeshStandardMaterial({ color: bottomHex, roughness: 0.85 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.9 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.26), shirt);
  torso.position.y = 1.15;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skin);
  head.position.y = 1.72;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  cap.position.set(0, 1.74, -0.02);
  group.add(torso, head, cap);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.13, 0.82, 0);
  const ll = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.76, 0.2), bottom);
  ll.position.y = -0.38;
  leftLeg.add(ll);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.13, 0.82, 0);
  const rl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.76, 0.2), bottom);
  rl.position.y = -0.38;
  rightLeg.add(rl);

  group.add(leftLeg, rightLeg);
  return { group, leftLeg, rightLeg };
}

export function createEnterableGarage(): THREE.Group {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6f6860, roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x3b3836, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55, metalness: 0.35 });
  const amberTrim = new THREE.MeshStandardMaterial({ color: 0xffb020, roughness: 0.45, metalness: 0.25 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3f, roughness: 0.88 });

  // Garage floor slab
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 10.6), floorMat);
  floor.position.y = 0.07;
  floor.receiveShadow = true;
  g.add(floor);

  // Yellow hazard bay stripes on floor
  [-2.6, 2.6].forEach((bx) => {
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 8.6),
      new THREE.MeshBasicMaterial({ color: 0xffb020 })
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(bx, 0.15, 0.2);
    g.add(stripe);
  });

  // Back wall
  const back = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.2, 0.45), concreteMat);
  back.position.set(0, 2.6, -5.1);
  back.castShadow = true;
  back.receiveShadow = true;
  g.add(back);

  // Side walls
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 10.6), concreteMat);
  left.position.set(-5.5, 2.6, 0);
  left.castShadow = true;
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 10.6), concreteMat);
  right.position.set(5.5, 2.6, 0);
  right.castShadow = true;
  g.add(left, right);

  // Wide drive-in bay lintel + narrow front piers (faces local +Z)
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.2, 0.45), concreteMat);
  frontL.position.set(-4.7, 2.6, 5.1);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.2, 0.45), concreteMat);
  frontR.position.set(4.7, 2.6, 5.1);
  const header = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 0.55), roofMat);
  header.position.set(0, 4.65, 5.1);
  const neonStrip = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.16, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xffe5a8, emissive: 0xffb020, emissiveIntensity: 1.45 })
  );
  neonStrip.position.set(0, 4.08, 5.38);
  g.add(frontL, frontR, header, neonStrip);

  // Sloped corrugated roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 11.6), roofMat);
  roof.position.set(0, 5.35, 0);
  roof.rotation.x = 0.04;
  roof.castShadow = true;
  g.add(roof);

  // Workbench & stacked spice crates against back wall
  const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.96, 1.1), amberTrim);
  bench.position.set(-2.4, 0.56, -4.1);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.0), crateMat);
  c1.position.set(2.8, 0.52, -3.9);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), crateMat);
  c2.position.set(3.9, 0.5, -3.8);
  const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), crateMat);
  c3.position.set(3.2, 1.35, -3.85);
  g.add(bench, c1, c2, c3);

  // Warm overhead garage lamp
  const workLight = new THREE.PointLight(0xffd088, 2.0, 20, 1.5);
  workLight.position.set(0, 4.1, 0.2);
  g.add(workLight);

  return g;
}

export function createStuntRamp(): THREE.Group {
  const g = new THREE.Group();
  const rampMat = new THREE.MeshStandardMaterial({ color: 0x383431, roughness: 0.78 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffb020 });
  const tealRail = new THREE.MeshStandardMaterial({ color: 0x04b4a2, roughness: 0.45, metalness: 0.4 });

  // Wedge ramp built with ExtrudeGeometry (slopes UP from -Z toward +Z)
  const shape = new THREE.Shape();
  shape.moveTo(-4.4, 0);
  shape.lineTo(4.4, 0);
  shape.lineTo(4.4, 2.35);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 4.8, bevelEnabled: false });
  geo.translate(0, 0, -2.4);
  geo.rotateY(-Math.PI / 2); // now rises along +Z
  const wedge = new THREE.Mesh(geo, rampMat);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  g.add(wedge);

  // Painted chevron stripes across surface
  const slopeAngle = Math.atan2(2.35, 8.8);
  for (let i = -2; i <= 2; i++) {
    const t = (i + 2.5) / 5;
    const z = -4.4 + t * 8.8;
    const y = t * 2.35 + 0.04;
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.05, 0.34), stripeMat);
    s.position.set(0, y, z);
    s.rotation.x = -slopeAngle;
    g.add(s);
  }

  // Side accent rails
  [-2.42, 2.42].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 9.1), tealRail);
    rail.position.set(x, 1.24, 0);
    rail.rotation.x = -slopeAngle;
    g.add(rail);
  });

  return g;
}

export function createHarborPier(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5335, roughness: 0.9 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x4b3322, roughness: 0.92 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.85 });

  // Main wooden deck extending west from seawall
  const deck = new THREE.Mesh(new THREE.BoxGeometry(19, 0.32, 7.6), woodMat);
  deck.position.set(-9.5, 0.16, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  g.add(deck);

  // Pilings into water
  for (let x = -3; x >= -18; x -= 5) {
    [-3.3, 3.3].forEach((z) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 8), postMat);
      piling.position.set(x, -0.5, z);
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.72, 8), postMat);
      bollard.position.set(x, 0.65, z);
      g.add(piling, bollard);
    });
  }

  // Pier lantern post at tip
  const lanternPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x262321, metalness: 0.7, roughness: 0.45 })
  );
  lanternPole.position.set(-18.2, 2.0, -3.1);
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffb020, emissiveIntensity: 1.5 })
  );
  lanternBulb.position.set(-18.2, 4.0, -3.1);
  g.add(lanternPole, lanternBulb);

  // Cargo spice crates near end
  const crateA = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.2), crateMat);
  crateA.position.set(-15.5, 0.85, 2.1);
  const crateB = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), crateMat);
  crateB.position.set(-14.0, 0.75, 2.4);
  g.add(crateA, crateB);

  return g;
}

export function createMissionBeacon(hexColor = 0xffb020): {
  group: THREE.Group;
  ring: THREE.Mesh;
  pillar: THREE.Mesh;
} {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.35, 32),
    new THREE.MeshBasicMaterial({
      color: hexColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.24;

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 2.35, 26, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: hexColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  pillar.position.y = 13;

  group.add(ring, pillar);
  return { group, ring, pillar };
}

export function createSkyRing(): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffc857,
    emissive: 0xffb020,
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.35,
  });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.42, 12, 32), mat);
  return torus;
}

export function createGpsArrow(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffb020,
    emissive: 0xff9e00,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  // Arrowhead pointing along +Z
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), mat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 0.52;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.72), mat);
  shaft.position.z = -0.18;
  g.add(cone, shaft);
  return g;
}

export function createBazaarStall(awningHex = 0xd97706): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.88 });
  const awningMat = new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.74 });
  const spiceColors = [0xd9480f, 0xf59f00, 0x2b8a3e];

  // Counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.4), wood);
  counter.position.y = 0.48;
  counter.castShadow = true;
  g.add(counter);

  // Corner poles
  [
    [-1.45, -0.6],
    [1.45, -0.6],
    [-1.45, 0.6],
    [1.45, 0.6],
  ].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.55, 6), wood);
    pole.position.set(px, 1.28, pz);
    g.add(pole);
  });

  // Slanted cloth canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 2.1), awningMat);
  canopy.position.set(0, 2.58, 0.1);
  canopy.rotation.x = 0.18;
  canopy.castShadow = true;
  g.add(canopy);

  // Spice baskets
  spiceColors.forEach((hex, idx) => {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.26, 10),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82 })
    );
    bowl.position.set(-0.9 + idx * 0.9, 1.08, 0.15);
    g.add(bowl);
  });

  return g;
}

export function createWelcomeArch(): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xebd7b8, roughness: 0.8 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 });
  const amberGlow = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffb020,
    emissiveIntensity: 1.2,
  });

  [-6.8, 6.8].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.4, 1.1), stone);
    pillar.position.set(x, 3.2, 0);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 1.45), teal);
    cap.position.set(x, 6.5, 0);
    g.add(pillar, cap);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.15, 0.95), teal);
  beam.position.set(0, 6.95, 0);
  beam.castShadow = true;
  const crest = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 1.05), stone);
  crest.position.set(0, 7.65, 0);
  g.add(beam, crest);

  // Warm arch globe lights
  [-4.4, 0, 4.4].forEach((x) => {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), amberGlow);
    globe.position.set(x, 6.22, 0);
    g.add(globe);
  });

  return g;
}

export function createSeagull(): {
  group: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xf7f7f2, side: THREE.DoubleSide });
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.28), mat);
  wingL.position.x = -0.46;
  wingL.rotation.x = Math.PI / 2;
  const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.28), mat);
  wingR.position.x = 0.46;
  wingR.rotation.x = Math.PI / 2;
  group.add(wingL, wingR);
  return { group, wingL, wingR };
}

export function createSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    topColor: { value: THREE.Color };
    horizonColor: { value: THREE.Color };
    sunDir: { value: THREE.Vector3 };
    sunColor: { value: THREE.Color };
    starAlpha: { value: number };
  };
} {
  const uniforms = {
    topColor: { value: new THREE.Color(0x2878b5) },
    horizonColor: { value: new THREE.Color(0xbce8ee) },
    sunDir: { value: new THREE.Vector3(-0.6, 0.25, -0.5).normalize() },
    sunColor: { value: new THREE.Color(0xffe7ad) },
    starAlpha: { value: 0.0 },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float starAlpha;
      varying vec3 vWorldPos;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 sky = mix(horizonColor, topColor, pow(h, 0.52));
        float sunAmt = max(dot(dir, normalize(sunDir)), 0.0);
        sky += sunColor * pow(sunAmt, 24.0) * 0.48;
        sky += sunColor * pow(sunAmt, 240.0) * 0.9;
        if (starAlpha > 0.01 && dir.y > 0.08) {
          float s = hash(floor(dir.xz / max(dir.y, 0.15) * 90.0));
          if (s > 0.992) sky += vec3(0.95, 0.96, 1.0) * starAlpha * smoothstep(0.08, 0.45, dir.y);
        }
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(340, 24, 16), mat);
  return { mesh, uniforms };
}

export function createBeachUmbrella(colorHex = 0xd9480f): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 2.7, 8),
    new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.85 })
  );
  pole.position.y = 1.35;
  pole.castShadow = true;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.85, 0.78, 8),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.75, side: THREE.DoubleSide })
  );
  canopy.position.y = 2.65;
  canopy.castShadow = true;
  // Wooden beach lounger beside umbrella
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
  const cushion = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.8 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 1.9), frameMat);
  bed.position.set(1.15, 0.34, 0);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 1.78), cushion);
  pad.position.set(1.15, 0.44, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 0.65), cushion);
  back.position.set(1.15, 0.62, -0.78);
  back.rotation.x = 0.55;
  g.add(pole, canopy, bed, pad, back);
  return g;
}

export function createLifeguardTower(): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xe6d6be, roughness: 0.82 });
  const red = new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.65 });
  [
    [-1.1, -1.1],
    [1.1, -1.1],
    [-1.1, 1.1],
    [1.1, 1.1],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), wood);
    leg.position.set(lx, 1.8, lz);
    leg.castShadow = true;
    g.add(leg);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 3.0), wood);
  deck.position.y = 3.55;
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.85, 2.1), wood);
  booth.position.y = 4.55;
  booth.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.95, 4), red);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.95;
  roof.castShadow = true;
  g.add(deck, booth, roof);
  return g;
}

export function createPoliceStation(): THREE.Group {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.78 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x163156, roughness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x264458, roughness: 0.18, metalness: 0.35 });
  const redBeacon = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xd9261c, emissiveIntensity: 1.4 });
  const blueBeacon = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.4 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(13, 6.2, 10), white);
  base.position.y = 3.1;
  base.castShadow = true;
  base.receiveShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(13.25, 1.05, 10.25), navy);
  band.position.y = 5.8;
  const portico = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.4, 2.6), navy);
  portico.position.set(0, 3.3, 6.1);
  const winBand = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.4, 0.2), glass);
  winBand.position.set(0, 4.1, 5.05);
  const beaconL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), redBeacon);
  beaconL.position.set(-1.1, 6.6, 4.2);
  const beaconR = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), blueBeacon);
  beaconR.position.set(1.1, 6.6, 4.2);
  g.add(base, band, portico, winBand, beaconL, beaconR);
  return g;
}

export function createIndustrialWarehouse(metalTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ map: metalTex, roughness: 0.65, metalness: 0.35 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3f464d, roughness: 0.72, metalness: 0.4 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.6, metalness: 0.5 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(16, 7.6, 12), metal);
  body.position.y = 3.8;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.5, 12.8), roofMat);
  roof.position.y = 7.8;
  const bay = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.2, 0.28), doorMat);
  bay.position.set(-3.2, 2.1, 6.08);
  const bay2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.2, 0.28), doorMat);
  bay2.position.set(3.2, 2.1, 6.08);
  g.add(body, roof, bay, bay2);
  return g;
}

export function createHighwayFlyover(): THREE.Group {
  const g = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x56524f, roughness: 0.88 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc5, roughness: 0.72 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.1, 148), deckMat);
  deck.position.y = 10.2;
  deck.castShadow = true;
  deck.receiveShadow = true;
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 148), railMat);
  railL.position.set(-5.1, 11.2, 0);
  const railR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 148), railMat);
  railR.position.set(5.1, 11.2, 0);
  g.add(deck, railL, railR);

  for (let z = -60; z <= 60; z += 30) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 10.0, 12), railMat);
    pier.position.set(0, 5.0, z);
    pier.castShadow = true;
    g.add(pier);
  }
  return g;
}

export function createTrafficSignal(): {
  group: THREE.Group;
  red: THREE.Mesh;
  amber: THREE.Mesh;
  green: THREE.Mesh;
} {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.45, metalness: 0.75 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 8), steel);
  pole.position.y = 2.7;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), steel);
  arm.position.set(1.15, 5.2, 0);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.25, 0.34), steel);
  box.position.set(2.15, 4.95, 0);

  const mkLight = (hex: number, y: number) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.25 })
    );
    m.position.set(2.15, y, 0.16);
    return m;
  };
  const red = mkLight(0xef4444, 5.34);
  const amber = mkLight(0xfbbf24, 4.95);
  const green = mkLight(0x22c55e, 4.56);
  group.add(pole, arm, box, red, amber, green);
  return { group, red, amber, green };
}

export function createCommsTower(): { group: THREE.Group; beacon: THREE.Mesh } {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x7c858e, roughness: 0.5, metalness: 0.72 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc83a2d, roughness: 0.5 });

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 1.4, 24, 4), steel);
  mast.position.y = 12;
  mast.castShadow = true;
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 2.4), redMat);
  band1.position.y = 8;
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1.5), redMat);
  band2.position.y = 16;
  const dish = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.65, 12), new THREE.MeshStandardMaterial({ color: 0xf4efe8, roughness: 0.4 }));
  dish.rotation.z = Math.PI / 2;
  dish.position.set(0.95, 19.5, 0);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff261b, emissiveIntensity: 2.2 })
  );
  beacon.position.y = 24.2;
  group.add(mast, band1, band2, dish, beacon);
  return { group, beacon };
}

export function createElectricalPanel(): { group: THREE.Group; led: THREE.Mesh } {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.9, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x4f5861, roughness: 0.55, metalness: 0.55 })
  );
  box.position.y = 0.95;
  box.castShadow = true;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.25, 0.78),
    new THREE.MeshBasicMaterial({ color: 0xffb020 })
  );
  stripe.position.y = 1.45;
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.8 })
  );
  led.position.set(0, 1.72, 0.36);
  group.add(box, stripe, led);
  return { group, led };
}

export function createCityBus(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];
  const brakeMeshes: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a5f6b,
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.72,
  });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.42 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xffb020, roughness: 0.38 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d3442,
    roughness: 0.12,
    transparent: true,
    opacity: 0.74,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22201f, roughness: 0.72 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffe49e,
    emissiveIntensity: 1.0,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xc81e1e,
    emissiveIntensity: 0.85,
  });

  // Lower body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.15, 7.8), bodyMat);
  lower.position.set(0, 1.05, 0);
  lower.castShadow = true;
  lower.receiveShadow = true;
  // Upper cream cabin
  const upper = new THREE.Mesh(new THREE.BoxGeometry(2.36, 1.38, 7.72), creamMat);
  upper.position.set(0, 2.3, 0);
  upper.castShadow = true;
  // Roof cap & amber trim
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 7.9), bodyMat);
  roof.position.set(0, 3.06, 0);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.2, 7.84), accentMat);
  belt.position.set(0, 1.56, 0);
  // Window wrap
  const windows = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 7.25), glassMat);
  windows.position.set(0, 2.28, 0.1);
  // Front destination sign box
  const destBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.28, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x111518, emissive: 0xffb020, emissiveIntensity: 0.8 })
  );
  destBox.position.set(0, 2.86, 3.9);
  // Bumpers
  const bumpF = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.26, 0.22), darkMat);
  bumpF.position.set(0, 0.56, 3.95);
  const bumpB = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.26, 0.22), darkMat);
  bumpB.position.set(0, 0.56, -3.95);
  group.add(lower, upper, roof, belt, windows, destBox, bumpF, bumpB);

  [-0.84, 0.84].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 12), headGlow);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(x, 0.92, 3.92);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), tailGlow.clone());
    tl.position.set(x, 0.95, -3.92);
    brakeMeshes.push(tl);
    group.add(hl, tl);
  });

  const wCoords: [number, number, number, boolean][] = [
    [-1.16, 0.46, 2.35, true],
    [1.16, 0.46, 2.35, true],
    [-1.16, 0.46, -2.35, false],
    [1.16, 0.46, -2.35, false],
  ];
  wCoords.forEach(([x, y, z, isFront]) => {
    const w = makeTire(0.46, 0.28);
    wheels.push(w);
    if (isFront) {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      p.add(w);
      frontPivots.push(p);
      group.add(p);
    } else {
      w.position.set(x, y, z);
      group.add(w);
    }
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.45, 1.32, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots, brakeMeshes };
}

export interface NamedCharacterBundle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
}

export function createNamedCharacter(opts: {
  shirtHex: number;
  bottomHex: number;
  skinHex?: number;
  hasBeard?: boolean;
  hasSunglasses?: boolean;
  hasCap?: boolean;
  hasScarf?: boolean;
}): NamedCharacterBundle {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const skin = new THREE.MeshStandardMaterial({ color: opts.skinHex ?? 0xb98055, roughness: 0.72 });
  const shirt = new THREE.MeshStandardMaterial({ color: opts.shirtHex, roughness: 0.78 });
  const bottom = new THREE.MeshStandardMaterial({ color: opts.bottomHex, roughness: 0.85 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x1b1614, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x262321, roughness: 0.7 });

  // Torso & collar
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.25), bottom);
  pelvis.position.y = 0.86;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.28), shirt);
  torso.position.y = 1.24;
  torso.castShadow = true;
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.07, 0.27),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.6 })
  );
  belt.position.y = 0.94;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.14, 10), skin);
  neck.position.y = 1.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), skin);
  head.position.y = 1.78;
  head.castShadow = true;
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hair
  );
  hairCap.position.set(0, 1.81, -0.02);
  bodyGroup.add(pelvis, torso, belt, neck, head, hairCap);

  if (opts.hasBeard) {
    const beard = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.13, 0.14),
      hair
    );
    beard.position.set(0, 1.68, 0.13);
    bodyGroup.add(beard);
  }
  if (opts.hasSunglasses) {
    const shades = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.075, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.18, metalness: 0.8 })
    );
    shades.position.set(0, 1.8, 0.19);
    bodyGroup.add(shades);
  }
  if (opts.hasCap) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.22, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 })
    );
    cap.position.set(0, 1.94, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.035, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x121820, roughness: 0.5 })
    );
    visor.position.set(0, 1.9, 0.19);
    bodyGroup.add(cap, visor);
  }
  if (opts.hasScarf) {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.055, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xffb020, roughness: 0.78 })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.56;
    bodyGroup.add(scarf);
  }

  // Arms
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.35, 1.48, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.18), shirt);
    sleeve.position.y = -0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.34, 0.14), skin);
    arm.position.y = -0.44;
    pivot.add(sleeve, arm);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs
  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.82, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), bottom);
    leg.position.y = -0.36;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.29), shoeMat);
    shoe.position.set(0, -0.76, 0.04);
    pivot.add(leg, shoe);
    group.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, bodyGroup, leftLeg, rightLeg, leftArm, rightArm };
}

export function createCityTower(height = 24, accentHex = 0x0f766e): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x8b959e, roughness: 0.62, metalness: 0.22 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x203a4f,
    emissive: 0x1e405a,
    emissiveIntensity: 0.28,
    roughness: 0.16,
    metalness: 0.68,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.48, metalness: 0.35 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(12, height, 11), baseMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Horizontal glowing window bands
  for (let y = 4; y < height - 2; y += 3.6) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(12.22, 1.35, 11.22), glassMat);
    band.position.y = y;
    g.add(band);
  }
  const crown = new THREE.Mesh(new THREE.BoxGeometry(12.8, 1.0, 11.8), trimMat);
  crown.position.y = height + 0.4;
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.6, 3.2), baseMat);
  acUnit.position.set(2.2, height + 1.5, -1.6);
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.22, 5.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xd0d6dc, metalness: 0.8, roughness: 0.3 })
  );
  spire.position.set(-2.5, height + 3.1, 0);
  g.add(crown, acUnit, spire);
  return g;
}

export function createPowerSubstation(): THREE.Group {
  const g = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: 0x626669, roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x3b454f, roughness: 0.5, metalness: 0.65 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xf59f00, roughness: 0.48 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 8), concrete);
  pad.position.y = 0.15;
  g.add(pad);

  [-2.6, 0, 2.6].forEach((tx) => {
    const tank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.8, 2.6), steel);
    tank.position.set(tx, 1.55, 0);
    tank.castShadow = true;
    const ins1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 8), yellow);
    ins1.position.set(tx - 0.35, 3.35, 0);
    const ins2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 8), yellow);
    ins2.position.set(tx + 0.35, 3.35, 0);
    g.add(tank, ins1, ins2);
  });

  // Overhead bus bar
  const bar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 0.16), yellow);
  bar.position.set(0, 4.1, 0);
  g.add(bar);
  return g;
}

export function createSouthIndianHouse(wallHex = 0xe9d3b4, roofHex = 0xa84a2a): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.84 });
  const roof = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.8 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.2, 7.6), wall);
  body.position.y = 2.1;
  body.castShadow = true;
  body.receiveShadow = true;
  const porch = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.28, 2.0), trim);
  porch.position.set(0, 2.9, 4.5);
  [-3.8, 3.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.8, 8), wall);
    col.position.set(px, 1.4, 5.2);
    g.add(col);
  });
  const topRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.2, 4), roof);
  topRoof.rotation.y = Math.PI / 4;
  topRoof.position.y = 5.3;
  topRoof.castShadow = true;
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 1.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.6 })
  );
  tank.position.set(2.4, 4.75, -1.8);
  g.add(body, porch, topRoof, tank);
  return g;
}

export function createEvidencePickup(): THREE.Group {
  const g = new THREE.Group();
  const env = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.56, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0x8be9f5,
      emissive: 0x04b4a2,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    })
  );
  env.position.y = 1.05;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.12, 24),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  g.add(env, ring);
  return g;
}

export function createZebraCrossing(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xe6e0d4, transparent: true, opacity: 0.78 });
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 3.8), mat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(i * 1.45, 0.035, 0);
    g.add(stripe);
  }
  return g;
}

export function createRainPuddle(radius = 2.8): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 18),
    new THREE.MeshStandardMaterial({
      color: 0x4b6e82,
      roughness: 0.06,
      metalness: 0.9,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.visible = false;
  return m;
}

export function createOverheadUtilitySpan(spanWidth = 14.4): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b4238, roughness: 0.9 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x16191f });
  const insMat = new THREE.MeshStandardMaterial({ color: 0x8fa3b0, roughness: 0.3, metalness: 0.4 });
  const half = spanWidth / 2;

  [-half, half].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 8), poleMat);
    pole.position.set(px, 3.8, 0);
    pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.5), poleMat);
    arm.position.set(px, 7.05, 0);
    g.add(pole, arm);
    [-0.55, 0.55].forEach((iz) => {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6), insMat);
      ins.position.set(px, 7.18, iz);
      g.add(ins);
    });
  });

  // Two sagging catenary overhead cables across the street
  [-0.55, 0.55].forEach((wz, idx) => {
    const sag = idx === 0 ? 0.95 : 1.25;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-half, 7.22, wz),
      new THREE.Vector3(0, 7.22 - sag, wz),
      new THREE.Vector3(half, 7.22, wz)
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.025, 4, false), wireMat);
    g.add(tube);
  });

  return g;
}

export function createSignBoard(
  texture: THREE.CanvasTexture,
  width = 5.4,
  height = 1.65,
  emissiveIntensity = 0.45
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.5, metalness: 0.6 })
  );
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity,
    roughness: 0.35,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = 0.09;
  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  backFace.position.z = -0.09;
  backFace.rotation.y = Math.PI;
  g.add(frame, face, backFace);
  return g;
}

export function createStreetBillboard(texture: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.7 });
  [-2.6, 2.6].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 9.2, 8), steelMat);
    leg.position.set(px, 4.6, 0);
    leg.castShadow = true;
    g.add(leg);
  });
  const board = createSignBoard(texture, 8.6, 2.75, 0.58);
  board.position.set(0, 9.8, 0);
  g.add(board);
  return g;
}

export function createRoadsideShrub(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const leafA = new THREE.MeshStandardMaterial({ color: 0x2f6b32, roughness: 0.9 });
  const leafB = new THREE.MeshStandardMaterial({ color: 0x45853b, roughness: 0.88 });
  const parts: [number, number, number, number, THREE.MeshStandardMaterial][] = [
    [0, 0.45, 0, 0.65, leafA],
    [0.52, 0.38, 0.2, 0.48, leafB],
    [-0.48, 0.35, -0.15, 0.45, leafB],
    [0.12, 0.58, -0.25, 0.42, leafA],
  ];
  parts.forEach(([x, y, z, r, mat]) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    s.position.set(x, y, z);
    s.castShadow = true;
    g.add(s);
  });
  g.scale.setScalar(scale);
  return g;
}

export function createOilDrumCluster(): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xb91c1c, 0x0f766e, 0xd97706];
  [
    [0, 0, colors[0]],
    [0.68, 0.22, colors[1]],
    [0.3, -0.58, colors[2]],
  ].forEach(([x, z, c]) => {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.96, 12),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.52, metalness: 0.45 })
    );
    drum.position.set(x, 0.48, z);
    drum.castShadow = true;
    g.add(drum);
  });
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.82, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x8d633d, roughness: 0.9 })
  );
  crate.position.set(-0.75, 0.41, -0.25);
  crate.rotation.y = 0.22;
  crate.castShadow = true;
  g.add(crate);
  return g;
}

export function createCloudPuff(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.62,
    fog: false,
    depthWrite: false,
  });
  [
    [0, 0, 0, 6.2],
    [5.8, -0.8, 0.5, 4.6],
    [-5.6, -1.0, -0.4, 4.8],
    [2.4, 1.8, -0.3, 4.2],
  ].forEach(([x, y, z, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    p.scale.set(1.5, 0.55, 0.9);
    p.position.set(x, y, z);
    g.add(p);
  });
  g.scale.setScalar(scale);
  return g;
}

// =========================================================================
// V4 EXPANSION: MOTORCYCLE, PLANE, DRIVABLE SHIP, AIRPORT, SHOP & TARGETS
// =========================================================================

export function createSportMotorcycle(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const brakeMeshes: THREE.Mesh[] = [];

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0xd93829,
    roughness: 0.2,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  const frameDark = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.55, metalness: 0.72 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.14, metalness: 0.96 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.85 });

  // Engine block + chassis core
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.74), frameDark);
  engine.position.set(0, 0.52, -0.05);
  engine.castShadow = true;
  group.add(engine);

  // Sculpted fuel tank
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.72, 12), bodyPaint);
  tank.rotation.x = Math.PI / 2 - 0.18;
  tank.scale.set(1.05, 1, 0.88);
  tank.position.set(0, 0.94, 0.12);
  tank.castShadow = true;
  group.add(tank);

  // Front fairing & windscreen
  const fairing = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 6), bodyPaint);
  fairing.rotation.x = Math.PI / 2;
  fairing.position.set(0, 0.92, 0.68);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.28, 0.08),
    new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.06, transparent: true, opacity: 0.72 })
  );
  visor.position.set(0, 1.12, 0.58);
  visor.rotation.x = -0.58;
  group.add(fairing, visor);

  // Split sport seat + tail cowl
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.72), leather);
  seat.position.set(0, 0.84, -0.45);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.56), bodyPaint);
  tail.position.set(0, 0.94, -0.82);
  tail.rotation.x = 0.22;
  group.add(seat, tail);

  // Twin swept chrome exhaust
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.95, 10), chrome);
  exhaust.rotation.x = Math.PI / 2 - 0.28;
  exhaust.position.set(0.26, 0.46, -0.55);
  group.add(exhaust);

  // Front fork tubes + clip-on handlebars
  const fwPivot = new THREE.Group();
  fwPivot.position.set(0, 0.34, 0.82);
  const fw = makeTire(0.34, 0.14);
  fwPivot.add(fw);
  [-0.14, 0.14].forEach((fx) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.78, 8), chrome);
    fork.position.set(fx, 0.36, -0.14);
    fork.rotation.x = -0.34;
    fwPivot.add(fork);
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.74, 8), frameDark);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.72, -0.26);
  fwPivot.add(bar);

  const rw = makeTire(0.35, 0.19);
  rw.position.set(0, 0.35, -0.78);
  wheels.push(fw, rw);
  group.add(fwPivot, rw);

  // LED Headlight & Tail brake bar
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0xfef3c7, emissiveIntensity: 1.5 })
  );
  head.position.set(0, 0.9, 0.96);
  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.1 })
  );
  tailLight.position.set(0, 0.96, -1.1);
  brakeMeshes.push(tailLight);
  group.add(head, tailLight);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.42, 1.18, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  return { group, wheels, frontPivots: [fwPivot], brakeMeshes };
}

export function createAirportPlane(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const fuselagePaint = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.95,
  });
  const accentPaint = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.4 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.35 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.78 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.45, clearcoat: 1 });

  // Tapered fuselage body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 7.6, 16), fuselagePaint);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 1.9, 0.2);
  body.castShadow = true;
  group.add(body);

  // Nose cone & tail cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 16), amber);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.9, 5.1);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.12, 3.6, 16), fuselagePaint);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 1.95, -5.4);
  group.add(nose, tailCone);

  // Tinted cockpit canopy
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), glass);
  cockpit.scale.set(0.95, 0.65, 1.85);
  cockpit.position.set(0, 2.55, 2.35);
  group.add(cockpit);

  // Main swept wings + wingtip strobes
  const wing = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.24, 2.45), accentPaint);
  wing.position.set(0, 1.75, 0.2);
  wing.castShadow = true;
  group.add(wing);

  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  strobeL.position.set(-7.2, 1.75, 0.2);
  const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  strobeR.position.set(7.2, 1.75, 0.2);
  group.add(strobeL, strobeR);

  // Vertical tail fin & horizontal stabilizers
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 2.1), accentPaint);
  vFin.position.set(0, 3.25, -5.6);
  const hFin = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.3), fuselagePaint);
  hFin.position.set(0, 2.05, -5.9);
  group.add(vFin, hFin);

  // Nose spinning propeller hub
  const propPivot = new THREE.Group();
  propPivot.position.set(0, 1.9, 6.28);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.08), metal);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.08), metal);
  propPivot.add(blade1, blade2);
  group.add(propPivot);

  // Tricycle landing gear
  [
    [0, 0.45, 3.6],
    [-2.4, 0.45, -0.4],
    [2.4, 0.45, -0.4],
  ].forEach(([gx, gy, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8), metal);
    strut.position.set(gx, gy + 0.65, gz);
    const w = makeTire(0.42, 0.24);
    w.position.set(gx, gy, gz);
    wheels.push(w);
    group.add(strut, w);
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.05, 0.72, 1);
  shadow.position.y = 0.03;
  group.add(shadow);

  return { group, wheels, mainRotor: propPivot };
}

export function createDrivableShip(): VehicleMeshBundle {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x164e63, roughness: 0.58, metalness: 0.25 });
  const redStripe = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const deckWood = new THREE.MeshStandardMaterial({ color: 0x8b5e34, roughness: 0.88 });
  const cabinWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.5 });

  // Lower keel hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.85, 13.5), hullMat);
  hull.position.set(0, 0.65, 0);
  hull.castShadow = true;
  group.add(hull);

  // Tapered bow prow
  const bow = new THREE.Mesh(new THREE.ConeGeometry(3.8, 4.4, 4), hullMat);
  bow.rotation.order = 'YXZ';
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1.04, 1, 0.48);
  bow.position.set(0, 0.68, 8.8);
  group.add(bow);

  // Waterline red stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.78, 0.42, 13.7), redStripe);
  stripe.position.set(0, 0.08, 0);
  group.add(stripe);

  // Wooden main deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 12.6), deckWood);
  deck.position.set(0, 1.62, 0);
  group.add(deck);

  // Multi-level wheelhouse bridge
  const bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.2, 4.2), cabinWhite);
  bridgeBase.position.set(0, 2.75, -2.4);
  bridgeBase.castShadow = true;
  const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.6, 3.0), cabinWhite);
  bridgeTop.position.set(0, 4.55, -2.1);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.72, 2.5), glass);
  bridgeGlass.position.set(0, 4.72, -1.85);
  group.add(bridgeBase, bridgeTop, bridgeGlass);

  // Smokestack & radar mast
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 2.4, 12), redStripe);
  stack.position.set(0, 5.2, -3.5);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 8), cabinWhite);
  mast.position.set(0, 6.8, -2.0);
  const radar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.25), cabinWhite);
  radar.position.set(0, 8.2, -2.0);
  group.add(stack, mast, radar);

  // Bow cargo crates & lifebuoys
  const crate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 2.2), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }));
  crate.position.set(0, 2.3, 2.6);
  group.add(crate);

  const buoyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  [-2.85, 2.85].forEach((bx) => {
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 8, 16), buoyMat);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(bx, 1.5, -1.5);
    group.add(buoy);
  });

  return { group, wheels, mainRotor: radar };
}

export function createAirportTerminal(signTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(24, 9.5, 13),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  base.position.y = 4.75;
  base.castShadow = true;
  base.receiveShadow = true;
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(21.5, 6.8, 13.2),
    new THREE.MeshPhysicalMaterial({ color: 0x0c4a6e, roughness: 0.1, metalness: 0.55, clearcoat: 1 })
  );
  glass.position.y = 4.1;
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(27.5, 0.75, 16.8),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.35 })
  );
  canopy.position.y = 9.9;
  canopy.castShadow = true;
  const sign = createSignBoard(signTex, 10.5, 2.6, 0.65);
  sign.position.set(-12.2, 8.2, 0);
  sign.rotation.y = -Math.PI / 2;
  g.add(base, glass, canopy, sign);
  return g;
}

export function createAtcTower(): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 3.4, 21, 8),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 })
  );
  shaft.position.y = 10.5;
  shaft.castShadow = true;
  const cab = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 2.9, 4.4, 8),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.08, metalness: 0.6, clearcoat: 1 })
  );
  cab.position.y = 22.8;
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.4, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.6 })
  );
  roof.position.y = 25.4;
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.25, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9 })
  );
  spire.position.y = 28.8;
  g.add(shaft, cab, roof, spire);
  return g;
}

export function createAirportHangar(): THREE.Group {
  const g = new THREE.Group();
  const arch = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 16, 16, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.58, side: THREE.DoubleSide })
  );
  arch.rotation.z = Math.PI / 2;
  arch.rotation.y = Math.PI / 2;
  arch.position.y = 0;
  arch.castShadow = true;
  g.add(arch);
  return g;
}

export function createStarArmoryShop(signTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 5.2), wallMat);
  body.position.y = 2.1;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.45, 6.2), trimMat);
  roof.position.y = 4.42;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.8), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
  counter.position.set(0, 0.52, 2.95);
  const glowDoor = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.7),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.35 })
  );
  glowDoor.position.set(0, 1.45, 2.63);
  const sign = createSignBoard(signTex, 5.8, 1.45, 0.82);
  sign.position.set(0, 5.35, 2.8);
  g.add(body, roof, counter, glowDoor, sign);
  return g;
}

export function createShootingTarget(): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 1.75, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.7 })
  );
  post.position.y = 0.875;
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.1, 18),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.5 })
  );
  outer.rotation.x = Math.PI / 2;
  outer.position.y = 2.05;
  const mid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.5 })
  );
  mid.rotation.x = Math.PI / 2;
  mid.position.y = 2.05;
  const bull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 })
  );
  bull.rotation.x = Math.PI / 2;
  bull.position.y = 2.05;
  g.add(post, outer, mid, bull);
  return g;
}

export function createStreetDog(coatHex = 0xb5835a): THREE.Group {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.72), fur);
  body.position.y = 0.4;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.3), fur);
  head.position.set(0, 0.56, 0.4);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), fur);
  snout.position.set(0, 0.52, 0.6);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 6), fur);
  tail.position.set(0, 0.55, -0.4);
  tail.rotation.x = -0.6;
  const legGeo = new THREE.BoxGeometry(0.09, 0.3, 0.09);
  [
    [-0.1, 0.15, 0.26],
    [0.1, 0.15, 0.26],
    [-0.1, 0.15, -0.26],
    [0.1, 0.15, -0.26],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, fur);
    leg.position.set(lx, ly, lz);
    g.add(leg);
  });
  g.add(body, head, snout, tail);
  return g;
}

