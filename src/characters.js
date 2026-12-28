// Articulated 1999 Gabriel Knight 3-style low-poly 3D characters.
// Built from faceted sculpted anatomy (tapered jackets, lapels, ovoid craniums,
// 3D noses/ears/necks, cylindrical tapered limbs, dress shoes, and curved hair).
import * as THREE from "../vendor/three.module.min.js";

function mat(color, roughness = 0.76, metalness = 0.06) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading: true,
  });
}

function makeFaceTexture(skinHex, eyeColor = "#1a1410", beard = false, moustache = false, glasses = false, feminine = false) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle 1999 hand-painted facial shading (cheeks, brow sockets, chin)
  ctx.fillStyle = "rgba(70,35,20,0.12)";
  ctx.fillRect(0, 108, 128, 20);
  ctx.fillStyle = "rgba(85,48,30,0.11)";
  ctx.beginPath();
  ctx.ellipse(42, 50, 13, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(86, 50, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = feminine ? "rgba(195,78,72,0.18)" : "rgba(185,82,68,0.12)";
  ctx.beginPath();
  ctx.ellipse(28, 70, 12, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(100, 70, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyebrows
  ctx.strokeStyle = feminine ? "#4a271a" : "#3c2818";
  ctx.lineWidth = feminine ? 3.2 : 4;
  ctx.beginPath();
  ctx.moveTo(27, 36);
  ctx.quadraticCurveTo(42, 29, 55, 36);
  ctx.moveTo(73, 36);
  ctx.quadraticCurveTo(86, 29, 101, 36);
  ctx.stroke();

  // Almond eyes + iris + catchlight
  for (const cx of [42, 86]) {
    ctx.fillStyle = "#f7f2ea";
    ctx.beginPath();
    ctx.ellipse(cx, 50, 10.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(cx, 50, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 2, 47, 2.2, 2.2);
    if (feminine) {
      ctx.strokeStyle = "#261612";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, 49, 11, 6.5, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
  }

  if (glasses) {
    ctx.strokeStyle = "#c8a34f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(42, 50, 14, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(86, 50, 14, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(56, 49);
    ctx.lineTo(72, 49);
    ctx.stroke();
  }

  // Nose shadow & philtrum
  ctx.fillStyle = "rgba(80,40,25,0.18)";
  ctx.fillRect(60, 54, 8, 18);

  // Sculpted lips
  ctx.fillStyle = feminine ? "#a33c42" : "#7a3b36";
  ctx.beginPath();
  ctx.ellipse(64, 92, feminine ? 14 : 15, feminine ? 4.4 : 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (moustache) {
    ctx.fillStyle = "#5c3f26";
    ctx.beginPath();
    ctx.moveTo(42, 85);
    ctx.quadraticCurveTo(64, 76, 86, 85);
    ctx.quadraticCurveTo(64, 89, 42, 85);
    ctx.fill();
  }
  if (beard) {
    ctx.fillStyle = "#4d3522";
    ctx.beginPath();
    ctx.ellipse(64, 108, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const PROFILES = {
  frasier: {
    height: 1.85,
    skin: "#e3b996",
    suit: 0x6a523c,
    shirt: 0xefe5d1,
    tie: 0x7c2026,
    pants: 0x3b2e24,
    hair: 0x5c3e26,
    hairStyle: "frasier_bald",
  },
  niles: {
    height: 1.78,
    skin: "#ecc7a8",
    suit: 0x3f4752,
    shirt: 0xf7f2e7,
    tie: 0x8f2d38,
    pants: 0x2a2f38,
    hair: 0xc29e5a,
    hairStyle: "parted",
    slim: true,
  },
  martin: {
    height: 1.72,
    skin: "#dfb290",
    suit: 0x5e6e4a,
    shirt: 0xd9cbb0,
    tie: null,
    pants: 0x453d32,
    hair: 0xbcb9b0,
    hairStyle: "short",
    seated: true,
    cane: true,
  },
  martin_standing: {
    height: 1.72,
    skin: "#dfb290",
    suit: 0x5e6e4a,
    shirt: 0xd9cbb0,
    tie: null,
    pants: 0x453d32,
    hair: 0xbcb9b0,
    hairStyle: "short",
    cane: true,
  },
  roz: {
    height: 1.7,
    skin: "#e6ba98",
    suit: 0x6b222c,
    shirt: 0xf0e4d2,
    tie: null,
    pants: 0x262124,
    hair: 0x692b1e,
    hairStyle: "bob",
    slim: true,
  },
  daphne: {
    height: 1.69,
    skin: "#ebd0ba",
    suit: 0x385957,
    shirt: 0xf5ebdc,
    tie: null,
    pants: 0x2f3b44,
    hair: 0x362218,
    hairStyle: "long",
    slim: true,
    bag: true,
  },
  doorman: {
    height: 1.78,
    skin: "#d8a882",
    suit: 0x1e2c44,
    shirt: 0xf0ece2,
    tie: 0x9e7d32,
    pants: 0x182130,
    hair: 0x3b3530,
    hairStyle: "cap",
  },
  barista: {
    height: 1.72,
    skin: "#e0b694",
    suit: 0x2c4a39,
    shirt: 0xe6ddc8,
    tie: null,
    pants: 0x2a2926,
    hair: 0x4c3525,
    hairStyle: "parted",
    apron: 0x1f3a2c,
  },
  fishmonger: {
    height: 1.8,
    skin: "#d6a07c",
    suit: 0x384d64,
    shirt: 0xd8dce0,
    tie: null,
    pants: 0x2b3036,
    hair: 0x523926,
    hairStyle: "beanie",
    apron: 0xc29e44,
  },
  maitre: {
    height: 1.82,
    skin: "#e8c4a6",
    suit: 0x1b191d,
    shirt: 0xfaf7f0,
    tie: 0x111111,
    pants: 0x141316,
    hair: 0x2e2a26,
    hairStyle: "slick",
    moustache: true,
    slim: true,
  },
  thug: {
    height: 1.82,
    skin: "#d2a280",
    suit: 0x332b2d,
    shirt: 0x4a3d3f,
    tie: null,
    pants: 0x221d1f,
    hair: 0x261f1b,
    hairStyle: "cork_hat",
  },
  sommelier: {
    height: 1.8,
    skin: "#e0ba9a",
    suit: 0x36161e,
    shirt: 0xf6eedf,
    tie: 0x1a1416,
    pants: 0x1c1418,
    hair: 0x2e231c,
    hairStyle: "slick",
    apron: 0xf2eadc,
    moustache: true,
  },
  head_sommelier: {
    height: 1.9,
    skin: "#e4be9c",
    suit: 0x47121d,
    shirt: 0xfaf2e4,
    tie: 0xd4ad52,
    pants: 0x1c1216,
    hair: 0x241d18,
    hairStyle: "cork_crown",
    apron: 0xf2eadc,
    moustache: true,
    crowbar: true,
  },
  cork_captain: {
    height: 1.92,
    skin: "#d7a47e",
    suit: 0x263242,
    shirt: 0xeae0cc,
    tie: 0x8a242c,
    pants: 0x1a2029,
    hair: 0x3a2a1d,
    hairStyle: "cork_admiral",
    beard: true,
  },
  broker: {
    height: 1.88,
    skin: "#e3b896",
    suit: 0x5c1824,
    shirt: 0xf4e8d2,
    tie: 0xd4ae5a,
    pants: 0x201518,
    hair: 0x8a837b,
    hairStyle: "slick",
    glasses: true,
    wineGlass: true,
  },
};

export const CHARACTER_KINDS = Object.keys(PROFILES);

export function createCharacter(kind, options = {}) {
  if (kind === "eddie") return createEddie();
  const p = PROFILES[kind] || PROFILES.thug;
  const g = new THREE.Group();
  const s = (p.height || 1.8) / 1.8;
  const w = p.slim ? 0.86 : 1.0;

  const suitMat = mat(p.suit);
  const lapelMat = mat(p.suit, 0.65, 0.08);
  const shirtMat = mat(p.shirt, 0.85);
  const pantsMat = mat(p.pants);
  const shoeMat = mat(0x1f1712, 0.42, 0.14);
  const skinMat = mat(p.skin, 0.82);

  // Sculpted tapered legs with knees & Oxford dress shoes
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.125 * w, 0.78 * s, 0);
  rightLeg.position.set(0.125 * w, 0.78 * s, 0);

  const thighGeo = new THREE.CylinderGeometry(0.088 * w, 0.072 * w, 0.37 * s, 8);
  const calfGeo = new THREE.CylinderGeometry(0.07 * w, 0.056 * w, 0.35 * s, 8);
  const kneeGeo = new THREE.SphereGeometry(0.072 * w, 8, 6);

  for (const leg of [leftLeg, rightLeg]) {
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.18 * s;
    thigh.castShadow = true;
    leg.add(thigh);

    const knee = new THREE.Mesh(kneeGeo, pantsMat);
    knee.position.set(0, -0.36 * s, 0.01);
    leg.add(knee);

    const calf = new THREE.Mesh(calfGeo, pantsMat);
    calf.position.y = -0.54 * s;
    calf.castShadow = true;
    leg.add(calf);

    // Sculpted Oxford shoe (heel + rounded vamp toe)
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.73 * s, 0.035);
    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.058 * w, 0.064 * w, 0.09, 8), shoeMat);
    const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.068 * w, 8, 6), shoeMat);
    vamp.scale.set(0.95, 0.68, 1.55);
    vamp.position.set(0, -0.008, 0.065);
    shoeGroup.add(heel, vamp);
    shoeGroup.castShadow = true;
    leg.add(shoeGroup);

    if (p.seated) {
      leg.rotation.x = -Math.PI / 2.25;
      leg.position.y = 0.52 * s;
      leg.position.z = 0.12;
      thigh.position.y = -0.14 * s;
      knee.position.y = -0.28 * s;
      calf.position.y = -0.43 * s;
      shoeGroup.position.set(0, -0.57 * s, 0.055);
    }
    g.add(leg);
  }

  // Sculpted tailored torso (chest taper + waist + flared suit jacket skirt + lapels)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = p.seated ? 0.55 * s : 0.78 * s;

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * w, 0.175 * w, 0.44 * s, 10),
    suitMat
  );
  chest.scale.set(1, 1, 0.62);
  chest.position.y = 0.4 * s;
  chest.castShadow = true;
  torsoGroup.add(chest);

  const jacketSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.178 * w, 0.22 * w, 0.24 * s, 10),
    suitMat
  );
  jacketSkirt.scale.set(1, 1, 0.65);
  jacketSkirt.position.y = 0.11 * s;
  jacketSkirt.castShadow = true;
  torsoGroup.add(jacketSkirt);

  // Belt / waist trim
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.184 * w, 0.184 * w, 0.045, 10),
    mat(0x1f1712, 0.5, 0.2)
  );
  belt.scale.set(1, 1, 0.66);
  belt.position.y = 0.19 * s;
  torsoGroup.add(belt);

  // Shirt V-front + sculpted collar
  const shirtV = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088 * w, 0.025 * w, 0.34 * s, 6),
    shirtMat
  );
  shirtV.scale.set(1, 1, 0.35);
  shirtV.position.set(0, 0.45 * s, 0.118);
  torsoGroup.add(shirtV);

  // Jacket notched lapels
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.062 * w, 0.32 * s, 0.03), lapelMat);
    lapel.position.set(side * 0.075 * w, 0.44 * s, 0.125);
    lapel.rotation.z = side * 0.18;
    lapel.rotation.y = -side * 0.18;
    torsoGroup.add(lapel);
  }

  if (p.tie) {
    const tieMat = mat(p.tie, 0.42);
    const knot = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), tieMat);
    knot.position.set(0, 0.57 * s, 0.138);
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.036, 0.28 * s, 5), tieMat);
    blade.scale.set(1, 1, 0.35);
    blade.position.set(0, 0.41 * s, 0.14);
    torsoGroup.add(knot, blade);
  }

  if (p.apron) {
    const apronMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195 * w, 0.225 * w, 0.62 * s, 10, 1, true, -0.78, 1.56),
      mat(p.apron, 0.85)
    );
    apronMesh.scale.set(1, 1, 0.72);
    apronMesh.position.set(0, 0.14 * s, 0.03);
    torsoGroup.add(apronMesh);
  }

  // Tapered articulated arms with shoulder caps, elbows, shirt cuffs & sculpted hands
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.275 * w, 0.57 * s, 0);
  rightArm.position.set(0.275 * w, 0.57 * s, 0);

  const shoulderGeo = new THREE.SphereGeometry(0.078 * w, 8, 6);
  const upperArmGeo = new THREE.CylinderGeometry(0.068 * w, 0.056 * w, 0.27 * s, 8);
  const forearmGeo = new THREE.CylinderGeometry(0.054 * w, 0.043 * w, 0.24 * s, 8);
  const cuffGeo = new THREE.CylinderGeometry(0.045 * w, 0.045 * w, 0.035, 8);
  const handGeo = new THREE.SphereGeometry(0.048, 8, 6);

  for (const arm of [leftArm, rightArm]) {
    const sh = new THREE.Mesh(shoulderGeo, suitMat);
    sh.scale.set(1, 0.9, 0.92);
    arm.add(sh);

    const upper = new THREE.Mesh(upperArmGeo, suitMat);
    upper.position.y = -0.14 * s;
    upper.castShadow = true;
    arm.add(upper);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.055 * w, 6, 6), suitMat);
    elbow.position.y = -0.27 * s;
    arm.add(elbow);

    const lower = new THREE.Mesh(forearmGeo, suitMat);
    lower.position.y = -0.39 * s;
    lower.castShadow = true;
    arm.add(lower);

    const cuff = new THREE.Mesh(cuffGeo, shirtMat);
    cuff.position.y = -0.51 * s;
    arm.add(cuff);

    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.scale.set(0.85, 1.15, 0.68);
    hand.position.y = -0.56 * s;
    arm.add(hand);

    torsoGroup.add(arm);
  }

  // Hand-held props
  if (p.cane) {
    const caneGroup = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.015, 0.88, 8),
      mat(0x4b2e19, 0.4)
    );
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.018, 6, 10, Math.PI),
      mat(0x4b2e19, 0.4)
    );
    hook.position.set(0, 0.44, -0.055);
    hook.rotation.y = Math.PI / 2;
    caneGroup.add(shaft, hook);
    caneGroup.position.set(0, -0.52 * s, 0.18);
    caneGroup.rotation.x = 0.2;
    rightArm.add(caneGroup);
  }
  if (p.bag) {
    const bag = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.3, 8),
      mat(0xc7ae7c)
    );
    bag.scale.set(1.2, 1, 0.55);
    bag.position.set(0.06, -0.64 * s, 0.04);
    rightArm.add(bag);
  }
  if (p.crowbar) {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.64, 6),
      mat(0x7a1c1c, 0.35, 0.65)
    );
    bar.position.set(0, -0.56 * s, 0.24);
    bar.rotation.x = Math.PI / 2.6;
    rightArm.add(bar);
  }
  if (p.wineGlass) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.014, 10), mat(0xdce6ed, 0.2, 0.2));
    foot.position.set(0, -0.58 * s, 0.16);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8), mat(0xdce6ed, 0.2, 0.2));
    stem.position.set(0, -0.52 * s, 0.16);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.026, 0.11, 10), mat(0x6e101c, 0.22));
    bowl.position.set(0, -0.41 * s, 0.16);
    rightArm.add(foot, stem, bowl);
    rightArm.rotation.x = -0.6;
  }

  // Sculpted 1999 Low-Poly Anatomical Head (neck + ovoid cranium + curved face + 3D nose + ears)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.64 * s, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.12, 8), skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), skinMat);
  cranium.scale.set(0.92, 1.14, 0.96);
  cranium.position.y = 0.21;
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Curved front face patch aligned to +Z (phi = PI/2 faces +Z in Three.js SphereGeometry!)
  const isFeminine = kind === "roz" || kind === "daphne";
  const faceTex = makeFaceTexture(
    p.skin,
    "#1a1410",
    !!(p.beard || options.disguise),
    !!(p.moustache || options.disguise),
    !!p.glasses,
    isFeminine
  );
  const faceMat = new THREE.MeshStandardMaterial({
    color: faceTex ? 0xffffff : p.skin,
    map: faceTex || null,
    roughness: 0.84,
    flatShading: false,
  });
  // Anatomical vertical placement: hairline (theta=0.88, y=0.317) -> eyes (y=0.224) -> nose (y=0.188) -> lips (y=0.140)
  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.1475, 14, 12, Math.PI / 2 - 0.72, 1.44, 0.88, 1.56),
    faceMat
  );
  facePatch.name = "face_patch";
  facePatch.scale.set(0.92, 1.14, 0.96);
  facePatch.position.y = 0.21;
  headGroup.add(facePatch);

  // Sculpted 3D nose & ears
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 4), skinMat);
  nose.name = "face_nose";
  nose.position.set(0, 0.19, 0.141);
  nose.rotation.x = Math.PI * 0.46;
  headGroup.add(nose);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat);
    ear.name = "face_ear";
    ear.scale.set(0.45, 1.15, 0.8);
    ear.position.set(side * 0.132, 0.205, -0.005);
    headGroup.add(ear);
  }

  // Sculpted Hair / Hat Geometry — strictly clear of the front facePatch (+Z, y in [0.10..0.28])!
  const hairMat = mat(p.hair || 0x3b2818, 0.86);
  const hairDoubleMat = new THREE.MeshStandardMaterial({
    color: p.hair || 0x3b2818,
    roughness: 0.86,
    metalness: 0.04,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const style = p.hairStyle;
  if (style === "frasier_bald") {
    // Classic Frasier horseshoe hair band around sides & back (-Z), smooth bald dome on top
    // In CylinderGeometry, theta=PI is -Z (back of head) and theta=0 is +Z (front face).
    const fringe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.142, 0.146, 0.085, 12, 1, false, Math.PI * 0.42, Math.PI * 1.16),
      hairDoubleMat
    );
    fringe.name = "hair_fringe";
    fringe.scale.set(0.96, 1, 0.98);
    fringe.position.set(0, 0.23, -0.01);
    headGroup.add(fringe);

    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 10, 8, Math.PI + 0.42, Math.PI - 0.84, 0.72, 1.25),
      hairMat
    );
    backHair.name = "hair_back";
    backHair.scale.set(0.95, 1.08, 0.98);
    backHair.position.y = 0.21;
    headGroup.add(backHair);
  } else if (style === "parted" || style === "short" || style === "slick") {
    // Top crown sits cleanly above the forehead hairline (theta <= 0.34*PI => y >= 0.30 in front)
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.153, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.34),
      hairMat
    );
    cap.name = "hair_cap";
    cap.scale.set(0.94, 1.08, 0.98);
    cap.position.set(0, 0.222, -0.008);
    // Back & temple hair centered on phi = 1.5*PI (-Z) so +Z face stays 100% open
    const back = new THREE.Mesh(
      new THREE.SphereGeometry(0.151, 12, 8, Math.PI + 0.32, Math.PI - 0.64, 0.42, 1.55),
      hairMat
    );
    back.name = "hair_back";
    back.scale.set(0.95, 1.12, 0.98);
    back.position.y = 0.21;
    headGroup.add(cap, back);
  } else if (style === "bob") {
    // Roz's sculpted auburn bob: crown above hairline + double-sided drape centered on BACK (-Z, theta=PI)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.157, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.34),
      hairMat
    );
    crown.name = "hair_crown";
    crown.scale.set(0.97, 1.08, 1.0);
    crown.position.set(0, 0.222, -0.01);
    // CylinderGeometry theta in [0.36*PI .. 1.64*PI] wraps sides & back (-Z), leaving [-65°..+65°] front face wide open!
    const drape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.152, 0.168, 0.24, 14, 1, true, Math.PI * 0.36, Math.PI * 1.28),
      hairDoubleMat
    );
    drape.name = "hair_drape";
    drape.position.set(0, 0.165, -0.012);
    headGroup.add(crown, drape);
  } else if (style === "long") {
    // Daphne's shoulder-length hair: crown above hairline + double-sided drape centered on BACK (-Z, theta=PI)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.157, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.34),
      hairMat
    );
    crown.name = "hair_crown";
    crown.scale.set(0.97, 1.08, 1.0);
    crown.position.set(0, 0.222, -0.01);
    const drape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.152, 0.184, 0.38, 14, 1, true, Math.PI * 0.36, Math.PI * 1.28),
      hairDoubleMat
    );
    drape.name = "hair_drape";
    drape.position.set(0, 0.095, -0.014);
    headGroup.add(crown, drape);
  } else if (style === "cap") {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.145, 0.11, 12), mat(0x1b273c));
    crown.name = "hat_cap";
    crown.position.set(0, 0.36, 0);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 0.022, 10, 1, false, -0.8, 1.6),
      mat(0x111111, 0.35)
    );
    brim.name = "hat_brim";
    brim.position.set(0, 0.315, 0.06);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.028, 12), mat(0xd4ad52, 0.35, 0.65));
    band.name = "hat_band";
    band.position.set(0, 0.32, 0);
    headGroup.add(crown, brim, band);
  } else if (style === "beanie") {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.156, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.36),
      mat(0x6e2d24)
    );
    cap.name = "hat_beanie";
    cap.scale.set(0.95, 1.12, 0.98);
    cap.position.set(0, 0.232, 0);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.144, 0.024, 6, 12), mat(0x572019));
    cuff.name = "hat_beanie_cuff";
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.305, 0);
    headGroup.add(cap, cuff);
  } else if (style === "cork_hat" || style === "cork_crown" || style === "cork_admiral") {
    // Signature Cork Crew giant wine-cork headgear!
    const corkMat = mat(0xb88b58, 0.92);
    const h = style === "cork_admiral" ? 0.36 : style === "cork_crown" ? 0.28 : 0.24;
    const r = style === "cork_admiral" ? 0.175 : 0.142;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 0.92, h, 12), corkMat);
    cork.name = "hat_cork";
    cork.position.set(0, 0.33 + h / 2, 0);
    cork.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.02, 6, 12), corkMat);
    rim.name = "hat_cork_rim";
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.33 + h, 0);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.045, 12), mat(0x6e1824));
    band.name = "hat_cork_band";
    band.position.set(0, 0.365, 0);
    headGroup.add(cork, rim, band);
  }

  // Optional GK3 Cork-Sommelier Disguise Overlay (for Frasier in Le Cigare Volant!)
  const disguiseGroup = new THREE.Group();
  const fakeBeard = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mat(0xe8dcc4));
  fakeBeard.scale.set(1.05, 0.72, 0.55);
  fakeBeard.position.set(0, 0.09, 0.13);
  const corkPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.15, 10), mat(0xb88b58));
  corkPin.position.set(0, 0.42, 0);
  const apronMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.24, 0.62, 10, 1, true, -0.78, 1.56),
    mat(0x283f32)
  );
  apronMesh.scale.set(1, 1, 0.72);
  apronMesh.position.set(0, -0.5, 0.04);
  disguiseGroup.add(fakeBeard, corkPin, apronMesh);
  disguiseGroup.visible = !!options.disguise;
  headGroup.add(disguiseGroup);

  torsoGroup.add(headGroup);
  g.add(torsoGroup);

  g.userData.rig = {
    kind,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    torsoGroup,
    disguiseGroup,
    seated: !!p.seated,
    baseY: 0,
    phase: Math.random() * Math.PI * 2,
    walking: false,
    talking: false,
  };
  return g;
}

function createEddie() {
  const g = new THREE.Group();
  const whiteMat = mat(0xf2ebe0, 0.85);
  const spotMat = mat(0x6e4728, 0.88);
  const darkMat = mat(0x1b1410, 0.45);
  const collarMat = mat(0x8e1f28, 0.55);

  // Rounded Jack Russell Terrier barrel body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.24, 6, 10), whiteMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.28, 0);
  body.castShadow = true;
  g.add(body);

  // Classic Jack Russell brown saddle patch
  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.122, 8, 8), spotMat);
  spot.scale.set(1.02, 0.85, 0.92);
  spot.position.set(0, 0.31, -0.02);
  g.add(spot);

  // Red leather collar + brass tag
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 6, 10), collarMat);
  collar.position.set(0, 0.33, 0.16);
  collar.rotation.x = 0.5;
  g.add(collar);

  // Sculpted head + tapered muzzle + folded Jack Russell ears
  const head = new THREE.Group();
  head.position.set(0, 0.39, 0.22);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), whiteMat);
  skull.scale.set(0.95, 0.92, 1.05);

  const earGeo = new THREE.ConeGeometry(0.048, 0.12, 4);
  const earL = new THREE.Mesh(earGeo, spotMat);
  earL.position.set(-0.095, 0.05, 0.02);
  earL.rotation.set(0.35, 0, 2.55);
  const earR = new THREE.Mesh(earGeo, spotMat);
  earR.position.set(0.095, 0.05, 0.02);
  earR.rotation.set(0.35, 0, -2.55);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.062, 0.11, 8), whiteMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.025, 0.11);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat);
  nose.position.set(0, -0.015, 0.165);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), darkMat);
  eyeL.position.set(-0.048, 0.025, 0.092);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.048;

  head.add(skull, earL, earR, snout, nose, eyeL, eyeR);
  g.add(head);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.16, 6), whiteMat);
  tail.position.set(0, 0.38, -0.22);
  tail.rotation.x = -0.45;
  g.add(tail);

  const legs = [];
  const legGeo = new THREE.CylinderGeometry(0.032, 0.026, 0.2, 6);
  const pawGeo = new THREE.SphereGeometry(0.032, 6, 6);
  for (const [lx, lz] of [[-0.075, 0.14], [0.075, 0.14], [-0.075, -0.14], [0.075, -0.14]]) {
    const legGroup = new THREE.Group();
    legGroup.position.set(lx, 0.2, lz);
    const leg = new THREE.Mesh(legGeo, whiteMat);
    leg.position.y = -0.1;
    leg.castShadow = true;
    const paw = new THREE.Mesh(pawGeo, whiteMat);
    paw.scale.set(1, 0.65, 1.25);
    paw.position.set(0, -0.19, 0.015);
    legGroup.add(leg, paw);
    g.add(legGroup);
    legs.push(legGroup);
  }

  g.userData.rig = {
    kind: "eddie",
    headGroup: head,
    tail,
    legs,
    phase: 0,
    walking: false,
    talking: false,
  };
  return g;
}

export function animateCharacter(charGroup, dt, time) {
  const rig = charGroup?.userData?.rig;
  if (!rig) return;

  if (rig.kind === "eddie") {
    rig.tail.rotation.z = Math.sin(time * (rig.walking ? 16 : 7)) * 0.45;
    if (rig.walking) {
      rig.legs.forEach((l, i) => {
        l.rotation.x = Math.sin(time * 14 + (i % 2 ? Math.PI : 0)) * 0.55;
      });
      rig.headGroup.rotation.x = 0.12 + Math.sin(time * 10) * 0.06;
    } else {
      rig.legs.forEach((l) => {
        l.rotation.x *= 0.85;
      });
      rig.headGroup.rotation.y = Math.sin(time * 1.4) * 0.25;
      rig.headGroup.rotation.x = 0;
    }
    return;
  }

  const t = time + rig.phase;
  if (rig.walking && !rig.seated) {
    const sw = Math.sin(t * 9.5);
    rig.leftLeg.rotation.x = sw * 0.55;
    rig.rightLeg.rotation.x = -sw * 0.55;
    rig.leftArm.rotation.x = -sw * 0.42;
    rig.rightArm.rotation.x = sw * 0.42;
    rig.torsoGroup.position.y = 0.78 + Math.abs(sw) * 0.035;
  } else {
    if (!rig.seated) {
      rig.leftLeg.rotation.x *= 0.82;
      rig.rightLeg.rotation.x *= 0.82;
    }
    rig.leftArm.rotation.x *= 0.85;
    if (rig.kind !== "broker") rig.rightArm.rotation.x *= 0.85;
    rig.headGroup.rotation.y = Math.sin(t * 0.85) * 0.12;
  }

  if (rig.talking) {
    rig.leftArm.rotation.x = -0.55 + Math.sin(time * 7.5) * 0.28;
    rig.rightArm.rotation.x = -0.65 + Math.cos(time * 6.5) * 0.26;
    rig.headGroup.rotation.x = Math.sin(time * 8.5) * 0.08;
  } else {
    rig.headGroup.rotation.x *= 0.85;
  }
  void dt;
}
