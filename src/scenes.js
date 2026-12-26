// All 10 low-poly 1999 Gabriel Knight 3-style 3D Seattle locations.
import * as THREE from "../vendor/three.module.min.js";
import { createCharacter } from "./characters.js";
import {
  bookshelfTexture,
  brickTexture,
  marbleTexture,
  pavementTexture,
  plaidTexture,
  plasterTexture,
  rugTexture,
  signTexture,
  skylineTexture,
  wineRackTexture,
  woodTexture,
} from "./textures.js";

function stdMat(opts) {
  return new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.82, ...opts });
}

function addBox(parent, w, h, d, material, x, y, z, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addWarmLight(parent, x, y, z, color = 0xffd296, intensity = 2.2, dist = 14) {
  const l = new THREE.PointLight(color, intensity, dist, 1.5);
  l.position.set(x, y, z);
  l.castShadow = false;
  parent.add(l);
  return l;
}

function buildRoomShell(group, w, h, d, floorMat, wallMat, ceilColor = 0x261d17) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const back = addBox(group, w, h, 0.25, wallMat, 0, h / 2, -d / 2, false);
  const left = addBox(group, 0.25, h, d, wallMat, -w / 2, h / 2, 0, false);
  const right = addBox(group, 0.25, h, d, wallMat, w / 2, h / 2, 0, false);
  const ceil = addBox(group, w, 0.2, d, stdMat({ color: ceilColor }), 0, h, 0, false);
  void back;
  void left;
  void right;
  void ceil;

  const amb = new THREE.AmbientLight(0xd9cdb8, 0.72);
  const dir = new THREE.DirectionalLight(0xffe4bc, 0.85);
  dir.position.set(4, 8, 6);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  group.add(amb, dir);

  return floor;
}

function makeWineBottle(color = 0x1e4024) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.26, 8), stdMat({ color, roughness: 0.35 }));
  body.position.y = 0.13;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.12, 8), stdMat({ color, roughness: 0.35 }));
  neck.position.y = 0.31;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.09, 8), stdMat({ color: 0xefe3c8 }));
  label.position.y = 0.15;
  g.add(body, neck, label);
  return g;
}

function makeDoor(group, x, z, rotY, color = 0x4b2a17, brass = true) {
  const dg = new THREE.Group();
  dg.position.set(x, 0, z);
  dg.rotation.y = rotY;
  addBox(dg, 1.35, 2.55, 0.14, stdMat({ color: 0x2c170b }), 0, 1.28, 0);
  addBox(dg, 1.15, 2.4, 0.16, stdMat({ color }), 0, 1.22, 0.02);
  if (brass) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), stdMat({ color: 0xd9b35c, metalness: 0.7, roughness: 0.3 }));
    knob.position.set(0.42, 1.1, 0.13);
    dg.add(knob);
  }
  group.add(dg);
  return dg;
}

export function buildScene(sceneId, state) {
  switch (sceneId) {
    case "apartment": return buildApartment(state);
    case "lobby": return buildLobby(state);
    case "cafe": return buildCafe(state);
    case "niles_cell": return buildNilesCell(state);
    case "kacl": return buildKacl(state);
    case "pike": return buildPike(state);
    case "dining": return buildDining(state);
    case "cellar": return buildCellar(state);
    case "needle": return buildNeedle(state);
    case "hideout": return buildHideout(state);
    default: return buildApartment(state);
  }
}

function buildApartment(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    12,
    4.6,
    9.5,
    stdMat({ map: woodTexture("#6a4428", "#472b16", 4, 3) }),
    stdMat({ map: plasterTexture("#cfc0a0", "#a69270", 3, 1) })
  );
  addWarmLight(group, -2, 3.8, -1, 0xffd59c, 2.4, 13);
  addWarmLight(group, 3, 3.6, 1.5, 0xffc682, 2.0, 11);

  // Persian rug
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), stdMat({ map: rugTexture() }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.5, 0.012, 0.6);
  group.add(rug);

  // Panoramic Seattle skyline window
  const winFrame = new THREE.Group();
  winFrame.position.set(-1.5, 2.2, -4.58);
  addBox(winFrame, 5.4, 2.7, 0.14, stdMat({ color: 0x3b2416 }), 0, 0, 0, false);
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 2.35),
    new THREE.MeshBasicMaterial({ map: skylineTexture(false) })
  );
  glass.position.z = 0.08;
  winFrame.add(glass);
  addBox(winFrame, 0.1, 2.4, 0.18, stdMat({ color: 0x3b2416 }), 0, 0, 0.05, false);
  group.add(winFrame);

  // First-Editions Bookshelf
  const shelf = new THREE.Group();
  shelf.position.set(-5.3, 0, -2.0);
  addBox(shelf, 0.9, 2.9, 2.6, stdMat({ map: bookshelfTexture() }), 0, 1.45, 0);
  group.add(shelf);

  // Steinway Grand Piano with visible Cork & Ransom Note!
  const piano = new THREE.Group();
  piano.position.set(-1.2, 0, -2.1);
  const ebony = stdMat({ color: 0x161414, roughness: 0.28, metalness: 0.18 });
  addBox(piano, 2.1, 0.34, 1.5, ebony, 0, 0.95, 0);
  // Open lid propped up
  const lid = addBox(piano, 1.9, 0.08, 1.35, ebony, 0, 1.35, -0.15);
  lid.rotation.z = 0.32;
  // Keys
  addBox(piano, 1.75, 0.09, 0.32, stdMat({ color: 0xf4efe4 }), 0, 0.86, 0.72);
  // Legs
  for (const [lx, lz] of [[-0.85, -0.55], [0.85, -0.55], [0, 0.55]]) {
    addBox(piano, 0.12, 0.82, 0.12, ebony, lx, 0.41, lz);
  }
  // Cork + Ransom Note resting inside strings
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.14, 8), stdMat({ color: 0xc2955e }));
  cork.position.set(0.25, 1.18, 0.05);
  cork.rotation.z = 0.5;
  const note = addBox(piano, 0.36, 0.02, 0.24, stdMat({ color: 0xf7ebd2 }), -0.15, 1.15, 0.1);
  note.rotation.y = 0.25;
  group.add(piano);

  // Frasier's famed tan sofa + coffee table
  const sofa = new THREE.Group();
  sofa.position.set(-1.4, 0, 2.1);
  const cream = stdMat({ color: 0xd9ccb2 });
  addBox(sofa, 2.5, 0.48, 0.95, cream, 0, 0.26, 0);
  addBox(sofa, 2.5, 0.65, 0.22, cream, 0, 0.66, 0.38);
  addBox(sofa, 0.25, 0.55, 0.95, cream, -1.14, 0.52, 0);
  addBox(sofa, 0.25, 0.55, 0.95, cream, 1.14, 0.52, 0);
  group.add(sofa);

  // Martin's hideous green-plaid recliner + Martin
  const chair = new THREE.Group();
  chair.position.set(2.8, 0, -0.9);
  chair.rotation.y = -0.55;
  const plaid = stdMat({ map: plaidTexture() });
  addBox(chair, 1.15, 0.55, 1.05, plaid, 0, 0.3, 0);
  addBox(chair, 1.15, 0.95, 0.28, plaid, 0, 0.85, -0.4);
  addBox(chair, 0.22, 0.65, 1.0, plaid, -0.52, 0.52, 0);
  addBox(chair, 0.22, 0.65, 1.0, plaid, 0.52, 0.52, 0);
  group.add(chair);

  const martin = createCharacter("martin");
  martin.position.set(2.8, 0.14, -0.82);
  martin.rotation.y = -0.55;
  group.add(martin);

  const npcs = new Map([["martin", martin]]);

  // Eddie sitting smugly near Martin's chair (until recruited!)
  const eddieObj = createCharacter("eddie");
  eddieObj.position.set(3.5, 0, 0.35);
  eddieObj.rotation.y = -1.2;
  eddieObj.visible = !state.hasEddie;
  group.add(eddieObj);
  if (!state.hasEddie) npcs.set("eddie", eddieObj);

  // Bolted Front Door
  const door = makeDoor(group, 5.75, -0.4, -Math.PI / 2, 0x522e19);

  const hotspots = [
    { id: "apt_shelf", label: "First-Edition Bookshelf", object: shelf, walkPos: [-4.1, -1.6], verbs: ["look", "take", "eddie"] },
    { id: "apt_piano", label: "Steinway Grand Piano", object: piano, walkPos: [-1.1, -0.5], verbs: ["look", "take", "sniff", "bonmot"] },
    { id: "apt_martin", label: "Martin Crane", object: martin, walkPos: [1.8, 0.1], verbs: ["look", "talk", "bonmot"] },
    { id: "apt_eddie", label: "Eddie (Sitting Smugly)", object: eddieObj, walkPos: [2.4, 0.6], verbs: ["look", "talk", "take"] },
    { id: "apt_door", label: "Deadbolted Front Door", object: door, walkPos: [4.5, -0.4], verbs: ["look", "take", "use", "bonmot"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-3.0, 0, 1.4],
    spawnRot: 1.1,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -4.1, maxZ: 4.1, maxY: 4.2 },
    bgColor: 0x18212b,
    fogColor: 0x201a16,
    fogDensity: 0.022,
    defaultCam: { pos: [0.4, 3.1, 4.3], look: [0.2, 1.35, -1.2] },
    presets: [
      { label: "Wide Living Room", pos: [0.4, 3.1, 4.3], look: [0.2, 1.35, -1.2] },
      { label: "Piano & Skyline", pos: [0.8, 2.2, 0.5], look: [-1.4, 1.3, -2.5] },
      { label: "Martin & Door", pos: [-0.2, 2.4, 2.2], look: [3.6, 1.2, -0.5] },
    ],
  };
}

function buildLobby(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    13,
    5.0,
    10,
    stdMat({ map: marbleTexture(5, 4), roughness: 0.35 }),
    stdMat({ map: plasterTexture("#cfc6b2", "#263631", 4, 1) }),
    0x1f2826
  );
  addWarmLight(group, 0, 4.2, -1, 0xffe2ad, 2.8, 16);
  addWarmLight(group, -4, 3.4, 1, 0xffcc88, 1.5, 10);

  // Brass Tenant Directory
  const dirBoard = new THREE.Group();
  dirBoard.position.set(-4.2, 0, -4.6);
  addBox(dirBoard, 1.7, 2.3, 0.18, stdMat({ color: 0xb69142, metalness: 0.65, roughness: 0.35 }), 0, 1.7, 0);
  const dirSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.95),
    new THREE.MeshBasicMaterial({ map: signTexture("DIRECTORY", "CRANE · CATERER [X]", "#141816", "#e6c77c") })
  );
  dirSign.position.set(0, 1.7, 0.1);
  dirBoard.add(dirSign);
  group.add(dirBoard);

  // Innocent Potted Ficus
  const ficus = new THREE.Group();
  ficus.position.set(-2.0, 0, -3.5);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.6, 8), stdMat({ color: 0x8c4c2f }));
  pot.position.y = 0.3;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 6), stdMat({ color: 0x4b2f1c }));
  trunk.position.y = 1.0;
  const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), stdMat({ color: 0x2c5c34 }));
  leaves.position.y = 1.78;
  ficus.add(pot, trunk, leaves);
  group.add(ficus);

  // Brass "EB" Elevator with Forged "OUT OF ORDER" Sign
  const elev = new THREE.Group();
  elev.position.set(0.3, 0, -4.75);
  addBox(elev, 2.5, 3.0, 0.22, stdMat({ color: 0xa6833c, metalness: 0.6, roughness: 0.35 }), 0, 1.5, 0);
  addBox(elev, 0.98, 2.5, 0.12, stdMat({ color: 0x826730, metalness: 0.55 }), -0.52, 1.28, 0.08);
  addBox(elev, 0.98, 2.5, 0.12, stdMat({ color: 0x826730, metalness: 0.55 }), 0.52, 1.28, 0.08);
  const ooo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.55),
    new THREE.MeshBasicMaterial({ map: signTexture("OUT OF ORDER", "~ cork doodles ~", "#f5ebd4", "#4a171c") })
  );
  ooo.position.set(0, 1.55, 0.17);
  elev.add(ooo);
  group.add(elev);

  // Concierge Desk + Doorman
  const desk = new THREE.Group();
  desk.position.set(3.4, 0, -2.0);
  addBox(desk, 2.2, 1.15, 0.9, stdMat({ map: woodTexture("#4a2916", "#2e180c") }), 0, 0.58, 0);
  group.add(desk);

  const doorman = createCharacter("doorman");
  doorman.position.set(3.4, 0, -2.75);
  doorman.rotation.y = 0;
  group.add(doorman);

  // Loading Dock Door + Wine Crates nearby
  const dockDoor = makeDoor(group, 6.2, 0.8, -Math.PI / 2, 0x3b434b);
  const crates = new THREE.Group();
  crates.position.set(5.2, 0, 2.4);
  addBox(crates, 0.75, 0.55, 0.65, stdMat({ map: woodTexture("#7d5836", "#54381e") }), 0, 0.28, 0);
  addBox(crates, 0.65, 0.5, 0.55, stdMat({ map: woodTexture("#734f2e", "#4d3219") }), 0.1, 0.8, -0.05);
  const b1 = makeWineBottle(0x284d2a);
  b1.position.set(-0.2, 1.05, 0.08);
  crates.add(b1);
  group.add(crates);

  const npcs = new Map([["doorman", doorman]]);
  const hotspots = [
    { id: "lob_dir", label: "Elliott Bay Directory", object: dirBoard, walkPos: [-3.8, -3.2], verbs: ["look", "bonmot"] },
    { id: "lob_ficus", label: "Innocent Potted Ficus", object: ficus, walkPos: [-1.8, -2.1], verbs: ["look", "eddie"] },
    { id: "lob_elev", label: "Forged 'Out of Order' Elevator", object: elev, walkPos: [0.3, -3.2], verbs: ["look", "take", "sniff"] },
    { id: "lob_doorman", label: "The Doorman", object: doorman, walkPos: [2.6, -0.7], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "lob_dock", label: "Loading Dock Door", object: dockDoor, walkPos: [4.8, 0.8], verbs: ["look", "take", "use"] },
    { id: "lob_crates", label: "Cork Crew Wine Crates", object: crates, walkPos: [4.1, 2.0], verbs: ["look", "take", "eddie"] },
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-3.8, 0, 2.2],
    spawnRot: 1.0,
    bounds: { minX: -5.9, maxX: 5.9, minZ: -4.4, maxZ: 4.4, maxY: 4.6 },
    bgColor: 0x161f1e,
    fogColor: 0x1b2422,
    fogDensity: 0.02,
    defaultCam: { pos: [-0.4, 3.2, 4.6], look: [0.6, 1.4, -2.0] },
    presets: [
      { label: "Grand Lobby", pos: [-0.4, 3.2, 4.6], look: [0.6, 1.4, -2.0] },
      { label: "Directory & Elevator", pos: [-1.2, 2.2, -0.4], look: [-1.5, 1.5, -4.5] },
      { label: "Doorman & Dock", pos: [0.8, 2.5, 2.2], look: [4.2, 1.3, -0.6] },
    ],
  };
}

function buildCafe(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    12,
    4.4,
    9.5,
    stdMat({ map: woodTexture("#5c3a22", "#382010", 4, 3) }),
    stdMat({ map: brickTexture("#7a4534", "#3d2219", 4, 2) })
  );
  addWarmLight(group, -2, 3.6, -1.5, 0xffcf88, 2.6, 13);
  addWarmLight(group, 2.5, 3.4, 1.0, 0xffbe75, 2.0, 11);

  // Rainy Seattle "Gray Suit" Front Window
  const win = new THREE.Group();
  win.position.set(-3.2, 2.1, -4.58);
  addBox(win, 4.2, 2.5, 0.14, stdMat({ color: 0x2f1d12 }), 0, 0, 0, false);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.2), new THREE.MeshBasicMaterial({ map: skylineTexture(false) }));
  pane.position.z = 0.08;
  win.add(pane);
  group.add(win);

  // Espresso Bar Counter + Barista + Spare Apron Hook
  const counter = new THREE.Group();
  counter.position.set(1.6, 0, -2.9);
  addBox(counter, 4.4, 1.1, 1.0, stdMat({ map: woodTexture("#472916", "#291509") }), 0, 0.55, 0);
  // Brass espresso machine
  addBox(counter, 0.9, 0.65, 0.55, stdMat({ color: 0xc29b48, metalness: 0.7, roughness: 0.3 }), -1.1, 1.42, 0);
  // Napkin stack
  addBox(counter, 0.28, 0.08, 0.24, stdMat({ color: 0xf4ecd8 }), 0.7, 1.15, 0.25);
  // Chalkboard menu behind
  const menu = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.2),
    new THREE.MeshBasicMaterial({ map: signTexture("CAFÉ NERVOSA", "DOUBLE SHORT NONFAT LATTE", "#1b241f", "#e8d8b0") })
  );
  menu.position.set(0, 2.6, -1.65);
  counter.add(menu);
  group.add(counter);

  const barista = createCharacter("barista");
  barista.position.set(1.6, 0, -3.75);
  group.add(barista);

  // Spare Apron hanging on wall hook
  const apronProp = new THREE.Group();
  apronProp.position.set(4.5, 1.35, -4.45);
  addBox(apronProp, 0.52, 0.85, 0.06, stdMat({ color: 0x223b2c }), 0, 0, 0);
  apronProp.visible = !state.inventory.includes("apron") && !state.flags.b7_disguise;
  group.add(apronProp);

  // Roz's Table + Roz
  const rozTable = new THREE.Group();
  rozTable.position.set(1.8, 0, 1.2);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), stdMat({ color: 0x6e4425 }));
  top.position.y = 0.82;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 0.82, 8), stdMat({ color: 0x221d1a }));
  leg.position.y = 0.41;
  rozTable.add(top, leg);
  group.add(rozTable);

  const roz = createCharacter("roz");
  roz.position.set(2.55, 0, 0.85);
  roz.rotation.y = -1.1;
  group.add(roz);

  // Corner Table (where Cork Crew left a hidden bottle!)
  const cornerTable = new THREE.Group();
  cornerTable.position.set(-3.4, 0, 1.4);
  const cTop = top.clone();
  const cLeg = leg.clone();
  cornerTable.add(cTop, cLeg);
  group.add(cornerTable);

  // Street Exit Door
  const exitDoor = makeDoor(group, 5.75, 1.0, -Math.PI / 2, 0x3b2618);

  const npcs = new Map([["barista", barista], ["roz", roz]]);
  const hotspots = [
    { id: "cafe_window", label: "Rainy Seattle Window", object: win, walkPos: [-2.8, -2.8], verbs: ["look"] },
    { id: "cafe_barista", label: "The Barista & Espresso Bar", object: barista, walkPos: [1.5, -1.6], verbs: ["look", "talk", "take", "bonmot"] },
    { id: "cafe_apron", label: "Spare Service Apron", object: apronProp, walkPos: [4.2, -3.0], verbs: ["look", "take"] },
    { id: "cafe_roz", label: "Roz Doyle", object: roz, walkPos: [1.3, 1.3], verbs: ["look", "talk", "bonmot"] },
    { id: "cafe_corner", label: "Suspicious Corner Table", object: cornerTable, walkPos: [-2.2, 1.4], verbs: ["look", "eddie", "sniff"] },
    { id: "cafe_door", label: "Sidewalk Exit", object: exitDoor, walkPos: [4.5, 1.0], verbs: ["look", "take"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-1.4, 0, 2.5],
    spawnRot: 0.6,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -4.1, maxZ: 4.1, maxY: 4.1 },
    bgColor: 0x1b1512,
    fogColor: 0x241a14,
    fogDensity: 0.025,
    rain: "light",
    defaultCam: { pos: [-0.8, 2.9, 4.3], look: [0.8, 1.3, -1.5] },
    presets: [
      { label: "Café Overview", pos: [-0.8, 2.9, 4.3], look: [0.8, 1.3, -1.5] },
      { label: "Espresso Bar", pos: [-0.4, 2.1, -0.3], look: [1.8, 1.4, -3.5] },
      { label: "Roz's Table", pos: [-0.5, 2.1, 3.2], look: [2.2, 1.2, 0.8] },
    ],
  };
}

function buildNilesCell(state) {
  const isNight2 = state.blockIndex >= 7;
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    10.5,
    4.2,
    8.5,
    stdMat({ map: pavementTexture(4, 3), color: 0x45403b }),
    stdMat({ map: brickTexture("#4d2a24", "#1d1412", 4, 2) }),
    0x181210
  );
  // Moody single cellar bulb
  addWarmLight(group, 0, 3.5, 0.2, 0xffbe72, 2.8, 12);
  addWarmLight(group, 2.5, 2.4, -2.2, 0xd46a4a, 1.1, 8);

  // Iron Holding Cell Bars dividing z = -0.3
  const bars = new THREE.Group();
  const iron = stdMat({ color: 0x242628, metalness: 0.7, roughness: 0.45 });
  for (let x = -4.6; x <= 4.6; x += 0.55) {
    addBox(bars, 0.06, 4.0, 0.06, iron, x, 2.0, -0.3);
  }
  addBox(bars, 9.6, 0.1, 0.1, iron, 0, 1.4, -0.3);
  addBox(bars, 9.6, 0.1, 0.1, iron, 0, 2.8, -0.3);
  group.add(bars);

  // Tasting Stool + Hospitality Merlot Glass inside cell (z > 0)
  const tastingTable = new THREE.Group();
  tastingTable.position.set(1.2, 0, 1.1);
  addBox(tastingTable, 0.9, 0.76, 0.65, stdMat({ map: woodTexture("#52311c", "#321c0d") }), 0, 0.38, 0);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 0.14, 8), stdMat({ color: 0x70101e, roughness: 0.2 }));
  glass.position.set(0, 0.92, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.05, 0.14, 8), stdMat({ color: 0xd8e0e6, roughness: 0.2 }));
  stem.position.set(0, 0.82, 0);
  tastingTable.add(glass, stem);
  if (isNight2) {
    // Extra tasting flight glasses & crumpled notes for Second Pour!
    for (const gx of [-0.25, 0.25]) {
      const g2 = glass.clone();
      g2.position.x = gx;
      tastingTable.add(g2);
    }
  }
  group.add(tastingTable);

  // Cellar Thermometer on side wall (reads a horrifying 74°F!)
  const thermo = new THREE.Group();
  thermo.position.set(-4.95, 1.8, 0.8);
  addBox(thermo, 0.12, 0.85, 0.36, stdMat({ color: 0xc29e52, metalness: 0.5 }), 0, 0, 0);
  const tFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.72),
    new THREE.MeshBasicMaterial({ map: signTexture("74°F", "WARM!", "#f2e7d0", "#9c1c1c") })
  );
  tFace.rotation.y = Math.PI / 2;
  tFace.position.x = 0.08;
  thermo.add(tFace);
  group.add(thermo);

  // Outside the bars (z < -0.3): Ransom Wine Racks & Pacing Guard!
  const racks = new THREE.Group();
  racks.position.set(-2.4, 0, -3.6);
  addBox(racks, 3.2, 2.8, 0.7, stdMat({ map: wineRackTexture("RANSOM") }), 0, 1.4, 0);
  group.add(racks);

  const guard = createCharacter("thug");
  guard.position.set(0.8, 0, -2.0);
  guard.rotation.y = 0;
  group.add(guard);

  const npcs = new Map([["guard", guard]]);
  const hotspots = [
    { id: "niles_merlot", label: isNight2 ? "Second Pour Ransom Wine" : "Hospitality Merlot", object: tastingTable, walkPos: [0.6, 1.6], verbs: ["look", "sniff", "bonmot"] },
    { id: "niles_thermo", label: "Cellar Thermometer (74°F!)", object: thermo, walkPos: [-3.5, 1.1], verbs: ["look", "bonmot"] },
    { id: "niles_racks", label: "Captors' Ransom Wine Rack", object: racks, walkPos: [-1.4, 0.6], verbs: ["look", "sniff"] },
    { id: "niles_guard", label: isNight2 ? "Visibly Sweating Kidnapper" : "Cork Crew Guard", object: guard, walkPos: [0.4, 0.7], verbs: ["look", "talk", "bonmot"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-1.2, 0, 2.2],
    spawnRot: 2.7,
    bounds: { minX: -4.7, maxX: 4.7, minZ: 0.25, maxZ: 3.8, maxY: 3.9 },
    bgColor: 0x110d0b,
    fogColor: 0x18110f,
    fogDensity: 0.036,
    defaultCam: { pos: [-1.6, 2.5, 3.8], look: [0.4, 1.35, -1.6] },
    presets: [
      { label: "Inside Holding Cell", pos: [-1.6, 2.5, 3.8], look: [0.4, 1.35, -1.6] },
      { label: "Peek Through Bars", pos: [0.4, 1.7, 0.3], look: [0.6, 1.3, -2.6] },
      { label: "Tasting Table Close-Up", pos: [2.6, 1.8, 2.6], look: [1.1, 0.9, 1.0] },
    ],
    onUpdate: (dt, t) => {
      // Guard paces nervously (shakes faster on Night 2!)
      guard.position.x = 0.8 + Math.sin(t * (isNight2 ? 2.4 : 0.9)) * 0.9;
      guard.rotation.y = Math.cos(t * (isNight2 ? 2.4 : 0.9)) > 0 ? Math.PI / 2 : -Math.PI / 2;
      guard.userData.rig.walking = true;
      void dt;
    },
  };
}

function buildKacl(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    12,
    4.5,
    9.5,
    stdMat({ color: 0x2d353d, roughness: 0.9 }),
    stdMat({ map: plasterTexture("#444f5c", "#2a313a", 4, 1) }),
    0x1a1e24
  );
  addWarmLight(group, -1.5, 3.6, -1.0, 0xffd5a2, 2.4, 13);
  addWarmLight(group, 3.2, 3.4, -1.5, 0xff6252, 1.6, 9);

  // Glowing ON AIR Sign
  const onAir = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.72, 0.2),
    new THREE.MeshBasicMaterial({ map: signTexture("ON AIR", "KACL 780 AM", "#8a161a", "#fff1d0") })
  );
  onAir.position.set(0.5, 3.4, -4.5);
  group.add(onAir);

  // Broadcast Desk + Microphone + KACL-780 SIDNEY Terminal
  const desk = new THREE.Group();
  desk.position.set(-1.2, 0, -1.4);
  addBox(desk, 2.8, 0.85, 1.3, stdMat({ map: woodTexture("#4e3120", "#2f1b10") }), 0, 0.42, 0);
  // Boom mic
  addBox(desk, 0.05, 0.55, 0.05, stdMat({ color: 0x1a1a1a }), 0.4, 1.1, 0.2);
  addBox(desk, 0.14, 0.2, 0.14, stdMat({ color: 0x333333 }), 0.4, 1.38, 0.2);
  // Retro 1999 CRT SIDNEY Computer!
  const crt = new THREE.Group();
  crt.position.set(-0.75, 0.85, -0.1);
  addBox(crt, 0.65, 0.55, 0.55, stdMat({ color: 0xd4ccb8 }), 0, 0.28, 0);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.4),
    new THREE.MeshBasicMaterial({ map: signTexture("SIDNEY 780", "READY >_", "#0d2428", "#6ef2c8") })
  );
  scr.position.set(0, 0.28, 0.28);
  crt.add(scr);
  desk.add(crt);
  group.add(desk);

  // Studio Glass Divider + Roz in Producer Booth
  const glassWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 2.8, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x9ec5d8, transparent: true, opacity: 0.24, roughness: 0.15 })
  );
  glassWall.position.set(1.8, 1.8, -1.6);
  group.add(glassWall);

  const roz = createCharacter("roz");
  roz.position.set(3.2, 0, -1.5);
  roz.rotation.y = -Math.PI / 2;
  group.add(roz);
  addBox(group, 1.2, 0.9, 2.2, stdMat({ color: 0x26292e }), 2.5, 0.45, -1.5);

  // Autographed Frasier Poster
  const poster = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.5, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("DR. FRASIER", "I'M LISTENING", "#281c14", "#e6c77c") })
  );
  poster.position.set(-5.7, 2.1, -1.2);
  poster.rotation.y = Math.PI / 2;
  group.add(poster);

  // Listener Mail / Copy Cart
  const cart = new THREE.Group();
  cart.position.set(-3.8, 0, -3.2);
  addBox(cart, 1.0, 0.85, 0.65, stdMat({ color: 0x626b73, metalness: 0.45 }), 0, 0.48, 0);
  addBox(cart, 0.45, 0.14, 0.35, stdMat({ color: 0xf5ebd2 }), 0, 0.96, 0);
  group.add(cart);

  // Studio Exit Door
  const door = makeDoor(group, 5.75, 2.2, -Math.PI / 2, 0x38404a);

  const npcs = new Map([["roz", roz]]);
  const hotspots = [
    { id: "kacl_poster", label: "Autographed Frasier Poster", object: poster, walkPos: [-4.5, -1.2], verbs: ["look", "take", "eddie"] },
    { id: "kacl_cart", label: "Listener Letter Copy Cart", object: cart, walkPos: [-3.1, -2.0], verbs: ["look", "take"] },
    { id: "kacl_sidney", label: "KACL-780 SIDNEY Terminal", object: crt, walkPos: [-1.8, 0.1], verbs: ["look", "take"] },
    { id: "kacl_mic", label: "On-Air Broadcast Console", object: desk, walkPos: [-0.8, 0.2], verbs: ["look", "talk", "bonmot"] },
    { id: "kacl_roz", label: "Roz Doyle (Producer Booth)", object: roz, walkPos: [1.0, -1.2], verbs: ["look", "talk", "bonmot"] },
    { id: "kacl_door", label: "Studio Hallway Door", object: door, walkPos: [4.6, 2.2], verbs: ["look", "take"] },
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-2.8, 0, 2.4],
    spawnRot: 0.7,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -4.1, maxZ: 4.1, maxY: 4.1 },
    bgColor: 0x14181e,
    fogColor: 0x191f28,
    fogDensity: 0.02,
    defaultCam: { pos: [-0.8, 3.0, 4.4], look: [0.3, 1.4, -1.8] },
    presets: [
      { label: "Studio Wide", pos: [-0.8, 3.0, 4.4], look: [0.3, 1.4, -1.8] },
      { label: "Broadcast Desk", pos: [-2.6, 2.0, 1.2], look: [-0.8, 1.1, -1.5] },
      { label: "Roz's Booth", pos: [-0.2, 2.2, 1.6], look: [2.8, 1.3, -1.5] },
    ],
  };
}

function buildPike(state) {
  const group = new THREE.Group();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10.5),
    stdMat({ map: pavementTexture(5, 4) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const amb = new THREE.AmbientLight(0xc8d4e0, 0.75);
  const dir = new THREE.DirectionalLight(0xffe0b0, 0.9);
  dir.position.set(5, 9, 4);
  dir.castShadow = true;
  group.add(amb, dir);
  addWarmLight(group, -2, 3.6, -1.5, 0xffc67c, 2.4, 14);
  addWarmLight(group, 3, 3.6, -1.5, 0xffd592, 2.2, 14);

  // Puget Sound skyline backdrop behind market arcade
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6.5),
    new THREE.MeshBasicMaterial({ map: skylineTexture(false) })
  );
  backdrop.position.set(0, 3.2, -5.2);
  group.add(backdrop);

  // Iconic Red "PUBLIC MARKET" Overhead Beam
  const signBeam = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.0, 0.25),
    new THREE.MeshBasicMaterial({ map: signTexture("PIKE PLACE MARKET", "SEATTLE WATERFRONT", "#8e1c1c", "#ffdf8c") })
  );
  signBeam.position.set(0, 4.2, -4.4);
  group.add(signBeam);

  // Arcade pillars
  for (const px of [-6.0, -2.0, 2.0, 6.0]) {
    addBox(group, 0.35, 4.6, 0.35, stdMat({ color: 0x3b2a22 }), px, 2.3, -4.4);
  }

  // Fish Stall + Fishmonger + Flying Silver Salmon!
  const fishStall = new THREE.Group();
  fishStall.position.set(-4.0, 0, -2.2);
  addBox(fishStall, 2.8, 0.95, 1.3, stdMat({ map: woodTexture("#5c4430", "#3a2819") }), 0, 0.48, 0);
  addBox(fishStall, 2.6, 0.14, 1.1, stdMat({ color: 0xd9edf5, roughness: 0.2 }), 0, 1.02, 0);
  const salmon = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.55, 4, 8), stdMat({ color: 0x8ea8b8, metalness: 0.45, roughness: 0.3 }));
  salmon.rotation.z = Math.PI / 2;
  salmon.position.set(0, 1.65, 0.3);
  fishStall.add(salmon);
  group.add(fishStall);

  const monger = createCharacter("fishmonger");
  monger.position.set(-4.0, 0, -3.2);
  group.add(monger);

  // Brie Cheese Stall
  const brieStall = new THREE.Group();
  brieStall.position.set(0.2, 0, -2.3);
  addBox(brieStall, 2.8, 0.95, 1.3, stdMat({ map: woodTexture("#754d2a", "#4d2f17") }), 0, 0.48, 0);
  for (const bx of [-0.65, 0, 0.65]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 12), stdMat({ color: 0xf0d78c }));
    wheel.position.set(bx, 1.04, 0.1);
    brieStall.add(wheel);
  }
  const brieSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.65),
    new THREE.MeshBasicMaterial({ map: signTexture("ARTISAN BRIE", "FINEST FROMAGE", "#291a10", "#f4d684") })
  );
  brieSign.position.set(0, 1.95, -0.5);
  brieStall.add(brieSign);
  group.add(brieStall);

  // Daphne Moon shopping with intent!
  const daphne = createCharacter("daphne");
  daphne.position.set(3.4, 0, -0.8);
  daphne.rotation.y = -0.7;
  group.add(daphne);

  // Arcade Exit Archway
  const arcadeExit = makeDoor(group, 6.4, 0.8, -Math.PI / 2, 0x3b281c);

  const npcs = new Map([["monger", monger], ["daphne", daphne]]);
  const hotspots = [
    { id: "pike_fish", label: "Pike Place Fishmonger", object: monger, walkPos: [-3.8, -0.6], verbs: ["look", "talk", "bonmot"] },
    { id: "pike_brie", label: "Artisan Brie Stall", object: brieStall, walkPos: [0.2, -0.7], verbs: ["look", "take", "sniff", "eddie"] },
    { id: "pike_daphne", label: "Daphne Moon", object: daphne, walkPos: [2.3, -0.2], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "pike_exit", label: "Market Arcade Exit", object: arcadeExit, walkPos: [5.1, 0.8], verbs: ["look", "take"] },
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-2.6, 0, 2.5],
    spawnRot: 0.7,
    bounds: { minX: -6.2, maxX: 6.2, minZ: -4.2, maxZ: 4.4, maxY: 5.0 },
    bgColor: 0x2b3844,
    fogColor: 0x31404e,
    fogDensity: 0.028,
    rain: "light",
    defaultCam: { pos: [0.0, 3.2, 5.2], look: [0.2, 1.4, -2.0] },
    presets: [
      { label: "Market Arcade", pos: [0.0, 3.2, 5.2], look: [0.2, 1.4, -2.0] },
      { label: "Fish & Brie Stalls", pos: [-1.4, 2.3, 1.5], look: [-1.6, 1.2, -2.4] },
      { label: "Daphne & Exit", pos: [1.0, 2.4, 2.8], look: [4.2, 1.3, -0.3] },
    ],
    onUpdate: (dt, t) => {
      // Iconic flying Pike Place salmon arc!
      const arc = (t * 0.7) % 1;
      salmon.position.y = 1.25 + Math.sin(arc * Math.PI) * 0.95;
      salmon.position.x = -0.7 + arc * 1.4;
      salmon.rotation.x = t * 4;
      void dt;
    },
  };
}

function buildDining(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    12.5,
    4.8,
    10,
    stdMat({ map: rugTexture(), color: 0x802a2e }),
    stdMat({ map: plasterTexture("#4c1e24", "#2b1316", 3, 1) }),
    0x1c0f12
  );
  addWarmLight(group, -2.2, 3.7, -1.0, 0xffd088, 2.4, 13);
  addWarmLight(group, 2.6, 3.7, -1.0, 0xffbe75, 2.2, 13);

  // Framed "VIN" Fine Art Painting
  const vin = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.1, 0.1),
    new THREE.MeshBasicMaterial({ map: signTexture("LE CIGARE", "VOLANT · VIN", "#221315", "#e8c672") })
  );
  vin.position.set(-3.4, 2.4, -4.8);
  group.add(vin);

  // Maître d' Podium + Maître d'
  const podium = new THREE.Group();
  podium.position.set(-2.5, 0, -1.4);
  addBox(podium, 0.8, 1.25, 0.6, stdMat({ map: woodTexture("#3b1e14", "#210f09") }), 0, 0.62, 0);
  group.add(podium);

  const maitre = createCharacter("maitre");
  maitre.position.set(-2.5, 0, -2.2);
  group.add(maitre);

  // Wine List Lectern
  const lectern = new THREE.Group();
  lectern.position.set(1.2, 0, -2.2);
  addBox(lectern, 0.7, 1.18, 0.5, stdMat({ color: 0x3d2214 }), 0, 0.59, 0);
  const book = addBox(lectern, 0.56, 0.08, 0.42, stdMat({ color: 0x6b141e }), 0, 1.22, 0);
  book.rotation.x = 0.28;
  group.add(lectern);

  // Candlelit White-Linen Tables
  for (const [tx, tz] of [[-3.8, 2.0], [1.8, 1.8]]) {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0, tz);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 0.85, 12), stdMat({ color: 0xf4eee0 }));
    cyl.position.y = 0.42;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), stdMat({ color: 0xffdf94, emissive: 0xff9d2e, emissiveIntensity: 0.8 }));
    candle.position.y = 0.96;
    tbl.add(cyl, candle);
    group.add(tbl);
  }

  // Backup Service Apron Rack (prevents any softlock on disguise craft!)
  const serviceApron = new THREE.Group();
  serviceApron.position.set(-5.6, 1.35, 0.4);
  addBox(serviceApron, 0.08, 0.9, 0.55, stdMat({ color: 0x20352a }), 0, 0, 0);
  serviceApron.visible = !state.inventory.includes("apron") && !state.flags.b7_disguise;
  group.add(serviceApron);

  // Cellar Door
  const cellarDoor = makeDoor(group, 5.9, -0.8, -Math.PI / 2, 0x2b1710);

  const npcs = new Map([["maitre", maitre]]);
  const hotspots = [
    { id: "din_maitre", label: "Maître d' of Le Cigare Volant", object: maitre, walkPos: [-2.2, -0.1], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "din_list", label: "Grand Cru Wine List", object: lectern, walkPos: [1.1, -0.8], verbs: ["look", "take", "sniff"] },
    { id: "din_apron", label: "Sommelier Service Apron", object: serviceApron, walkPos: [-4.5, 0.4], verbs: ["look", "take"] },
    { id: "din_cellar", label: "Private Wine Cellar Door", object: cellarDoor, walkPos: [4.6, -0.8], verbs: ["look", "take", "use"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-0.2, 0, 3.0],
    spawnRot: Math.PI,
    bounds: { minX: -5.6, maxX: 5.6, minZ: -4.4, maxZ: 4.4, maxY: 4.4 },
    bgColor: 0x1a0c0f,
    fogColor: 0x241115,
    fogDensity: 0.025,
    defaultCam: { pos: [0.0, 3.1, 4.7], look: [0.0, 1.4, -2.0] },
    presets: [
      { label: "Dining Room", pos: [0.0, 3.1, 4.7], look: [0.0, 1.4, -2.0] },
      { label: "Maître d' Podium", pos: [0.4, 2.1, 1.1], look: [-2.5, 1.3, -2.0] },
      { label: "Wine List & Cellar", pos: [-0.6, 2.3, 1.4], look: [3.2, 1.3, -1.6] },
    ],
  };
}

function buildCellar(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    12.5,
    4.5,
    9.5,
    stdMat({ map: pavementTexture(4, 3), color: 0x3b3530 }),
    stdMat({ map: brickTexture("#3e221e", "#1a110f", 4, 2) }),
    0x140d0c
  );
  addWarmLight(group, -2.5, 3.5, -1.0, 0xffbe74, 2.3, 12);
  addWarmLight(group, 2.8, 3.5, -1.2, 0xffae62, 2.5, 12);

  // Three Monumental Wine Racks: Shiraz, Corked, and the Swinging 1982 Bordeaux!
  const rack1 = new THREE.Group();
  rack1.position.set(-3.8, 0, -4.1);
  addBox(rack1, 2.5, 3.2, 0.75, stdMat({ map: wineRackTexture("SHIRAZ") }), 0, 1.6, 0);
  group.add(rack1);

  const rack2 = new THREE.Group();
  rack2.position.set(-0.3, 0, -4.1);
  addBox(rack2, 2.5, 3.2, 0.75, stdMat({ map: wineRackTexture("CORKED") }), 0, 1.6, 0);
  group.add(rack2);

  const rack82 = new THREE.Group();
  rack82.position.set(3.2, 0, -4.1);
  addBox(rack82, 2.6, 3.2, 0.75, stdMat({ map: wineRackTexture("1982") }), 0, 1.6, 0);
  if (state.flags.b7_rack_open) {
    rack82.rotation.y = -0.85;
    rack82.position.x = 3.8;
    rack82.position.z = -3.6;
  }
  group.add(rack82);

  // Head Sommelier Boss (steps forward once 1982 opens, or visible lurking!)
  const headSom = createCharacter("head_sommelier");
  headSom.position.set(2.9, 0, -2.5);
  headSom.rotation.y = -0.4;
  headSom.visible = !!state.flags.b7_rack_open && !state.flags.b7_done;
  group.add(headSom);

  // Stairs back to Dining Room
  const backDoor = makeDoor(group, -5.9, 1.4, Math.PI / 2, 0x3b2214);

  const npcs = new Map([["head_sommelier", headSom]]);
  const hotspots = [
    { id: "cel_rack1", label: "Ambitious Shiraz Rack", object: rack1, walkPos: [-3.6, -2.5], verbs: ["look", "sniff", "take"] },
    { id: "cel_rack2", label: "Suspiciously Corked Rack", object: rack2, walkPos: [-0.3, -2.5], verbs: ["look", "sniff", "eddie"] },
    { id: "cel_rack82", label: "1982 Bordeaux Rack ('DOOR')", object: rack82, walkPos: [2.8, -2.4], verbs: ["look", "take", "sniff"] },
    { id: "cel_boss", label: "Head Sommelier (Crowbar!)", object: headSom, walkPos: [1.6, -1.2], verbs: ["look", "talk", "bonmot", "use"] },
    { id: "cel_back", label: "Stairs to Dining Room", object: backDoor, walkPos: [-4.6, 1.4], verbs: ["look", "take"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-4.2, 0, 1.6],
    spawnRot: 1.2,
    bounds: { minX: -5.6, maxX: 5.6, minZ: -3.5, maxZ: 4.1, maxY: 4.1 },
    bgColor: 0x100a09,
    fogColor: 0x170f0d,
    fogDensity: 0.032,
    defaultCam: { pos: [-0.2, 2.9, 4.3], look: [0.3, 1.5, -3.5] },
    presets: [
      { label: "Cellar Vault", pos: [-0.2, 2.9, 4.3], look: [0.3, 1.5, -3.5] },
      { label: "The 1982 Rack", pos: [0.6, 2.0, 0.2], look: [3.1, 1.5, -4.0] },
      { label: "Shiraz & Corked", pos: [-1.4, 2.1, 0.4], look: [-2.4, 1.5, -4.0] },
    ],
  };
}

function buildNeedle(state) {
  const group = new THREE.Group();
  // Circular Space Needle Observation Deck!
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(6.6, 6.6, 0.3, 28),
    stdMat({ map: pavementTexture(4, 4), color: 0x4b5560 })
  );
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  group.add(floor);

  // Outer Glass & Steel Safety Rail
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(6.45, 6.45, 1.25, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x8eb3cc, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  rail.position.y = 0.65;
  group.add(rail);

  const railTop = new THREE.Mesh(
    new THREE.TorusGeometry(6.45, 0.08, 8, 28),
    stdMat({ color: 0xc2ccd4, metalness: 0.7, roughness: 0.3 })
  );
  railTop.rotation.x = Math.PI / 2;
  railTop.position.y = 1.28;
  group.add(railTop);

  // Distant 360° Rainy Seattle Skyline Ring
  const skyRing = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 30, 16, 24, 1, true),
    new THREE.MeshBasicMaterial({ map: skylineTexture(true), side: THREE.BackSide })
  );
  skyRing.position.y = 1.5;
  group.add(skyRing);

  const amb = new THREE.AmbientLight(0x9fb8d1, 0.85);
  const dir = new THREE.DirectionalLight(0xd9e8ff, 0.9);
  dir.position.set(6, 10, 5);
  dir.castShadow = true;
  group.add(amb, dir);
  addWarmLight(group, 0, 3.6, 0, 0xffe2ad, 2.2, 16);

  // Coin-Operated Observation Viewer pointing WSW toward Waterfront Cork Flag
  const viewer = new THREE.Group();
  viewer.position.set(-3.4, 0, -3.5);
  viewer.rotation.y = 0.55;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.35, 8), stdMat({ color: 0x3b444d, metalness: 0.6 }));
  post.position.y = 0.68;
  const bino = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.26, 0.62), stdMat({ color: 0xb89642, metalness: 0.7, roughness: 0.3 }));
  bino.position.set(0, 1.48, 0);
  viewer.add(post, bino);
  group.add(viewer);

  // Forgotten Cork Crew Cooler behind Viewer
  const cooler = new THREE.Group();
  cooler.position.set(-4.6, 0, -2.0);
  addBox(cooler, 0.75, 0.52, 0.48, stdMat({ color: 0x7d2028 }), 0, 0.26, 0);
  addBox(cooler, 0.78, 0.1, 0.52, stdMat({ color: 0xefe7d8 }), 0, 0.54, 0);
  group.add(cooler);

  // Martin arrived early by cab!
  const martin = createCharacter("martin_standing");
  martin.position.set(1.8, 0, -3.0);
  martin.rotation.y = -0.4;
  group.add(martin);

  // Central Space Needle Elevator Core
  const elevCore = new THREE.Group();
  elevCore.position.set(3.8, 0, 1.4);
  addBox(elevCore, 2.2, 3.6, 2.2, stdMat({ color: 0x2e3945, metalness: 0.45 }), 0, 1.8, 0);
  const elDoor = addBox(elevCore, 1.2, 2.4, 0.12, stdMat({ color: 0xc29e4c, metalness: 0.65 }), -1.12, 1.2, 0);
  elDoor.rotation.y = Math.PI / 2;
  group.add(elevCore);

  // Cork Captain lurking near the Elevator Deck!
  const captain = createCharacter("cork_captain");
  captain.position.set(1.4, 0, 1.8);
  captain.rotation.y = -1.2;
  captain.visible = !!state.flags.b9_martin && !state.flags.b9_done;
  group.add(captain);

  const npcs = new Map([["martin", martin], ["cork_captain", captain]]);
  const hotspots = [
    { id: "ndl_viewer", label: "Coin-Operated Skyline Viewer", object: viewer, walkPos: [-2.4, -2.4], verbs: ["look", "take"] },
    { id: "ndl_cooler", label: "Forgotten Cork Crew Cooler", object: cooler, walkPos: [-3.4, -1.6], verbs: ["look", "take", "eddie"] },
    { id: "ndl_martin", label: "Martin Crane (Took a Cab)", object: martin, walkPos: [0.8, -2.0], verbs: ["look", "talk", "bonmot"] },
    { id: "ndl_elev", label: "Space Needle Elevator", object: elevCore, walkPos: [2.2, 1.4], verbs: ["look", "take"] },
    { id: "ndl_captain", label: "Cork Captain (High-Wind Ambush!)", object: captain, walkPos: [0.1, 1.4], verbs: ["look", "talk", "bonmot", "use"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-1.2, 0, 2.6],
    spawnRot: 2.8,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -5.2, maxZ: 5.2, maxY: 5.5 },
    bgColor: 0x162230,
    fogColor: 0x1d2b3b,
    fogDensity: 0.018,
    rain: "heavy",
    windStrength: 1.6,
    defaultCam: { pos: [-1.4, 3.1, 5.4], look: [0.2, 1.4, -1.8] },
    presets: [
      { label: "Observation Deck", pos: [-1.4, 3.1, 5.4], look: [0.2, 1.4, -1.8] },
      { label: "Viewer & Skyline", pos: [-0.8, 2.0, -0.8], look: [-3.6, 1.4, -3.6] },
      { label: "Martin & Elevator", pos: [-2.6, 2.5, 2.2], look: [2.4, 1.4, -0.5] },
    ],
  };
}

function buildHideout(state) {
  const group = new THREE.Group();
  const floor = buildRoomShell(
    group,
    13.5,
    5.0,
    10.5,
    stdMat({ map: pavementTexture(5, 4), color: 0x3b3532 }),
    stdMat({ map: brickTexture("#4a2520", "#1a100e", 5, 2) }),
    0x120b0a
  );
  addWarmLight(group, -2.5, 3.8, -1.2, 0xffbe75, 2.4, 14);
  addWarmLight(group, 3.5, 3.8, -1.5, 0xff5a52, 2.1, 13);

  // Stacked Ransom Wine Cases
  const stash = new THREE.Group();
  stash.position.set(-4.8, 0, -3.5);
  addBox(stash, 2.2, 2.8, 0.85, stdMat({ map: wineRackTexture("8 CASES") }), 0, 1.4, 0);
  group.add(stash);

  // Table with Flung Cell Key!
  const keyTable = new THREE.Group();
  keyTable.position.set(-2.6, 0, 0.6);
  addBox(keyTable, 1.2, 0.82, 0.75, stdMat({ map: woodTexture("#52311b", "#2f1b0d") }), 0, 0.41, 0);
  const keyMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.025, 6, 12),
    stdMat({ color: 0xe6c35c, metalness: 0.8, roughness: 0.25 })
  );
  keyMesh.rotation.x = Math.PI / 2;
  keyMesh.position.set(0.12, 0.86, 0);
  keyMesh.visible = !state.flags.b10_key;
  keyTable.add(keyMesh);
  group.add(keyTable);

  // Weeping Traumatized Cork Crew Thief
  const thief = createCharacter("thug");
  thief.position.set(-2.6, 0, -1.8);
  thief.rotation.y = 0.2;
  group.add(thief);

  // Iron Holding Cell + Niles swirling Merlot!
  const cellGroup = new THREE.Group();
  cellGroup.position.set(0.8, 0, -2.4);
  const iron = stdMat({ color: 0x26292e, metalness: 0.7 });
  for (let bx = -1.2; bx <= 1.2; bx += 0.4) {
    if (state.flags.b10_niles && Math.abs(bx) < 0.5) continue; // Unlocked cell door open!
    addBox(cellGroup, 0.06, 3.2, 0.06, iron, bx, 1.6, 1.1);
  }
  addBox(cellGroup, 2.6, 0.1, 0.1, iron, 0, 3.2, 1.1);
  group.add(cellGroup);

  const niles = createCharacter("niles");
  niles.position.set(0.8, 0, state.flags.b10_niles ? -0.4 : -2.3);
  niles.rotation.y = 0;
  group.add(niles);

  // Velvet-Curtained Back Room + THE BROKER!
  const curtainL = addBox(group, 0.65, 3.6, 0.25, stdMat({ color: 0x6b121e }), 4.6, 1.8, -1.2);
  const curtainR = addBox(group, 0.65, 3.6, 0.25, stdMat({ color: 0x6b121e }), 4.6, 1.8, 1.6);
  void curtainL;
  void curtainR;

  const broker = createCharacter("broker");
  broker.position.set(5.3, 0, 0.2);
  broker.rotation.y = -Math.PI / 2;
  group.add(broker);

  const npcs = new Map([["thief", thief], ["niles", niles], ["broker", broker]]);
  const hotspots = [
    { id: "hid_stash", label: "Cork Crew Ransom Wine Stash", object: stash, walkPos: [-3.8, -2.2], verbs: ["look", "take", "sniff", "eddie"] },
    { id: "hid_table", label: "Table (Flung Cell Key)", object: keyTable, walkPos: [-1.7, 1.3], verbs: ["look", "take"] },
    { id: "hid_thief", label: "Weeping Cork Crew Kidnapper", object: thief, walkPos: [-2.2, -0.5], verbs: ["look", "talk", "bonmot"] },
    { id: "hid_niles", label: "Niles Crane (Mid-Flight)", object: niles, walkPos: [0.8, 0.6], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "hid_broker", label: "The Broker (Back Room)", object: broker, walkPos: [3.6, 0.2], verbs: ["look", "talk", "bonmot"] },
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    spawn: [-4.5, 0, 2.8],
    spawnRot: 1.0,
    bounds: { minX: -6.0, maxX: 5.8, minZ: -4.4, maxZ: 4.5, maxY: 4.6 },
    bgColor: 0x110908,
    fogColor: 0x190d0b,
    fogDensity: 0.028,
    defaultCam: { pos: [-1.0, 3.2, 5.1], look: [0.6, 1.4, -1.6] },
    presets: [
      { label: "Hideout Wide", pos: [-1.0, 3.2, 5.1], look: [0.6, 1.4, -1.6] },
      { label: "Niles's Cell", pos: [-0.8, 2.1, 1.6], look: [0.8, 1.4, -2.2] },
      { label: "The Broker's Alcove", pos: [1.5, 2.2, 2.2], look: [5.2, 1.4, 0.2] },
    ],
  };
}
