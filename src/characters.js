// Articulated 1999 Gabriel Knight 3-style low-poly 3D characters.
import * as THREE from "../vendor/three.module.min.js";

function mat(color, roughness = 0.78, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading: true,
  });
}

function makeFaceTexture(skinHex, eyeColor = "#1a1410", beard = false, moustache = false, glasses = false) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 64, 64);

  // Subtle shading under chin and cheeks
  ctx.fillStyle = "rgba(70,35,20,0.12)";
  ctx.fillRect(0, 50, 64, 14);
  ctx.fillStyle = "rgba(180,85,70,0.16)";
  ctx.fillRect(10, 34, 10, 6);
  ctx.fillRect(44, 34, 10, 6);

  // Eyebrows
  ctx.fillStyle = "#3c2818";
  ctx.fillRect(14, 19, 13, 3);
  ctx.fillRect(37, 19, 13, 3);

  // Eyes
  ctx.fillStyle = "#f4efe6";
  ctx.fillRect(16, 24, 10, 6);
  ctx.fillRect(38, 24, 10, 6);
  ctx.fillStyle = eyeColor;
  ctx.fillRect(20, 25, 4, 5);
  ctx.fillRect(41, 25, 4, 5);

  if (glasses) {
    ctx.strokeStyle = "#b89648";
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 22, 14, 10);
    ctx.strokeRect(36, 22, 14, 10);
    ctx.beginPath();
    ctx.moveTo(28, 26);
    ctx.lineTo(36, 26);
    ctx.stroke();
  }

  // Nose shadow
  ctx.fillStyle = "rgba(80,40,25,0.25)";
  ctx.fillRect(30, 28, 4, 10);

  // Mouth
  ctx.fillStyle = "#6c3632";
  ctx.fillRect(24, 44, 16, 3);

  if (moustache) {
    ctx.fillStyle = "#5c3f26";
    ctx.fillRect(20, 39, 24, 5);
  }
  if (beard) {
    ctx.fillStyle = "#4d3522";
    ctx.fillRect(23, 47, 18, 9);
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
    height: 1.70,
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
    height: 1.80,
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
    height: 1.80,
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
    height: 1.90,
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

export function createCharacter(kind, options = {}) {
  if (kind === "eddie") return createEddie();
  const p = PROFILES[kind] || PROFILES.thug;
  const g = new THREE.Group();
  const s = (p.height || 1.8) / 1.8;
  const widthScale = p.slim ? 0.86 : 1.0;

  // Legs
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.13 * widthScale, 0.78 * s, 0);
  rightLeg.position.set(0.13 * widthScale, 0.78 * s, 0);

  const legGeo = new THREE.BoxGeometry(0.16 * widthScale, 0.72 * s, 0.18);
  const shoeGeo = new THREE.BoxGeometry(0.17 * widthScale, 0.1, 0.27);
  const pantsMat = mat(p.pants);
  const shoeMat = mat(0x1f1712, 0.5);

  for (const [leg, side] of [[leftLeg, -1], [rightLeg, 1]]) {
    const lMesh = new THREE.Mesh(legGeo, pantsMat);
    lMesh.position.y = -0.36 * s;
    lMesh.castShadow = true;
    leg.add(lMesh);

    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.73 * s, 0.045);
    shoe.castShadow = true;
    leg.add(shoe);

    if (p.seated) {
      leg.rotation.x = -Math.PI / 2.2;
      leg.position.y = 0.52 * s;
      leg.position.z = 0.12;
      lMesh.position.y = -0.26 * s;
      shoe.position.set(0, -0.54 * s, 0.06);
    }
    void side;
    g.add(leg);
  }

  // Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = p.seated ? 0.55 * s : 0.78 * s;

  const torsoMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46 * widthScale, 0.62 * s, 0.26),
    mat(p.suit)
  );
  torsoMesh.position.y = 0.31 * s;
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Shirt V-front
  const shirtMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.16 * widthScale, 0.38 * s, 0.02),
    mat(p.shirt)
  );
  shirtMesh.position.set(0, 0.4 * s, 0.132);
  torsoGroup.add(shirtMesh);

  if (p.tie) {
    const tieMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.34 * s, 0.028),
      mat(p.tie, 0.5)
    );
    tieMesh.position.set(0, 0.38 * s, 0.14);
    torsoGroup.add(tieMesh);
  }

  if (p.apron) {
    const apronMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 * widthScale, 0.68 * s, 0.03),
      mat(p.apron)
    );
    apronMesh.position.set(0, 0.12 * s, 0.145);
    torsoGroup.add(apronMesh);
  }

  // Arms
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.3 * widthScale, 0.58 * s, 0);
  rightArm.position.set(0.3 * widthScale, 0.58 * s, 0);

  const armGeo = new THREE.BoxGeometry(0.13, 0.54 * s, 0.14);
  const handGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const skinMat = mat(p.skin, 0.85);

  for (const arm of [leftArm, rightArm]) {
    const am = new THREE.Mesh(armGeo, mat(p.suit));
    am.position.y = -0.25 * s;
    am.castShadow = true;
    arm.add(am);
    const hm = new THREE.Mesh(handGeo, skinMat);
    hm.position.y = -0.54 * s;
    arm.add(hm);
    torsoGroup.add(arm);
  }

  // Props in hands
  if (p.cane) {
    const cane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.88, 6),
      mat(0x4b2e19, 0.4)
    );
    cane.position.set(0, -0.52 * s, 0.18);
    cane.rotation.x = 0.2;
    rightArm.add(cane);
  }
  if (p.bag) {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.3, 0.14),
      mat(0xc7ae7c)
    );
    bag.position.set(0.06, -0.64 * s, 0.04);
    rightArm.add(bag);
  }
  if (p.crowbar) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.64, 0.04),
      mat(0x7a1c1c, 0.35, 0.6)
    );
    bar.position.set(0, -0.56 * s, 0.24);
    bar.rotation.x = Math.PI / 2.6;
    rightArm.add(bar);
  }
  if (p.wineGlass) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6),
      mat(0xdce6ed, 0.2, 0.2)
    );
    stem.position.set(0, -0.52 * s, 0.16);
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.03, 0.1, 8),
      mat(0x6e101c, 0.25)
    );
    bowl.position.set(0, -0.42 * s, 0.16);
    rightArm.add(stem, bowl);
    rightArm.rotation.x = -0.6;
  }

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68 * s, 0);

  const faceTex = makeFaceTexture(
    p.skin,
    "#1a1410",
    !!(p.beard || options.disguise),
    !!(p.moustache || options.disguise),
    !!p.glasses
  );
  const headMats = [
    skinMat,
    skinMat,
    skinMat,
    skinMat,
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.85, flatShading: true }),
    skinMat,
  ];
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.31, 0.27), headMats);
  headMesh.position.y = 0.16;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Hair / Hat Geometry
  const hairMat = mat(p.hair || 0x3b2818);
  const style = p.hairStyle;
  if (style === "frasier_bald") {
    // Classic Frasier fringe around sides & back, bald dome on top
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.26), hairMat);
    sideL.position.set(-0.145, 0.17, -0.01);
    const sideR = sideL.clone();
    sideR.position.x = 0.145;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.07), hairMat);
    back.position.set(0, 0.16, -0.14);
    headGroup.add(sideL, sideR, back);
  } else if (style === "parted" || style === "short" || style === "slick") {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.305, 0.1, 0.295), hairMat);
    cap.position.set(0, 0.31, -0.01);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.07), hairMat);
    back.position.set(0, 0.18, -0.13);
    headGroup.add(cap, back);
  } else if (style === "bob") {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.31), hairMat);
    top.position.set(0, 0.31, -0.01);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.28), hairMat);
    sideL.position.set(-0.16, 0.15, -0.02);
    const sideR = sideL.clone();
    sideR.position.x = 0.16;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.3, 0.09), hairMat);
    back.position.set(0, 0.15, -0.14);
    headGroup.add(top, sideL, sideR, back);
  } else if (style === "long") {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.31), hairMat);
    top.position.set(0, 0.31, -0.01);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.25), hairMat);
    sideL.position.set(-0.16, 0.07, -0.03);
    const sideR = sideL.clone();
    sideR.position.x = 0.16;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.09), hairMat);
    back.position.set(0, 0.06, -0.14);
    headGroup.add(top, sideL, sideR, back);
  } else if (style === "cap") {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.12, 8), mat(0x1b273c));
    crown.position.set(0, 0.34, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), mat(0x111111));
    brim.position.set(0, 0.29, 0.14);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 8), mat(0xd4ad52, 0.35, 0.6));
    band.position.set(0, 0.3, 0);
    headGroup.add(crown, brim, band);
  } else if (style === "beanie") {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 8), mat(0x6e2d24));
    cap.position.set(0, 0.34, 0);
    headGroup.add(cap);
  } else if (style === "cork_hat" || style === "cork_crown" || style === "cork_admiral") {
    // Signature Cork Crew giant wine-cork headgear!
    const corkMat = mat(0xb88b58, 0.92);
    const h = style === "cork_admiral" ? 0.36 : style === "cork_crown" ? 0.28 : 0.24;
    const r = style === "cork_admiral" ? 0.18 : 0.14;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 0.94, h, 8), corkMat);
    cork.position.set(0, 0.31 + h / 2, 0);
    cork.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.99, r * 0.99, 0.04, 8), mat(0x6e1824));
    band.position.set(0, 0.34, 0);
    headGroup.add(cork, band);
  }

  // Optional Disguise Overlay (for Frasier in Le Cigare Volant!)
  const disguiseGroup = new THREE.Group();
  const fakeBeard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), mat(0xe8dcc4));
  fakeBeard.position.set(0, 0.04, 0.145);
  const corkPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.14, 8), mat(0xb88b58));
  corkPin.position.set(0, 0.36, 0);
  const apronMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.04), mat(0x283f32));
  apronMesh.position.set(0, -0.54, 0.155);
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
  const darkMat = mat(0x1b1410, 0.5);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.44), whiteMat);
  body.position.set(0, 0.28, 0);
  body.castShadow = true;
  g.add(body);

  // Classic Jack Russell brown saddle patch
  const spot = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.18), spotMat);
  spot.position.set(0, 0.33, -0.02);
  g.add(spot);

  const head = new THREE.Group();
  head.position.set(0, 0.39, 0.24);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.22), whiteMat);
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.08), spotMat);
  earL.position.set(-0.11, 0.05, 0.02);
  earL.rotation.z = 0.35;
  const earR = earL.clone();
  earR.position.x = 0.11;
  earR.rotation.z = -0.35;
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.11), whiteMat);
  snout.position.set(0, -0.03, 0.13);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.04), darkMat);
  nose.position.set(0, -0.01, 0.19);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), darkMat);
  eyeL.position.set(-0.055, 0.025, 0.112);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.055;
  head.add(skull, earL, earR, snout, nose, eyeL, eyeR);
  g.add(head);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), whiteMat);
  tail.position.set(0, 0.38, -0.24);
  tail.rotation.x = -0.45;
  g.add(tail);

  const legs = [];
  for (const [lx, lz] of [[-0.08, 0.14], [0.08, 0.14], [-0.08, -0.14], [0.08, -0.14]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.2, 0.065), whiteMat);
    leg.position.set(lx, 0.1, lz);
    leg.castShadow = true;
    g.add(leg);
    legs.push(leg);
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
    // Subtle breathing / idle sway
    rig.headGroup.rotation.y = Math.sin(t * 0.85) * 0.12;
  }

  if (rig.talking) {
    // Expressive Frasier / Niles hand gestures!
    rig.leftArm.rotation.x = -0.55 + Math.sin(time * 7.5) * 0.28;
    rig.rightArm.rotation.x = -0.65 + Math.cos(time * 6.5) * 0.26;
    rig.headGroup.rotation.x = Math.sin(time * 8.5) * 0.08;
  } else {
    rig.headGroup.rotation.x *= 0.85;
  }
  void dt;
}
