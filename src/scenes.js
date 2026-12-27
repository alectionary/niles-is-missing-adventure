// All 10 low-poly 1999 Gabriel Knight 3-style 3D Seattle locations.
// Every indoor scene is a fully enclosed 4-walled room; outdoor scenes sit inside full 360° Seattle environments.
import * as THREE from "../vendor/three.module.min.js";
import { createCharacter } from "./characters.js";
import { makeBoxCollider } from "./collision.js";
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

function addWarmLight(parent, x, y, z, color = 0xffd296, intensity = 2.4, dist = 16) {
  const l = new THREE.PointLight(color, intensity, dist, 1.4);
  l.position.set(x, y, z);
  l.castShadow = false;
  parent.add(l);
  return l;
}

function buildRoomShell(group, w, h, d, floorMat, wallMat, ceilColor = 0x2a2019) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Full 4-walled enclosure (back -Z, front +Z, left -X, right +X) + ceiling so no void is ever visible
  addBox(group, w, h, 0.25, wallMat, 0, h / 2, -d / 2, false);
  addBox(group, w, h, 0.25, wallMat, 0, h / 2, d / 2, false);
  addBox(group, 0.25, h, d, wallMat, -w / 2, h / 2, 0, false);
  addBox(group, 0.25, h, d, wallMat, w / 2, h / 2, 0, false);
  addBox(group, w, 0.2, d, stdMat({ color: ceilColor }), 0, h, 0, false);

  // Architectural baseboards & crown moldings so walls read like real 1999 interior sets
  const trimMat = stdMat({ color: 0x382416, roughness: 0.65 });
  for (const ty of [0.1, h - 0.14]) {
    addBox(group, w - 0.2, 0.16, 0.08, trimMat, 0, ty, -d / 2 + 0.14, false);
    addBox(group, w - 0.2, 0.16, 0.08, trimMat, 0, ty, d / 2 - 0.14, false);
    addBox(group, 0.08, 0.16, d - 0.2, trimMat, -w / 2 + 0.14, ty, 0, false);
    addBox(group, 0.08, 0.16, d - 0.2, trimMat, w / 2 - 0.14, ty, 0, false);
  }

  const amb = new THREE.AmbientLight(0xe4d7c2, 0.88);
  const dir = new THREE.DirectionalLight(0xffe6c2, 0.92);
  dir.position.set(4, 8, 6);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  group.add(amb, dir);

  return floor;
}

function makeFloorLamp(x, z, shadeColor = 0xf0dfb8) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const brass = stdMat({ color: 0xc29e4c, metalness: 0.65, roughness: 0.3 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.07, 12), brass);
  base.position.y = 0.035;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.55, 8), brass);
  pole.position.y = 0.82;
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.3, 0.34, 12, 1, true),
    stdMat({ color: shadeColor, emissive: 0xffc670, emissiveIntensity: 0.38, side: THREE.DoubleSide })
  );
  shade.position.y = 1.62;
  g.add(base, pole, shade);
  return g;
}

function makeWineBarrel(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.36, 0.02),
    new THREE.Vector2(0.45, 0.32),
    new THREE.Vector2(0.47, 0.56),
    new THREE.Vector2(0.45, 0.8),
    new THREE.Vector2(0.36, 1.1),
    new THREE.Vector2(0.01, 1.12),
  ];
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 12),
    stdMat({ map: woodTexture("#5a361e", "#321c0d") })
  );
  body.castShadow = true;
  g.add(body);
  const hoopMat = stdMat({ color: 0x222428, metalness: 0.72, roughness: 0.42 });
  for (const [hy, hr] of [[0.18, 0.415], [0.42, 0.465], [0.7, 0.465], [0.94, 0.415]]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.016, 6, 14), hoopMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  return g;
}

function makeBistroChair(x, z, rotY = 0, cushionColor = 0x6b222a) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const wood = stdMat({ color: 0x3b2214, roughness: 0.55 });
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.06, 12), stdMat({ color: cushionColor }));
  seat.position.y = 0.46;
  g.add(seat);
  for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.46, 6), wood);
    leg.position.set(lx, 0.23, lz);
    g.add(leg);
  }
  // Curved bentwood backrest loop
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 12, Math.PI), wood);
  arch.position.set(0, 0.72, -0.19);
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), wood);
  postL.position.set(-0.18, 0.62, -0.19);
  const postR = postL.clone();
  postR.position.x = 0.18;
  g.add(arch, postL, postR);
  return g;
}

function makeFlutedColumn(x, z, h = 4.9) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const marble = stdMat({ map: marbleTexture(2, 4), roughness: 0.4 });
  const brass = stdMat({ color: 0xb89242, metalness: 0.6, roughness: 0.35 });
  addBox(g, 0.68, 0.24, 0.68, marble, 0, 0.12, 0, false);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, h - 0.52, 12), marble);
  shaft.position.y = h / 2;
  shaft.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 12), brass);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = h - 0.32;
  addBox(g, 0.72, 0.24, 0.72, marble, 0, h - 0.14, 0, false);
  g.add(shaft, collar);
  return g;
}

function makeSteinwayPiano() {
  const piano = new THREE.Group();
  const ebony = stdMat({ color: 0x151314, roughness: 0.24, metalness: 0.22 });
  const brass = stdMat({ color: 0xd4ae54, metalness: 0.78, roughness: 0.28 });

  // Authentic curved S-silhouette grand piano rim using ExtrudeGeometry!
  const rimShape = new THREE.Shape();
  rimShape.moveTo(-1.05, 0.62);
  rimShape.lineTo(1.05, 0.62);
  rimShape.lineTo(1.05, 0.15);
  rimShape.bezierCurveTo(0.85, -0.05, 0.62, -0.22, 0.56, -0.62);
  rimShape.bezierCurveTo(0.45, -1.08, -0.42, -1.16, -0.92, -0.78);
  rimShape.bezierCurveTo(-1.08, -0.58, -1.05, -0.1, -1.05, 0.62);

  const bodyGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, ebony);
  body.position.y = 1.06;
  body.castShadow = true;
  body.receiveShadow = true;
  piano.add(body);

  // Golden cast-iron Steinway harp plate & diagonal strings inside the open rim
  const harpGeo = new THREE.ExtrudeGeometry(rimShape, { depth: 0.03, bevelEnabled: false });
  harpGeo.rotateX(Math.PI / 2);
  const harp = new THREE.Mesh(harpGeo, stdMat({ color: 0xb68d38, metalness: 0.7, roughness: 0.35 }));
  harp.scale.set(0.86, 1, 0.84);
  harp.position.set(0, 1.09, -0.03);
  piano.add(harp);

  // Propped grand lid + brass prop stick
  const lidGeo = new THREE.ExtrudeGeometry(rimShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
  lidGeo.rotateX(Math.PI / 2);
  const lid = new THREE.Mesh(lidGeo, ebony);
  lid.position.set(-1.04, 1.12, 0);
  lid.rotation.z = 0.44;
  lid.castShadow = true;
  // Translate geometry locally so hinge sits at left rim (-1.04)
  lidGeo.translate(1.04, 0, 0);
  piano.add(lid);

  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), brass);
  stick.position.set(0.55, 1.38, -0.18);
  stick.rotation.z = -0.22;
  piano.add(stick);

  // Keybed with white ivories + stepped black accidentals
  addBox(piano, 1.92, 0.1, 0.36, ebony, 0, 0.82, 0.68);
  addBox(piano, 1.72, 0.06, 0.26, stdMat({ color: 0xf4eee2, roughness: 0.4 }), 0, 0.89, 0.72);
  for (let i = -7; i <= 7; i++) {
    if (i % 7 === 0 || i % 7 === 3 || i % 7 === -4) continue;
    addBox(piano, 0.048, 0.045, 0.14, ebony, i * 0.108, 0.925, 0.66, false);
  }

  // Turned tapered Steinway legs + brass casters + pedal lyre
  for (const [lx, lz] of [[-0.86, 0.56], [0.86, 0.56], [-0.2, -0.82]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.042, 0.78, 8), ebony);
    leg.position.set(lx, 0.42, lz);
    leg.castShadow = true;
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 8), brass);
    caster.position.set(lx, 0.025, lz);
    piano.add(leg, caster);
  }
  const lyre = new THREE.Group();
  lyre.position.set(0, 0.12, 0.35);
  addBox(lyre, 0.32, 0.08, 0.1, ebony, 0, 0.04, 0);
  for (const px of [-0.09, 0, 0.09]) {
    addBox(lyre, 0.03, 0.025, 0.12, brass, px, 0.02, 0.08, false);
  }
  const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.65, 6), brass);
  rodL.position.set(-0.1, 0.36, 0);
  const rodR = rodL.clone();
  rodR.position.x = 0.1;
  lyre.add(rodL, rodR);
  piano.add(lyre);

  // Jammed Cork & Folded Ransom Note visible right on the golden harp!
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.15, 10), stdMat({ color: 0xc2955e }));
  cork.position.set(0.24, 1.15, -0.02);
  cork.rotation.z = 0.48;
  const note = addBox(piano, 0.38, 0.018, 0.25, stdMat({ color: 0xf7ebd2 }), -0.18, 1.12, 0.06);
  note.rotation.y = 0.25;
  piano.add(cork);

  return piano;
}

function addOutdoorPanorama(group, night = false, radius = 34) {
  // 360° Seattle skyline cylinder + overcast rainy sky cap + deep Puget Sound water/city floor below
  const skyRing = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 20, 32, 1, true),
    new THREE.MeshBasicMaterial({ map: skylineTexture(night), side: THREE.BackSide })
  );
  skyRing.position.y = 4.2;
  group.add(skyRing);

  const skyCap = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 1, 32),
    new THREE.MeshBasicMaterial({ color: night ? 0x0d1624 : 0x3b4d5e, side: THREE.DoubleSide })
  );
  skyCap.rotation.x = Math.PI / 2;
  skyCap.position.y = 14.0;
  group.add(skyCap);

  const seaBelow = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 2, 32),
    new THREE.MeshBasicMaterial({ color: night ? 0x0f1a28 : 0x243442 })
  );
  seaBelow.rotation.x = -Math.PI / 2;
  seaBelow.position.y = -4.2;
  group.add(seaBelow);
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
  // Door jamb & outer casing
  addBox(dg, 1.38, 2.58, 0.14, stdMat({ color: 0x2c170b }), 0, 1.29, 0);
  // Dim hallway threshold backing revealed when the hinged door swings open
  addBox(dg, 1.14, 2.38, 0.04, stdMat({ color: 0x16100c, emissive: 0x1d130b, emissiveIntensity: 0.45, roughness: 0.95 }), 0, 1.21, 0.05, false);

  // Hinged door leaf pivoted along its local -X edge so negative rotY swings inward into the room
  const hinge = new THREE.Group();
  hinge.position.set(-0.575, 0, 0.08);
  addBox(hinge, 1.15, 2.4, 0.1, stdMat({ color }), 0.575, 1.21, 0.01);
  if (brass) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), stdMat({ color: 0xd9b35c, metalness: 0.7, roughness: 0.3 }));
    knob.position.set(0.995, 1.1, 0.09);
    hinge.add(knob);
  }
  dg.add(hinge);
  dg.userData.hinge = hinge;
  dg.userData.isOpen = false;
  dg.userData.openDoor = () => {
    hinge.rotation.y = -1.22;
    dg.userData.isOpen = true;
  };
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
  addWarmLight(group, -2, 3.8, -1, 0xffd59c, 2.6, 15);
  addWarmLight(group, 3, 3.6, 1.5, 0xffc682, 2.2, 13);
  addWarmLight(group, 0, 3.6, 3.4, 0xffd296, 1.6, 12);

  // Persian rug
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), stdMat({ map: rugTexture() }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.5, 0.012, 0.6);
  group.add(rug);

  // Panoramic Seattle skyline window with mullions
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
  addBox(winFrame, 5.1, 0.08, 0.16, stdMat({ color: 0x3b2416 }), 0, 0.45, 0.05, false);
  group.add(winFrame);

  // Frasier's famed African carved sculpture on a fluted pedestal + warm floor lamp
  const totem = new THREE.Group();
  totem.position.set(2.4, 0, -3.9);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.15, 10), stdMat({ color: 0x362014 }));
  ped.position.y = 0.58;
  const bust = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), stdMat({ color: 0x5c361e, roughness: 0.65 }));
  bust.scale.set(0.85, 1.65, 0.8);
  bust.position.y = 1.48;
  totem.add(ped, bust);
  group.add(totem);
  group.add(makeFloorLamp(-3.8, -3.8));
  group.add(makeFloorLamp(4.2, -3.4));

  // Rear (+Z) wall art & kitchen archway so 360° panning feels completely inhabited
  const rearArt = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.4, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("RAUSCHENBERG", "SEATTLE GALLERY", "#2a1e17", "#e6c77c") })
  );
  rearArt.position.set(-2.2, 2.3, 4.58);
  rearArt.rotation.y = Math.PI;
  group.add(rearArt);
  addBox(group, 1.9, 2.7, 0.16, stdMat({ color: 0x362014 }), 2.8, 1.35, 4.58, false);

  // First-Editions Bookshelf with sculpted crown cornice
  const shelf = new THREE.Group();
  shelf.position.set(-5.3, 0, -2.0);
  addBox(shelf, 0.9, 2.9, 2.6, stdMat({ map: bookshelfTexture() }), 0, 1.45, 0);
  addBox(shelf, 1.02, 0.14, 2.75, stdMat({ color: 0x3a2214 }), 0, 2.95, 0);
  group.add(shelf);

  // Sculpted Curved S-Body Steinway Grand Piano with Harp, Keys, Pedals, Cork & Ransom Note!
  const piano = makeSteinwayPiano();
  piano.position.set(-1.2, 0, -2.1);
  group.add(piano);

  // Frasier's famed rolled-arm designer cream sofa (exact Coco Chanel replica!)
  const sofa = new THREE.Group();
  sofa.position.set(-1.4, 0, 2.3);
  const cream = stdMat({ color: 0xd9ccb2, roughness: 0.88 });
  const woodFoot = stdMat({ color: 0x3b2416 });
  addBox(sofa, 2.36, 0.34, 0.88, cream, 0, 0.24, 0);
  // Three tufted seat cushions + curved bolster arms
  for (const cx of [-0.74, 0, 0.74]) {
    const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.74, 8), cream);
    cush.rotation.z = Math.PI / 2;
    cush.scale.set(0.32, 1, 1.15);
    cush.position.set(cx, 0.44, -0.04);
    sofa.add(cush);
  }
  addBox(sofa, 2.4, 0.62, 0.24, cream, 0, 0.66, 0.34);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.92, 10), cream);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(side * 1.18, 0.56, 0);
    sofa.add(arm);
    addBox(sofa, 0.26, 0.48, 0.9, cream, side * 1.14, 0.32, 0);
    for (const fz of [-0.36, 0.36]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.1, 6), woodFoot);
      foot.position.set(side * 1.1, 0.05, fz);
      sofa.add(foot);
    }
  }
  group.add(sofa);

  // Martin's hideous winged green-plaid recliner + Martin
  const chair = new THREE.Group();
  chair.position.set(2.8, 0, -0.9);
  chair.rotation.y = -0.55;
  const plaid = stdMat({ map: plaidTexture() });
  addBox(chair, 1.1, 0.5, 0.98, plaid, 0, 0.28, 0);
  addBox(chair, 1.1, 0.94, 0.28, plaid, 0, 0.84, -0.38);
  for (const side of [-1, 1]) {
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.96, 8), plaid);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(side * 0.54, 0.58, 0);
    chair.add(bolster);
    addBox(chair, 0.22, 0.56, 0.96, plaid, side * 0.52, 0.34, 0);
  }
  group.add(chair);

  const martin = createCharacter("martin");
  martin.position.set(2.8, 0.14, -0.82);
  martin.rotation.y = -0.55;
  group.add(martin);

  const npcs = new Map([["martin", martin]]);

  const eddieObj = createCharacter("eddie");
  eddieObj.position.set(3.5, 0, 0.35);
  eddieObj.rotation.y = -1.2;
  eddieObj.visible = !state.hasEddie;
  group.add(eddieObj);
  if (!state.hasEddie) npcs.set("eddie", eddieObj);

  const door = makeDoor(group, 5.75, -0.4, -Math.PI / 2, 0x522e19);

  const hotspots = [
    { id: "apt_shelf", label: "First-Edition Bookshelf", object: shelf, walkPos: [-4.1, -1.6], verbs: ["look", "take", "eddie"] },
    { id: "apt_piano", label: "Steinway Grand Piano", object: piano, walkPos: [-1.1, -0.5], verbs: ["look", "take", "sniff", "bonmot"] },
    { id: "apt_martin", label: "Martin Crane", object: martin, walkPos: [1.65, 0.15], verbs: ["look", "talk", "bonmot"] },
    { id: "apt_eddie", label: "Eddie (Sitting Smugly)", object: eddieObj, walkPos: [2.4, 0.65], verbs: ["look", "talk", "take"] },
    { id: "apt_door", label: "Deadbolted Front Door", object: door, walkPos: [4.5, -0.4], verbs: ["look", "take", "use", "bonmot"] },
  ];

  const colliders = [
    makeBoxCollider("apt_shelf", -5.3, -2.0, 1.0, 2.7, 3.0),
    makeBoxCollider("apt_piano", -1.2, -2.1, 2.05, 1.85, 1.65),
    makeBoxCollider("apt_sofa", -1.4, 2.3, 2.55, 0.98, 1.05, { blocksCamera: false }),
    makeBoxCollider("apt_martin_chair", 2.8, -0.9, 1.28, 1.18, 1.55, { blocksCamera: false }),
    makeBoxCollider("apt_totem", 2.4, -3.9, 0.65, 0.65, 1.85),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-3.0, 0, 1.0],
    spawnRot: 1.1,
    bounds: { minX: -5.2, maxX: 5.2, minZ: -3.9, maxZ: 3.9, maxY: 4.1 },
    bgColor: 0x201a16,
    fogColor: 0x201a16,
    fogDensity: 0.015,
    defaultCam: { pos: [0.4, 2.8, 3.8], look: [0.2, 1.35, -1.2] },
    presets: [
      { label: "Wide Living Room", pos: [0.4, 2.8, 3.8], look: [0.2, 1.35, -1.2] },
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
  addWarmLight(group, 0, 4.2, -1, 0xffe2ad, 3.0, 18);
  addWarmLight(group, -4, 3.6, 1.5, 0xffcc88, 1.8, 12);
  addWarmLight(group, 3.5, 3.6, 2.5, 0xffd59c, 1.8, 12);

  // Fluted marble Corinthian columns framing the upscale Elliott Bay Towers lobby
  group.add(makeFlutedColumn(-4.9, 2.4, 4.9));
  group.add(makeFlutedColumn(4.9, -3.7, 4.9));

  // Rear (+Z) Elliott Bay Towers glass front entrance looking out onto rainy Seattle
  const frontGlass = new THREE.Group();
  frontGlass.position.set(0, 2.1, 4.82);
  addBox(frontGlass, 5.2, 3.0, 0.16, stdMat({ color: 0x9e7d32, metalness: 0.6 }), 0, 0, 0, false);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.6), new THREE.MeshBasicMaterial({ map: skylineTexture(false) }));
  pane.rotation.y = Math.PI;
  pane.position.z = -0.09;
  frontGlass.add(pane);
  group.add(frontGlass);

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

  // Sculpted Potted Ficus with layered foliage clusters
  const ficus = new THREE.Group();
  ficus.position.set(-2.0, 0, -3.5);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.28, 0.62, 12), stdMat({ color: 0x8c4c2f }));
  pot.position.y = 0.31;
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.04, 6, 12), stdMat({ color: 0x9e5938 }));
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.62;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.25, 8), stdMat({ color: 0x4b2f1c }));
  trunk.position.y = 1.02;
  const leafMat = stdMat({ color: 0x2c5c34 });
  const l1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), leafMat);
  l1.position.set(0, 1.85, 0);
  const l2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), stdMat({ color: 0x356e3d }));
  l2.position.set(-0.32, 1.62, 0.18);
  const l3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), leafMat);
  l3.position.set(0.32, 1.68, -0.14);
  ficus.add(pot, potRim, trunk, l1, l2, l3);
  group.add(ficus);

  // Brass "EB" Elevator with Arched Floor Dial + Forged "OUT OF ORDER" Sign
  const elev = new THREE.Group();
  elev.position.set(0.3, 0, -4.75);
  const brassMat = stdMat({ color: 0xa6833c, metalness: 0.62, roughness: 0.34 });
  addBox(elev, 2.5, 3.0, 0.22, brassMat, 0, 1.5, 0);
  const dialArch = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.16, 14, 1, false, 0, Math.PI), brassMat);
  dialArch.rotation.z = Math.PI / 2;
  dialArch.rotation.y = Math.PI / 2;
  dialArch.position.set(0, 3.02, 0.06);
  elev.add(dialArch);
  addBox(elev, 0.98, 2.5, 0.12, stdMat({ color: 0x826730, metalness: 0.55 }), -0.52, 1.28, 0.08);
  addBox(elev, 0.98, 2.5, 0.12, stdMat({ color: 0x826730, metalness: 0.55 }), 0.52, 1.28, 0.08);
  const ooo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.55),
    new THREE.MeshBasicMaterial({ map: signTexture("OUT OF ORDER", "~ cork doodles ~", "#f5ebd4", "#4a171c") })
  );
  ooo.position.set(0, 1.55, 0.17);
  elev.add(ooo);
  group.add(elev);

  // Concierge Desk + Brass Banker's Lamp + Doorman
  const desk = new THREE.Group();
  desk.position.set(3.4, 0, -2.0);
  addBox(desk, 2.2, 1.15, 0.9, stdMat({ map: woodTexture("#4a2916", "#2e180c") }), 0, 0.58, 0);
  addBox(desk, 2.34, 0.08, 1.02, stdMat({ map: marbleTexture(2, 1), roughness: 0.3 }), 0, 1.18, 0);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 8), brassMat);
  lampBase.position.set(-0.75, 1.24, 0.1);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.18, 8), stdMat({ color: 0x1d663a, emissive: 0x227a44, emissiveIntensity: 0.35 }));
  lampShade.rotation.z = Math.PI / 2;
  lampShade.position.set(-0.75, 1.48, 0.1);
  desk.add(lampBase, lampShade);
  group.add(desk);

  const doorman = createCharacter("doorman");
  doorman.position.set(3.4, 0, -2.75);
  doorman.rotation.y = 0;
  group.add(doorman);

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

  const colliders = [
    makeBoxCollider("lob_ficus", -2.0, -3.5, 0.85, 0.85, 2.2),
    makeBoxCollider("lob_desk", 3.4, -2.35, 2.35, 1.55, 1.85),
    makeBoxCollider("lob_crates", 5.2, 2.4, 0.9, 0.8, 1.4, { blocksCamera: false }),
    makeBoxCollider("lob_col_l", -4.9, 2.4, 0.72, 0.72, 4.9),
    makeBoxCollider("lob_col_r", 4.9, -3.7, 0.72, 0.72, 4.9),
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-3.6, 0, 2.2],
    spawnRot: 1.0,
    bounds: { minX: -5.6, maxX: 5.6, minZ: -4.1, maxZ: 4.1, maxY: 4.5 },
    bgColor: 0x1b2422,
    fogColor: 0x1b2422,
    fogDensity: 0.014,
    defaultCam: { pos: [-0.4, 2.9, 4.0], look: [0.6, 1.4, -2.0] },
    presets: [
      { label: "Grand Lobby", pos: [-0.4, 2.9, 4.0], look: [0.6, 1.4, -2.0] },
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
    stdMat({ map: woodTexture("#664126", "#3d2312", 4, 3) }),
    stdMat({ map: brickTexture("#7e4836", "#3d2219", 4, 2) }),
    0x291c15
  );
  // Warm inviting Seattle coffeehouse lighting (no indoor rain!)
  addWarmLight(group, -2.2, 3.6, -1.5, 0xffd596, 3.0, 15);
  addWarmLight(group, 2.4, 3.5, -1.2, 0xffca82, 2.8, 14);
  addWarmLight(group, 0.0, 3.5, 2.8, 0xffc880, 2.2, 13);

  // Hanging brass café pendant lamps
  for (const [lx, lz] of [[-2.0, -0.6], [1.8, -1.8], [1.8, 1.2]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.15, 6), stdMat({ color: 0x1c1816 }));
    cord.position.set(lx, 3.78, lz);
    const dome = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.24, 12, 1, true),
      stdMat({ color: 0xb88f3d, emissive: 0xffc670, emissiveIntensity: 0.3, side: THREE.DoubleSide })
    );
    dome.position.set(lx, 3.16, lz);
    group.add(cord, dome);
  }

  // Rainy Seattle "Gray Suit" Front Window
  const win = new THREE.Group();
  win.position.set(-3.2, 2.1, -4.58);
  addBox(win, 4.2, 2.5, 0.14, stdMat({ color: 0x2f1d12 }), 0, 0, 0, false);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.2), new THREE.MeshBasicMaterial({ map: skylineTexture(false) }));
  pane.position.z = 0.08;
  win.add(pane);
  group.add(win);

  // Rear (+Z) Café Nervosa cozy art wall & pastry case so 360° camera is rich
  const cafeArt = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.2, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("ESPRESSO BAR", "SEATTLE · EST. 1993", "#1c2620", "#e6c77c") })
  );
  cafeArt.position.set(1.2, 2.3, 4.58);
  cafeArt.rotation.y = Math.PI;
  group.add(cafeArt);

  // Espresso Bar Counter + Sculpted Brass Dual-Boiler Espresso Machine + Barista
  const counter = new THREE.Group();
  counter.position.set(1.6, 0, -2.9);
  addBox(counter, 4.4, 1.1, 1.0, stdMat({ map: woodTexture("#4e2d18", "#2d180b") }), 0, 0.55, 0);
  addBox(counter, 4.52, 0.08, 1.1, stdMat({ map: marbleTexture(3, 1), roughness: 0.28 }), 0, 1.12, 0);
  const brass = stdMat({ color: 0xc8a04c, metalness: 0.72, roughness: 0.28 });
  addBox(counter, 0.92, 0.48, 0.52, brass, -1.1, 1.38, 0);
  for (const bx of [-1.32, -0.88]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), brass);
    dome.position.set(bx, 1.66, 0);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), stdMat({ color: 0x1a1816 }));
    spout.position.set(bx, 1.36, 0.28);
    counter.add(dome, spout);
  }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.09, 10), stdMat({ color: 0xf4ecd8 }));
  cup.position.set(0.7, 1.2, 0.25);
  counter.add(cup);
  const menu = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 1.2),
    new THREE.MeshBasicMaterial({ map: signTexture("CAFÉ NERVOSA", "DOUBLE SHORT LATTE", "#1b241f", "#e8d8b0") })
  );
  menu.position.set(0, 2.6, -1.65);
  counter.add(menu);
  group.add(counter);

  const barista = createCharacter("barista");
  barista.position.set(1.6, 0, -3.75);
  group.add(barista);

  const apronProp = new THREE.Group();
  apronProp.position.set(4.5, 1.35, -4.45);
  addBox(apronProp, 0.52, 0.85, 0.06, stdMat({ color: 0x223b2c }), 0, 0, 0);
  apronProp.visible = !state.inventory.includes("apron") && !state.flags.b7_disguise;
  group.add(apronProp);

  // Roz's Bistro Table + Bentwood Chairs + Roz
  const rozTable = new THREE.Group();
  rozTable.position.set(1.8, 0, 1.2);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 14), stdMat({ color: 0x6e4425 }));
  top.position.y = 0.82;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.22, 0.82, 10), stdMat({ color: 0x221d1a }));
  leg.position.y = 0.41;
  const rozCup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.036, 0.085, 10), stdMat({ color: 0xf5efe2 }));
  rozCup.position.set(0.2, 0.89, -0.1);
  rozTable.add(top, leg, rozCup);
  group.add(rozTable);
  group.add(makeBistroChair(1.8, 2.02, Math.PI));

  const roz = createCharacter("roz");
  roz.position.set(2.55, 0, 0.85);
  roz.rotation.y = -1.1;
  group.add(roz);

  const cornerTable = new THREE.Group();
  cornerTable.position.set(-3.4, 0, 1.4);
  cornerTable.add(top.clone(), leg.clone());
  group.add(cornerTable);
  group.add(makeBistroChair(-4.2, 1.4, Math.PI / 2));

  const exitDoor = makeDoor(group, 5.75, 1.0, -Math.PI / 2, 0x3b2618);

  const npcs = new Map([["barista", barista], ["roz", roz]]);
  const hotspots = [
    { id: "cafe_window", label: "Rainy Seattle Window", object: win, walkPos: [-2.8, -2.8], verbs: ["look"] },
    { id: "cafe_barista", label: "The Barista & Espresso Bar", object: barista, walkPos: [1.5, -1.6], verbs: ["look", "talk", "take", "bonmot"] },
    { id: "cafe_apron", label: "Spare Service Apron", object: apronProp, walkPos: [4.2, -3.0], verbs: ["look", "take"] },
    { id: "cafe_roz", label: "Roz Doyle", object: roz, walkPos: [0.85, 1.2], verbs: ["look", "talk", "bonmot"] },
    { id: "cafe_corner", label: "Suspicious Corner Table", object: cornerTable, walkPos: [-2.2, 1.4], verbs: ["look", "eddie", "sniff"] },
    { id: "cafe_door", label: "Sidewalk Exit", object: exitDoor, walkPos: [4.5, 1.0], verbs: ["look", "take"] },
  ];

  const colliders = [
    makeBoxCollider("cafe_counter", 1.6, -3.35, 4.45, 1.85, 1.85),
    makeBoxCollider("cafe_roz_table", 2.05, 1.15, 1.45, 1.3, 1.25, { blocksCamera: false }),
    makeBoxCollider("cafe_corner_table", -3.6, 1.4, 1.45, 1.25, 1.05, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-1.1, 0, 2.5],
    spawnRot: 0.6,
    bounds: { minX: -5.2, maxX: 5.2, minZ: -3.9, maxZ: 3.9, maxY: 3.95 },
    bgColor: 0x241a14,
    fogColor: 0x241a14,
    fogDensity: 0.014,
    defaultCam: { pos: [-0.8, 2.7, 3.8], look: [0.8, 1.3, -1.5] },
    presets: [
      { label: "Café Overview", pos: [-0.8, 2.7, 3.8], look: [0.8, 1.3, -1.5] },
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
  addWarmLight(group, 0, 3.5, 0.6, 0xffbe72, 2.9, 13);
  addWarmLight(group, 2.5, 2.6, -2.2, 0xe08256, 1.6, 10);

  // Hanging bare Edison bulb & oak wine barrels in the waterfront brick cellar
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), stdMat({ color: 0x161414 }));
  cord.position.set(0, 3.72, 0.6);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    stdMat({ color: 0xffe49e, emissive: 0xffb854, emissiveIntensity: 0.9 })
  );
  bulb.position.set(0, 3.28, 0.6);
  group.add(cord, bulb);
  group.add(makeWineBarrel(-4.2, 3.2));
  group.add(makeWineBarrel(4.2, 3.1));

  // Cylindrical Iron Holding Cell Bars dividing z = -0.3
  const bars = new THREE.Group();
  const iron = stdMat({ color: 0x242628, metalness: 0.72, roughness: 0.42 });
  for (let x = -4.6; x <= 4.6; x += 0.55) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.0, 8), iron);
    bar.position.set(x, 2.0, -0.3);
    bar.castShadow = true;
    bars.add(bar);
  }
  addBox(bars, 9.6, 0.1, 0.1, iron, 0, 1.4, -0.3);
  addBox(bars, 9.6, 0.1, 0.1, iron, 0, 2.8, -0.3);
  group.add(bars);

  const tastingTable = new THREE.Group();
  tastingTable.position.set(1.55, 0, 1.1);
  addBox(tastingTable, 0.9, 0.08, 0.65, stdMat({ map: woodTexture("#52311c", "#321c0d") }), 0, 0.74, 0);
  for (const [lx, lz] of [[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]]) {
    const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.72, 8), stdMat({ color: 0x3b2214 }));
    tleg.position.set(lx, 0.36, lz);
    tastingTable.add(tleg);
  }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.035, 0.14, 10), stdMat({ color: 0x70101e, roughness: 0.2 }));
  glass.position.set(0, 0.92, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.048, 0.14, 8), stdMat({ color: 0xd8e0e6, roughness: 0.2 }));
  stem.position.set(0, 0.82, 0);
  const merlotBottle = makeWineBottle(0x2e1518);
  merlotBottle.position.set(-0.28, 0.78, -0.14);
  tastingTable.add(glass, stem, merlotBottle);
  if (isNight2) {
    for (const gx of [-0.22, 0.24]) {
      const g2 = glass.clone();
      g2.position.x = gx;
      tastingTable.add(g2);
    }
  }
  group.add(tastingTable);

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
    { id: "niles_merlot", label: isNight2 ? "Second Pour Ransom Wine" : "Hospitality Merlot", object: tastingTable, walkPos: [0.55, 1.65], verbs: ["look", "sniff", "bonmot"] },
    { id: "niles_thermo", label: "Cellar Thermometer (74°F!)", object: thermo, walkPos: [-3.5, 1.1], verbs: ["look", "bonmot"] },
    { id: "niles_racks", label: "Captors' Ransom Wine Rack", object: racks, walkPos: [-1.4, 0.65], verbs: ["look", "sniff"] },
    { id: "niles_guard", label: isNight2 ? "Visibly Sweating Kidnapper" : "Cork Crew Guard", object: guard, walkPos: [0.4, 0.7], verbs: ["look", "talk", "bonmot"] },
  ];

  const colliders = [
    makeBoxCollider("cell_bars", 0, -0.3, 10.2, 0.16, 4.0, { blocksCamera: false }),
    makeBoxCollider("cell_table", 1.55, 1.1, 0.95, 0.7, 1.05, { blocksCamera: false }),
    makeBoxCollider("cell_barrel_l", -4.2, 3.2, 0.96, 0.96, 1.15, { blocksCamera: false }),
    makeBoxCollider("cell_barrel_r", 4.2, 3.1, 0.96, 0.96, 1.15, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-1.2, 0, 2.2],
    spawnRot: 2.7,
    bounds: {
      minX: -4.4, maxX: 4.4, minZ: 0.25, maxZ: 3.5,
      camMinX: -4.5, camMaxX: 4.5, camMinZ: -3.5, camMaxZ: 3.6, maxY: 3.8,
    },
    bgColor: 0x18110f,
    fogColor: 0x18110f,
    fogDensity: 0.025,
    defaultCam: { pos: [-1.6, 2.4, 3.4], look: [0.4, 1.35, -1.6] },
    presets: [
      { label: "Inside Holding Cell", pos: [-1.6, 2.4, 3.4], look: [0.4, 1.35, -1.6] },
      { label: "Peek Through Bars", pos: [0.4, 1.7, 0.3], look: [0.6, 1.3, -2.6] },
      { label: "Tasting Table Close-Up", pos: [2.6, 1.8, 2.6], look: [1.55, 0.9, 1.1] },
    ],
    onUpdate: (dt, t) => {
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
  addWarmLight(group, -1.5, 3.6, -1.0, 0xffd5a2, 2.6, 15);
  addWarmLight(group, 3.2, 3.4, -1.5, 0xff7060, 1.8, 10);
  addWarmLight(group, 0, 3.6, 2.8, 0xd8e4f0, 1.5, 12);

  // Rear (+Z) studio award plaque
  const award = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.1, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("SEABEE AWARD", "BEST PSYCHIATRY SHOW", "#1e242c", "#e6c77c") })
  );
  award.position.set(0, 2.3, 4.58);
  award.rotation.y = Math.PI;
  group.add(award);

  const onAir = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.72, 0.2),
    new THREE.MeshBasicMaterial({ map: signTexture("ON AIR", "KACL 780 AM", "#8a161a", "#fff1d0") })
  );
  onAir.position.set(0.5, 3.4, -4.5);
  group.add(onAir);

  // Sculpted Broadcast Desk with articulated boom mic + foam windscreen + CRT SIDNEY terminal
  const desk = new THREE.Group();
  desk.position.set(-1.2, 0, -1.4);
  addBox(desk, 2.8, 0.85, 1.3, stdMat({ map: woodTexture("#4e3120", "#2f1b10") }), 0, 0.42, 0);
  const boomBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.05, 8), stdMat({ color: 0x202224 }));
  boomBase.position.set(0.4, 0.87, 0.2);
  const boomArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), stdMat({ color: 0x2a2d30, metalness: 0.6 }));
  boomArm.position.set(0.4, 1.12, 0.2);
  boomArm.rotation.x = 0.22;
  const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.1, 4, 8), stdMat({ color: 0x2a2c30, roughness: 0.9 }));
  micHead.rotation.x = Math.PI / 2;
  micHead.position.set(0.4, 1.36, 0.28);
  desk.add(boomBase, boomArm, micHead);

  const crt = new THREE.Group();
  crt.position.set(-0.75, 0.85, -0.1);
  addBox(crt, 0.65, 0.55, 0.52, stdMat({ color: 0xd4ccb8 }), 0, 0.28, 0);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.4),
    new THREE.MeshBasicMaterial({ map: signTexture("SIDNEY 780", "READY >_", "#0d2428", "#6ef2c8") })
  );
  scr.position.set(0, 0.28, 0.27);
  crt.add(scr);
  desk.add(crt);
  group.add(desk);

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

  const poster = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.5, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("DR. FRASIER", "I'M LISTENING", "#281c14", "#e6c77c") })
  );
  poster.position.set(-5.7, 2.1, -1.2);
  poster.rotation.y = Math.PI / 2;
  group.add(poster);

  const cart = new THREE.Group();
  cart.position.set(-3.8, 0, -3.2);
  addBox(cart, 1.0, 0.85, 0.65, stdMat({ color: 0x626b73, metalness: 0.45 }), 0, 0.48, 0);
  addBox(cart, 0.45, 0.14, 0.35, stdMat({ color: 0xf5ebd2 }), 0, 0.96, 0);
  group.add(cart);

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

  const colliders = [
    makeBoxCollider("kacl_desk", -1.2, -1.4, 2.85, 1.35, 1.45, { blocksCamera: false }),
    makeBoxCollider("kacl_booth_glass", 1.85, -1.6, 0.22, 5.2, 3.2),
    makeBoxCollider("kacl_console_roz", 2.75, -1.5, 1.6, 2.3, 1.5),
    makeBoxCollider("kacl_cart", -3.8, -3.2, 1.05, 0.72, 1.1, { blocksCamera: false }),
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-2.8, 0, 2.4],
    spawnRot: 0.7,
    bounds: { minX: -5.2, maxX: 5.2, minZ: -3.9, maxZ: 3.9, maxY: 4.0 },
    bgColor: 0x191f28,
    fogColor: 0x191f28,
    fogDensity: 0.015,
    defaultCam: { pos: [-0.8, 2.8, 3.8], look: [0.3, 1.4, -1.8] },
    presets: [
      { label: "Studio Wide", pos: [-0.8, 2.8, 3.8], look: [0.3, 1.4, -1.8] },
      { label: "Broadcast Desk", pos: [-2.6, 2.0, 1.2], look: [-0.8, 1.1, -1.5] },
      { label: "Roz's Booth", pos: [-0.2, 2.2, 1.6], look: [2.8, 1.3, -1.5] },
    ],
  };
}

function buildPike(state) {
  const group = new THREE.Group();
  // Full 360° Puget Sound & rainy Seattle panorama + wide wet cobblestone plaza (zero void!)
  addOutdoorPanorama(group, false, 34);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    stdMat({ map: pavementTexture(14, 14) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const amb = new THREE.AmbientLight(0xd2dde8, 0.85);
  const dir = new THREE.DirectionalLight(0xffe0b0, 0.95);
  dir.position.set(5, 9, 4);
  dir.castShadow = true;
  group.add(amb, dir);
  addWarmLight(group, -2, 3.6, -1.5, 0xffc67c, 2.6, 16);
  addWarmLight(group, 3, 3.6, -1.5, 0xffd592, 2.4, 16);

  // Market Arcade Roof Timber Canopy & Hanging Brass Market Lanterns
  const roofMat = stdMat({ color: 0x2e211a });
  addBox(group, 15, 0.25, 11, roofMat, 0, 4.9, -0.5, false);
  for (const lx of [-4.0, 0.0, 4.0]) {
    const lantern = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.24, 10, 1, true),
      stdMat({ color: 0x2a4536, emissive: 0xffc872, emissiveIntensity: 0.35, side: THREE.DoubleSide })
    );
    lantern.position.set(lx, 4.15, -0.8);
    group.add(lantern);
  }
  // Left & rear historic brick storefronts framing Pike Place street
  const brick = stdMat({ map: brickTexture("#69392c", "#2d1a14", 6, 2) });
  addBox(group, 1.2, 5.2, 14, brick, -7.8, 2.6, 0, false);
  addBox(group, 16, 4.8, 1.2, brick, 0, 2.4, 7.6, false);

  // Iconic Red "PUBLIC MARKET" Overhead Beam
  const signBeam = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.0, 0.25),
    new THREE.MeshBasicMaterial({ map: signTexture("PIKE PLACE MARKET", "SEATTLE WATERFRONT", "#8e1c1c", "#ffdf8c") })
  );
  signBeam.position.set(0, 4.2, -4.4);
  group.add(signBeam);

  for (const px of [-6.0, -2.0, 2.0, 6.0]) {
    const colA = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 4.8, 8), stdMat({ color: 0x3b2a22 }));
    colA.position.set(px, 2.4, -4.4);
    const colB = colA.clone();
    colB.position.z = 4.4;
    group.add(colA, colB);
  }

  // Fish Stall + Fishmonger + Flying Silver Salmon!
  const fishStall = new THREE.Group();
  fishStall.position.set(-4.0, 0, -2.2);
  addBox(fishStall, 2.8, 0.95, 1.3, stdMat({ map: woodTexture("#5c4430", "#3a2819") }), 0, 0.48, 0);
  addBox(fishStall, 2.6, 0.14, 1.1, stdMat({ color: 0xd9edf5, roughness: 0.2 }), 0, 1.02, 0);
  const salmon = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.55, 6, 10), stdMat({ color: 0x8ea8b8, metalness: 0.48, roughness: 0.28 }));
  salmon.rotation.z = Math.PI / 2;
  salmon.position.set(0, 1.65, 0.3);
  fishStall.add(salmon);
  group.add(fishStall);

  const monger = createCharacter("fishmonger");
  monger.position.set(-4.0, 0, -3.2);
  group.add(monger);

  // Artisan Brie Cheese Stall with round Brie wheels & cut wedge
  const brieStall = new THREE.Group();
  brieStall.position.set(0.2, 0, -2.3);
  addBox(brieStall, 2.8, 0.95, 1.3, stdMat({ map: woodTexture("#754d2a", "#4d2f17") }), 0, 0.48, 0);
  for (const bx of [-0.65, 0, 0.65]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 14), stdMat({ color: 0xf0d78c }));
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

  const daphne = createCharacter("daphne");
  daphne.position.set(3.4, 0, -0.8);
  daphne.rotation.y = -0.7;
  group.add(daphne);

  const arcadeExit = makeDoor(group, 6.4, 0.8, -Math.PI / 2, 0x3b281c);

  const npcs = new Map([["monger", monger], ["daphne", daphne]]);
  const hotspots = [
    { id: "pike_fish", label: "Pike Place Fishmonger", object: monger, walkPos: [-3.8, -0.6], verbs: ["look", "talk", "bonmot"] },
    { id: "pike_brie", label: "Artisan Brie Stall", object: brieStall, walkPos: [0.2, -0.7], verbs: ["look", "take", "sniff", "eddie"] },
    { id: "pike_daphne", label: "Daphne Moon", object: daphne, walkPos: [2.3, -0.2], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "pike_exit", label: "Market Arcade Exit", object: arcadeExit, walkPos: [5.1, 0.8], verbs: ["look", "take"] },
  ];

  const colliders = [
    makeBoxCollider("pike_fish_stall", -4.0, -2.55, 2.85, 2.0, 1.85),
    makeBoxCollider("pike_brie_stall", 0.2, -2.3, 2.85, 1.35, 1.85),
    makeBoxCollider("pike_daphne", 3.4, -0.8, 0.72, 0.72, 1.75, { blocksCamera: false }),
  ];
  void state;

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-2.6, 0, 2.5],
    spawnRot: 0.7,
    bounds: { minX: -6.2, maxX: 6.2, minZ: -3.8, maxZ: 4.8, maxY: 4.4 },
    bgColor: 0x344657,
    fogColor: 0x344657,
    fogDensity: 0.018,
    rain: "light",
    defaultCam: { pos: [0.0, 2.9, 4.4], look: [0.2, 1.4, -2.0] },
    presets: [
      { label: "Market Arcade", pos: [0.0, 2.9, 4.4], look: [0.2, 1.4, -2.0] },
      { label: "Fish & Brie Stalls", pos: [-1.4, 2.3, 1.5], look: [-1.6, 1.2, -2.4] },
      { label: "Daphne & Exit", pos: [1.0, 2.4, 2.8], look: [4.2, 1.3, -0.3] },
    ],
    onUpdate: (dt, t) => {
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
  addWarmLight(group, -2.2, 3.7, -1.0, 0xffd088, 2.7, 15);
  addWarmLight(group, 2.6, 3.7, -1.0, 0xffbe75, 2.5, 15);
  addWarmLight(group, 0.0, 3.6, 3.0, 0xffca82, 2.0, 14);

  // Ornate Le Cigare Volant golden ring chandelier overhead
  const chand = new THREE.Group();
  chand.position.set(0, 3.85, 0);
  const gold = stdMat({ color: 0xd4ae52, metalness: 0.78, roughness: 0.25 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 18), gold);
  ring.rotation.x = Math.PI / 2;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), gold);
  stem.position.y = 0.48;
  chand.add(ring, stem);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6),
      stdMat({ color: 0xfff0c4, emissive: 0xffb84d, emissiveIntensity: 0.9 })
    );
    bulb.position.set(Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.95);
    chand.add(bulb);
  }
  group.add(chand);

  // Rear (+Z) velvet foyer drapery
  addBox(group, 2.6, 3.2, 0.2, stdMat({ color: 0x6b141e }), 0, 1.6, 4.82, false);

  const vin = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.1, 0.1),
    new THREE.MeshBasicMaterial({ map: signTexture("LE CIGARE", "VOLANT · VIN", "#221315", "#e8c672") })
  );
  vin.position.set(-3.4, 2.4, -4.8);
  group.add(vin);

  const podium = new THREE.Group();
  podium.position.set(-2.5, 0, -1.4);
  addBox(podium, 0.8, 1.25, 0.6, stdMat({ map: woodTexture("#3b1e14", "#210f09") }), 0, 0.62, 0);
  group.add(podium);

  const maitre = createCharacter("maitre");
  maitre.position.set(-2.5, 0, -2.2);
  group.add(maitre);

  const lectern = new THREE.Group();
  lectern.position.set(1.2, 0, -2.2);
  addBox(lectern, 0.7, 1.18, 0.5, stdMat({ color: 0x3d2214 }), 0, 0.59, 0);
  const book = addBox(lectern, 0.56, 0.08, 0.42, stdMat({ color: 0x6b141e }), 0, 1.22, 0);
  book.rotation.x = 0.28;
  group.add(lectern);

  for (const [tx, tz] of [[-3.8, 2.0], [1.8, 1.8]]) {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0, tz);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.85, 16), stdMat({ color: 0xf4eee0 }));
    cyl.position.y = 0.42;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), stdMat({ color: 0xffdf94, emissive: 0xff9d2e, emissiveIntensity: 0.8 }));
    candle.position.y = 0.96;
    const btl = makeWineBottle(0x284d2a);
    btl.position.set(0.28, 0.85, -0.18);
    tbl.add(cyl, candle, btl);
    group.add(tbl);
    group.add(makeBistroChair(tx - 0.95, tz, Math.PI / 2, 0x5c1822));
    group.add(makeBistroChair(tx + 0.95, tz, -Math.PI / 2, 0x5c1822));
  }

  const serviceApron = new THREE.Group();
  serviceApron.position.set(-5.6, 1.35, 0.4);
  addBox(serviceApron, 0.08, 0.9, 0.55, stdMat({ color: 0x20352a }), 0, 0, 0);
  serviceApron.visible = !state.inventory.includes("apron") && !state.flags.b7_disguise;
  group.add(serviceApron);

  const cellarDoor = makeDoor(group, 5.9, -0.8, -Math.PI / 2, 0x2b1710);

  const npcs = new Map([["maitre", maitre]]);
  const hotspots = [
    { id: "din_maitre", label: "Maître d' of Le Cigare Volant", object: maitre, walkPos: [-2.2, -0.1], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "din_list", label: "Grand Cru Wine List", object: lectern, walkPos: [1.1, -0.8], verbs: ["look", "take", "sniff"] },
    { id: "din_apron", label: "Sommelier Service Apron", object: serviceApron, walkPos: [-4.5, 0.4], verbs: ["look", "take"] },
    { id: "din_cellar", label: "Private Wine Cellar Door", object: cellarDoor, walkPos: [4.6, -0.8], verbs: ["look", "take", "use"] },
  ];

  const colliders = [
    makeBoxCollider("din_podium", -2.5, -1.75, 0.92, 1.45, 1.85),
    makeBoxCollider("din_lectern", 1.2, -2.2, 0.8, 0.65, 1.35, { blocksCamera: false }),
    makeBoxCollider("din_tbl_l", -3.8, 2.0, 1.58, 1.55, 1.15, { blocksCamera: false }),
    makeBoxCollider("din_tbl_r", 1.8, 1.8, 1.58, 1.55, 1.15, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-0.2, 0, 3.0],
    spawnRot: Math.PI,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -4.1, maxZ: 4.1, maxY: 4.3 },
    bgColor: 0x241115,
    fogColor: 0x241115,
    fogDensity: 0.015,
    defaultCam: { pos: [0.0, 2.9, 4.0], look: [0.0, 1.4, -2.0] },
    presets: [
      { label: "Dining Room", pos: [0.0, 2.9, 4.0], look: [0.0, 1.4, -2.0] },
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
  addWarmLight(group, -2.5, 3.5, -1.0, 0xffbe74, 2.6, 14);
  addWarmLight(group, 2.8, 3.5, -1.2, 0xffae62, 2.8, 14);
  addWarmLight(group, 0.0, 3.3, 2.8, 0xffb86a, 1.8, 12);

  // Iron-hooped sculpted oak wine barrels along rear (+Z) wall
  for (const bx of [-3.0, 0.0, 3.0]) {
    group.add(makeWineBarrel(bx, 4.05));
  }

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

  const headSom = createCharacter("head_sommelier");
  headSom.position.set(2.9, 0, -2.5);
  headSom.rotation.y = -0.4;
  headSom.visible = !!state.flags.b7_rack_open && !state.flags.b7_done;
  group.add(headSom);

  const backDoor = makeDoor(group, -5.9, 1.4, Math.PI / 2, 0x3b2214);

  const npcs = new Map([["head_sommelier", headSom]]);
  const hotspots = [
    { id: "cel_rack1", label: "Ambitious Shiraz Rack", object: rack1, walkPos: [-3.6, -2.5], verbs: ["look", "sniff", "take"] },
    { id: "cel_rack2", label: "Suspiciously Corked Rack", object: rack2, walkPos: [-0.3, -2.5], verbs: ["look", "sniff", "eddie"] },
    { id: "cel_rack82", label: "1982 Bordeaux Rack ('DOOR')", object: rack82, walkPos: [2.8, -2.4], verbs: ["look", "take", "sniff"] },
    { id: "cel_boss", label: "Head Sommelier (Crowbar!)", object: headSom, walkPos: [1.6, -1.2], verbs: ["look", "talk", "bonmot", "use"] },
    { id: "cel_back", label: "Stairs to Dining Room", object: backDoor, walkPos: [-4.6, 1.4], verbs: ["look", "take"] },
  ];

  const colliders = [
    makeBoxCollider("cel_racks", -0.3, -4.1, 10.2, 0.9, 3.2),
    makeBoxCollider("cel_barrel_l", -3.0, 4.05, 0.96, 0.96, 1.2, { blocksCamera: false }),
    makeBoxCollider("cel_barrel_c", 0.0, 4.05, 0.96, 0.96, 1.2, { blocksCamera: false }),
    makeBoxCollider("cel_barrel_r", 3.0, 4.05, 0.96, 0.96, 1.2, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-4.2, 0, 1.6],
    spawnRot: 1.2,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -3.5, maxZ: 3.7, maxY: 4.0 },
    bgColor: 0x170f0d,
    fogColor: 0x170f0d,
    fogDensity: 0.022,
    defaultCam: { pos: [-0.2, 2.7, 3.6], look: [0.3, 1.5, -3.5] },
    presets: [
      { label: "Cellar Vault", pos: [-0.2, 2.7, 3.6], look: [0.3, 1.5, -3.5] },
      { label: "The 1982 Rack", pos: [0.6, 2.0, 0.2], look: [3.1, 1.5, -4.0] },
      { label: "Shiraz & Corked", pos: [-1.4, 2.1, 0.4], look: [-2.4, 1.5, -4.0] },
    ],
  };
}

function buildNeedle(state) {
  const group = new THREE.Group();
  // Full 360° night skyline + overcast sky cap + dark Puget Sound far below (zero void!)
  addOutdoorPanorama(group, true, 34);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(6.6, 6.6, 0.3, 32),
    stdMat({ map: pavementTexture(4, 4), color: 0x4b5560 })
  );
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  group.add(floor);

  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(6.45, 6.45, 1.25, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x8eb3cc, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  rail.position.y = 0.65;
  group.add(rail);

  const railTop = new THREE.Mesh(
    new THREE.TorusGeometry(6.45, 0.08, 8, 32),
    stdMat({ color: 0xc2ccd4, metalness: 0.7, roughness: 0.3 })
  );
  railTop.rotation.x = Math.PI / 2;
  railTop.position.y = 1.28;
  group.add(railTop);

  // Iconic Space Needle sloped perimeter steel ribs
  const steelMat = stdMat({ color: 0x7b8896, metalness: 0.65, roughness: 0.35 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.32, 6), steelMat);
    rib.position.set(Math.cos(a) * 6.42, 0.65, Math.sin(a) * 6.42);
    group.add(rib);
  }

  const amb = new THREE.AmbientLight(0x9fb8d1, 0.9);
  const dir = new THREE.DirectionalLight(0xd9e8ff, 0.95);
  dir.position.set(6, 10, 5);
  dir.castShadow = true;
  group.add(amb, dir);
  addWarmLight(group, 0, 3.6, 0, 0xffe2ad, 2.4, 18);

  const viewer = new THREE.Group();
  viewer.position.set(-3.4, 0, -3.5);
  viewer.rotation.y = 0.55;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 1.35, 10), stdMat({ color: 0x3b444d, metalness: 0.6 }));
  post.position.y = 0.68;
  const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.56, 10), stdMat({ color: 0xb89642, metalness: 0.7, roughness: 0.3 }));
  lensL.rotation.x = Math.PI / 2;
  lensL.position.set(-0.11, 1.48, 0);
  const lensR = lensL.clone();
  lensR.position.x = 0.11;
  viewer.add(post, lensL, lensR);
  group.add(viewer);

  const cooler = new THREE.Group();
  cooler.position.set(-4.6, 0, -2.0);
  addBox(cooler, 0.75, 0.52, 0.48, stdMat({ color: 0x7d2028 }), 0, 0.26, 0);
  addBox(cooler, 0.78, 0.1, 0.52, stdMat({ color: 0xefe7d8 }), 0, 0.54, 0);
  group.add(cooler);

  const martin = createCharacter("martin_standing");
  martin.position.set(1.8, 0, -3.0);
  martin.rotation.y = -0.4;
  group.add(martin);

  const elevCore = new THREE.Group();
  elevCore.position.set(3.8, 0, 1.4);
  addBox(elevCore, 2.2, 3.6, 2.2, stdMat({ color: 0x2e3945, metalness: 0.45 }), 0, 1.8, 0);
  const elDoor = addBox(elevCore, 1.2, 2.4, 0.12, stdMat({ color: 0xc29e4c, metalness: 0.65 }), -1.12, 1.2, 0);
  elDoor.rotation.y = Math.PI / 2;
  group.add(elevCore);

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
    { id: "ndl_elev", label: "Space Needle Elevator", object: elevCore, walkPos: [2.1, 1.4], verbs: ["look", "take"] },
    { id: "ndl_captain", label: "Cork Captain (High-Wind Ambush!)", object: captain, walkPos: [0.1, 1.4], verbs: ["look", "talk", "bonmot", "use"] },
  ];

  const colliders = [
    makeBoxCollider("ndl_viewer", -3.4, -3.5, 0.72, 0.72, 1.65, { blocksCamera: false }),
    makeBoxCollider("ndl_cooler", -4.6, -2.0, 0.82, 0.56, 0.65, { blocksCamera: false }),
    makeBoxCollider("ndl_elev_core", 3.8, 1.4, 2.3, 2.3, 3.6),
    makeBoxCollider("ndl_martin", 1.8, -3.0, 0.72, 0.72, 1.75, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-1.2, 0, 2.6],
    spawnRot: 2.8,
    bounds: { minX: -4.9, maxX: 4.9, minZ: -4.8, maxZ: 4.8, maxY: 5.2 },
    bgColor: 0x162230,
    fogColor: 0x1d2b3b,
    fogDensity: 0.015,
    rain: "heavy",
    windStrength: 1.6,
    defaultCam: { pos: [-1.2, 2.8, 4.6], look: [0.2, 1.4, -1.8] },
    presets: [
      { label: "Observation Deck", pos: [-1.2, 2.8, 4.6], look: [0.2, 1.4, -1.8] },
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
  addWarmLight(group, -2.5, 3.8, -1.2, 0xffbe75, 2.7, 16);
  addWarmLight(group, 3.5, 3.8, -1.5, 0xff6a5e, 2.3, 15);
  addWarmLight(group, 0.0, 3.6, 3.2, 0xffc27a, 1.8, 14);

  // Sculpted oak wine barrels lining Pier 54 warehouse corners
  group.add(makeWineBarrel(-5.6, 4.1));
  group.add(makeWineBarrel(5.2, 4.1));

  // Rear (+Z) warehouse loading shutter & Cork Crew banner
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 1.2, 0.08),
    new THREE.MeshBasicMaterial({ map: signTexture("PIER 54", "THE CORK CREW", "#2a1210", "#e6c36a") })
  );
  banner.position.set(0, 2.6, 5.05);
  banner.rotation.y = Math.PI;
  group.add(banner);

  const stash = new THREE.Group();
  stash.position.set(-4.8, 0, -3.5);
  addBox(stash, 2.2, 2.8, 0.85, stdMat({ map: wineRackTexture("8 CASES") }), 0, 1.4, 0);
  group.add(stash);

  const keyTable = new THREE.Group();
  keyTable.position.set(-2.6, 0, 0.6);
  addBox(keyTable, 1.2, 0.08, 0.75, stdMat({ map: woodTexture("#52311b", "#2f1b0d") }), 0, 0.78, 0);
  for (const [lx, lz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.76, 8), stdMat({ color: 0x3b2214 }));
    leg.position.set(lx, 0.38, lz);
    keyTable.add(leg);
  }
  const keyMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.025, 6, 12),
    stdMat({ color: 0xe6c35c, metalness: 0.8, roughness: 0.25 })
  );
  keyMesh.rotation.x = Math.PI / 2;
  keyMesh.position.set(0.12, 0.86, 0);
  keyMesh.visible = !state.flags.b10_key;
  keyTable.add(keyMesh);
  group.add(keyTable);

  const thief = createCharacter("thug");
  thief.position.set(-2.6, 0, -1.8);
  thief.rotation.y = 0.2;
  group.add(thief);

  const cellGroup = new THREE.Group();
  cellGroup.position.set(0.8, 0, -2.4);
  const iron = stdMat({ color: 0x26292e, metalness: 0.72 });
  for (let bx = -1.2; bx <= 1.2; bx += 0.4) {
    if (state.flags.b10_niles && Math.abs(bx) < 0.5) continue;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.2, 8), iron);
    bar.position.set(bx, 1.6, 1.1);
    cellGroup.add(bar);
  }
  addBox(cellGroup, 2.6, 0.1, 0.1, iron, 0, 3.2, 1.1);
  group.add(cellGroup);

  const niles = createCharacter("niles");
  niles.position.set(0.8, 0, state.flags.b10_niles ? -0.4 : -2.3);
  niles.rotation.y = 0;
  group.add(niles);

  addBox(group, 0.65, 3.6, 0.25, stdMat({ color: 0x6b121e }), 4.6, 1.8, -1.2);
  addBox(group, 0.65, 3.6, 0.25, stdMat({ color: 0x6b121e }), 4.6, 1.8, 1.6);

  const broker = createCharacter("broker");
  broker.position.set(5.3, 0, 0.2);
  broker.rotation.y = -Math.PI / 2;
  group.add(broker);

  const npcs = new Map([["thief", thief], ["niles", niles], ["broker", broker]]);
  const hotspots = [
    { id: "hid_stash", label: "Cork Crew Ransom Wine Stash", object: stash, walkPos: [-3.8, -2.2], verbs: ["look", "take", "sniff", "eddie"] },
    { id: "hid_table", label: "Table (Flung Cell Key)", object: keyTable, walkPos: [-1.5, 1.35], verbs: ["look", "take"] },
    { id: "hid_thief", label: "Weeping Cork Crew Kidnapper", object: thief, walkPos: [-2.2, -0.5], verbs: ["look", "talk", "bonmot"] },
    { id: "hid_niles", label: "Niles Crane (Mid-Flight)", object: niles, walkPos: [0.8, 0.6], verbs: ["look", "talk", "use", "bonmot"] },
    { id: "hid_broker", label: "The Broker (Back Room)", object: broker, walkPos: [3.6, 0.2], verbs: ["look", "talk", "bonmot"] },
  ];

  const colliders = [
    makeBoxCollider("hid_stash", -4.8, -3.5, 2.3, 0.95, 2.8),
    makeBoxCollider("hid_table", -2.6, 0.6, 1.25, 0.82, 0.95, { blocksCamera: false }),
    makeBoxCollider("hid_cell", 0.8, -2.55, 2.65, 2.45, 3.2, { blocksCamera: false }),
    makeBoxCollider("hid_broker", 5.3, 0.2, 0.8, 0.8, 1.9, { blocksCamera: false }),
    makeBoxCollider("hid_thief", -2.6, -1.8, 0.72, 0.72, 1.85, { blocksCamera: false }),
  ];

  return {
    group,
    floorMesh: floor,
    hotspots,
    npcs,
    colliders,
    spawn: [-4.5, 0, 2.8],
    spawnRot: 1.0,
    bounds: { minX: -5.8, maxX: 5.8, minZ: -4.3, maxZ: 4.3, maxY: 4.4 },
    bgColor: 0x190d0b,
    fogColor: 0x190d0b,
    fogDensity: 0.018,
    defaultCam: { pos: [-1.0, 2.9, 4.2], look: [0.6, 1.4, -1.6] },
    presets: [
      { label: "Hideout Wide", pos: [-1.0, 2.9, 4.2], look: [0.6, 1.4, -1.6] },
      { label: "Niles's Cell", pos: [-0.8, 2.1, 1.6], look: [0.8, 1.4, -2.2] },
      { label: "The Broker's Alcove", pos: [1.5, 2.2, 2.2], look: [5.2, 1.4, 0.2] },
    ],
  };
}
