// Skippable 1999 Gabriel Knight 3-Style Real-Time 3D Machinima + Graphic Novel Opening Cinematic
// ("The Abduction of the Fancy One")
// Drives Engine3D across 6 collision-audited 3D WebGL shots with animated low-poly characters,
// sweeping 3D camera cuts, dynamic lightning, 3D rain, graphic novel narration caption cells,
// comic speech balloons with speaker badges & tails, SFX bursts, and synced .STK audio.
import * as THREE from "../vendor/three.module.min.js";
import { createCharacter } from "./characters.js";
import { buildScene } from "./scenes.js";

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function dimSceneLights(group, factor = 0.45) {
  group.traverse((obj) => {
    if (obj.isLight) obj.intensity *= factor;
  });
}

function makeUmbrellaProp() {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.92, 6),
    new THREE.MeshStandardMaterial({ color: 0xd4ae5a, metalness: 0.55, roughness: 0.35 })
  );
  handle.position.y = 0.46;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.56, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: 0x6c1824, roughness: 0.72, flatShading: true })
  );
  canopy.position.y = 0.92;
  g.add(handle, canopy);
  return g;
}

function makeWineGlassProp() {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.032, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0x70101e, roughness: 0.2 })
  );
  bowl.position.y = 0.16;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.042, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0xdce4ea, roughness: 0.2 })
  );
  stem.position.y = 0.06;
  g.add(bowl, stem);
  return g;
}

function makeSpareKeyProp() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({
    color: 0xf2cd63,
    metalness: 0.85,
    roughness: 0.22,
    emissive: 0x4a3408,
    emissiveIntensity: 0.45,
  });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 6, 12), gold);
  bow.rotation.x = Math.PI / 2;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.036), gold);
  blade.position.x = 0.14;
  const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.055), gold);
  tooth.position.set(0.2, 0, 0.03);
  g.add(bow, blade, tooth);
  return g;
}

// Pure, collision-audited actor choreography for all 6 shots.
// Used directly by both the live 3D rigs AND tests/prologue.test.mjs to prove
// zero actor ever intersects any static table/stall/desk/piano collider!
export function evaluateShotPoses(shotId, p) {
  const t = clamp01(p);
  if (shotId === "seattle_storm") {
    const e = smoothstep(t);
    return {
      thugA: { x: lerp(-3.2, 1.8, e), z: lerp(-1.2, 0.8, e), rotY: Math.atan2(5.0, 2.0), walking: true, talking: false },
      thugB: { x: lerp(-3.6, 1.0, e), z: lerp(0.2, 1.9, e), rotY: Math.atan2(4.6, 1.7), walking: true, talking: false },
    };
  }
  if (shotId === "abduction") {
    // Open cobblestone waterfront avenue (z in [0.35..2.35]), well clear of the Brie & Fish stalls (z <= -1.55)!
    if (t < 0.4) {
      const k = smoothstep(t / 0.4);
      return {
        niles: { x: lerp(-2.8, 0.0, k), z: 1.35, rotY: Math.PI / 2, walking: true, talking: false },
        thugL: { x: lerp(-4.4, -1.15, k), z: lerp(0.55, 1.25, k), rotY: Math.atan2(3.25, 0.7), walking: true, talking: false },
        thugR: { x: lerp(3.4, 1.15, k), z: lerp(2.35, 1.95, k), rotY: Math.atan2(-2.25, -0.4), walking: true, talking: false },
        boss: { x: lerp(3.6, 1.25, k), z: lerp(0.35, 0.75, k), rotY: Math.atan2(-2.35, 0.4), walking: true, talking: false },
      };
    }
    if (t < 0.66) {
      const k = smoothstep((t - 0.4) / 0.26);
      return {
        niles: { x: 0.0, z: 1.35, rotY: lerp(Math.PI / 2, 1.15, k), walking: false, talking: true },
        thugL: { x: -1.15, z: 1.25, rotY: 1.45, walking: false, talking: false },
        thugR: { x: 1.15, z: 1.95, rotY: -2.05, walking: false, talking: false },
        boss: { x: 1.25, z: 0.75, rotY: -1.15, walking: false, talking: true },
      };
    }
    const k = smoothstep((t - 0.66) / 0.34);
    const shiftX = lerp(0, 4.1, k);
    return {
      niles: { x: 0.0 + shiftX, z: 1.35, rotY: Math.PI / 2, walking: true, talking: true },
      thugL: { x: -1.15 + shiftX, z: 1.25, rotY: Math.PI / 2, walking: true, talking: false },
      thugR: { x: 1.0 + shiftX, z: 2.05, rotY: Math.PI / 2, walking: true, talking: false },
      boss: { x: 1.25 + shiftX, z: 0.65, rotY: Math.PI / 2, walking: true, talking: false },
    };
  }
  if (shotId === "piano_cork") {
    // Steers cleanly between the Steinway (z <= -1.175), sofa (z >= 1.81), and Martin's chair (x >= 2.16, z <= -0.31)!
    let burglar;
    if (t < 0.34) {
      const k = smoothstep(t / 0.34);
      burglar = {
        x: lerp(1.45, -0.65, k),
        z: lerp(0.45, -0.68, k),
        rotY: Math.atan2(-2.1, -1.13),
        walking: true,
        talking: false,
      };
    } else if (t < 0.66) {
      burglar = { x: -0.65, z: -0.68, rotY: Math.PI - 0.25, walking: false, talking: true };
    } else {
      const k = smoothstep((t - 0.66) / 0.34);
      burglar = {
        x: lerp(-0.65, 3.85, k),
        z: lerp(-0.68, 0.55, k),
        rotY: Math.atan2(4.5, 1.23),
        walking: true,
        talking: false,
      };
    }
    const eddie = {
      x: 0.95,
      z: 1.35,
      rotY: Math.atan2(burglar.x - 0.95, burglar.z - 1.35),
      walking: false,
      talking: false,
    };
    return { burglar, eddie };
  }
  if (shotId === "deadbolt") {
    // Routes cleanly SOUTH around the lobby concierge desk (x in [2.225..4.575], z in [-3.125..-1.575])!
    let burglar;
    if (t < 0.3) {
      const k = smoothstep(t / 0.3);
      burglar = {
        x: lerp(-0.65, 0.3, k),
        z: lerp(-2.1, -3.4, k),
        rotY: Math.atan2(0.95, -1.3),
        walking: true,
        talking: false,
      };
    } else if (t < 0.48) {
      burglar = { x: 0.3, z: -3.4, rotY: Math.PI, walking: false, talking: true };
    } else if (t < 0.72) {
      const k = smoothstep((t - 0.48) / 0.24);
      burglar = {
        x: lerp(0.3, 1.1, k),
        z: lerp(-3.4, -0.55, k),
        rotY: Math.atan2(0.8, 2.85),
        walking: true,
        talking: false,
      };
    } else {
      const k = smoothstep((t - 0.72) / 0.28);
      burglar = {
        x: lerp(1.1, 4.65, k),
        z: lerp(-0.55, 0.65, k),
        rotY: Math.atan2(3.55, 1.2),
        walking: true,
        talking: false,
      };
    }
    const eddie = { x: -0.45, z: 1.45, rotY: 0.2, walking: false, talking: false };
    return { burglar, eddie };
  }
  if (shotId === "pier54_twist_tease") {
    const niles = { x: 0.15, z: 1.25, rotY: Math.PI, walking: false, talking: t >= 0.4 };
    if (t < 0.4) {
      return {
        niles,
        guard: { x: -0.25, z: -1.55, rotY: 0.2, walking: false, talking: true },
      };
    }
    const k = (t - 0.4) / 0.6;
    const paceX = -0.25 + Math.sin(k * Math.PI * 3.2) * 1.45;
    return {
      niles,
      guard: {
        x: paceX,
        z: -1.85,
        rotY: Math.cos(k * Math.PI * 3.2) > 0 ? Math.PI / 2 : -Math.PI / 2,
        walking: true,
        talking: false,
      },
    };
  }
  if (shotId === "title_slam") {
    return {
      frasier: {
        x: -0.95,
        z: -0.62,
        rotY: lerp(Math.PI, 0.45, smoothstep(clamp01((t - 0.15) / 0.6))),
        walking: false,
        talking: t > 0.55 && t < 0.85,
      },
    };
  }
  return {};
}

function applyPose(actor, pose) {
  if (!actor || !pose) return;
  actor.position.set(pose.x, 0, pose.z);
  actor.rotation.y = pose.rotY;
  if (actor.userData?.rig) {
    actor.userData.rig.walking = !!pose.walking;
    actor.userData.rig.talking = !!pose.talking;
  }
}

export const PROLOGUE_SCENES = [
  {
    id: "seattle_storm",
    sceneId: "needle",
    kicker: "PANEL I · MONDAY NIGHT · 11:42 PM",
    title: "Rain Over Elliott Bay",
    caption:
      "Seattle. Rain sheets down across Elliott Bay as an unlikely conspiracy descends on the city's finest palates.",
    sfx: "chime",
    midSfxAt: 0.19,
    midSfx: "thunder",
    durationMs: 6400,
    panels: [
      {
        id: "cap1",
        type: "caption",
        pos: "top-left",
        showAt: 0.0,
        header: "SEATTLE · MONDAY, 11:42 PM",
        text: "Rain hammers Elliott Bay as shadowy figures in unmistakably absurd wine-cork hats mobilize above the skyline…",
      },
      {
        id: "sfx1",
        type: "sfx",
        pos: "top-right",
        showAt: 0.19,
        text: "KRACK-OOM!",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("needle", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.58);

      const lightning = new THREE.DirectionalLight(0xcbe4ff, 0);
      lightning.position.set(-8, 12, -6);
      built.group.add(lightning);

      const thugA = createCharacter("thug");
      const thugB = createCharacter("thug");
      built.group.add(thugA, thugB);

      return {
        group: built.group,
        bgColor: 0x0b1420,
        fogColor: 0x101c2b,
        fogDensity: 0.018,
        rain: "heavy",
        windStrength: 1.8,
        actors: [thugA, thugB],
        update(p, engine) {
          const poses = evaluateShotPoses("seattle_storm", p);
          applyPose(thugA, poses.thugA);
          applyPose(thugB, poses.thugB);

          const e = smoothstep(p);
          const pos = lerpVec3([-4.2, 3.8, 4.9], [0.8, 2.25, 3.4], e);
          const look = lerpVec3([-1.2, 1.35, -1.2], [1.2, 1.35, 0.8], e);
          engine.setCameraLookAt(pos, look, lerp(54, 44, e));

          const flash1 = p > 0.18 && p < 0.25 ? Math.sin(((p - 0.18) / 0.07) * Math.PI) * 3.8 : 0;
          const flash2 = p > 0.66 && p < 0.75 ? Math.sin(((p - 0.66) / 0.09) * Math.PI) * 3.2 : 0;
          lightning.intensity = flash1 + flash2;
        },
      };
    },
  },
  {
    id: "abduction",
    sceneId: "pike",
    kicker: "PANEL II · 11:47 PM · WATERFRONT OUTSIDE LE CIGARE VOLANT",
    title: "The Abduction of 'The Fancy One'",
    caption:
      'NILES: "Excuse me—are those novelty cork hats? I really must insist you step away from my Burberry—"',
    sfx: null,
    midSfxAt: 0.44,
    midSfx: "cork",
    durationMs: 8400,
    panels: [
      {
        id: "cap2",
        type: "caption",
        pos: "top-left",
        showAt: 0.0,
        header: "FIVE MINUTES LATER · WATERFRONT ALLEY",
        text: "Dr. Niles Crane strolls down the rainy cobblestones—just seconds before the Cork Crew closes in.",
      },
      {
        id: "bal_niles",
        type: "balloon",
        pos: "bottom-left",
        tail: "down-left",
        showAt: 0.14,
        speaker: "NILES CRANE",
        badge: "NC",
        badgeColor: "#4d5e73",
        text: "Excuse me—are those novelty cork hats? I really must insist you step away from my Burberry—",
      },
      {
        id: "bal_boss",
        type: "balloon",
        pos: "bottom-right",
        tail: "down-right",
        showAt: 0.44,
        speaker: "HEAD SOMMELIER",
        badge: "HS",
        badgeColor: "#611724",
        text: "Eight cases of Grand Cru, Dr. Crane—or “The Fancy One” stays on ice!",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("pike", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.36);

      const lamp = new THREE.PointLight(0xffcf82, 3.4, 15, 1.3);
      lamp.position.set(0.4, 3.8, 1.3);
      built.group.add(lamp);

      const niles = createCharacter("niles");
      const thugL = createCharacter("thug");
      const thugR = createCharacter("thug");
      const boss = createCharacter("head_sommelier");
      const umbrella = makeUmbrellaProp();
      built.group.add(niles, thugL, thugR, boss, umbrella);

      return {
        group: built.group,
        bgColor: 0x0d1420,
        fogColor: 0x0f1826,
        fogDensity: 0.025,
        rain: "heavy",
        windStrength: 1.0,
        actors: [niles, thugL, thugR, boss],
        update(p, engine) {
          const poses = evaluateShotPoses("abduction", p);
          applyPose(niles, poses.niles);
          applyPose(thugL, poses.thugL);
          applyPose(thugR, poses.thugR);
          applyPose(boss, poses.boss);

          if (p < 0.4) {
            const k = smoothstep(p / 0.4);
            umbrella.position.set(niles.position.x + 0.34, 1.04, niles.position.z + 0.24);
            umbrella.rotation.set(0.06, 0, -0.18);
            const camPos = lerpVec3([-1.8, 1.75, 4.3], [0.6, 1.85, 4.15], k);
            engine.setCameraLookAt(camPos, [niles.position.x + 0.2, 1.15, 1.2], lerp(48, 44, k));
          } else if (p < 0.66) {
            const k = smoothstep((p - 0.4) / 0.26);
            umbrella.position.set(lerp(0.34, 0.2, k), lerp(1.04, 0.16, k), lerp(1.59, 2.35, k));
            umbrella.rotation.set(lerp(0.06, 1.48, k), k * 1.1, lerp(-0.18, 0.85, k));
            const camPos = lerpVec3([0.6, 1.85, 4.15], [-0.4, 1.9, 4.05], k);
            engine.setCameraLookAt(camPos, [0.25, 1.2, 1.25], 44);
          } else {
            const k = smoothstep((p - 0.66) / 0.34);
            umbrella.position.set(0.2, 0.16, 2.35);
            umbrella.rotation.set(1.48, 1.1 + k * 0.25, 0.85);
            const camPos = lerpVec3([-0.4, 1.9, 4.05], [-1.3, 1.45, 3.85], k);
            const look = lerpVec3([0.25, 1.2, 1.25], [2.4, 1.15, 1.35], k);
            engine.setCameraLookAt(camPos, look, lerp(44, 46, k));
          }
        },
      };
    },
  },
  {
    id: "piano_cork",
    sceneId: "apartment",
    kicker: "PANEL III · TUESDAY, 3:14 AM · UNIT 1901",
    title: "The Ransom in the Strings",
    caption:
      "While Frasier sleeps, a gloved intruder jams a cheap cork into his Steinway—leaving a ransom note with a split infinitive.",
    sfx: null,
    midSfxAt: 0.45,
    midSfx: "cork",
    durationMs: 7400,
    panels: [
      {
        id: "cap3a",
        type: "caption",
        pos: "top-left",
        showAt: 0.0,
        header: "TUESDAY · 3:14 AM · ELLIOTT BAY TOWERS",
        text: "While Frasier sleeps upstairs, a gloved intruder slips past the African art straight to his prized Steinway Grand…",
      },
      {
        id: "sfx3",
        type: "sfx",
        pos: "top-right",
        showAt: 0.45,
        text: "TWANG! POP!",
      },
      {
        id: "cap3b",
        type: "caption",
        pos: "bottom-right",
        showAt: 0.46,
        header: "THE CALLING CARD",
        text: "A cheap wine cork jammed right into middle C—beside a ransom note containing an unforgivable split infinitive.",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("apartment", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.26);

      const moonShaft = new THREE.PointLight(0x8bb6ea, 2.6, 13, 1.3);
      moonShaft.position.set(-1.1, 3.0, -2.0);
      built.group.add(moonShaft);

      const warmRim = new THREE.PointLight(0xd9a05b, 1.2, 10, 1.4);
      warmRim.position.set(1.8, 2.2, 1.4);
      built.group.add(warmRim);

      const heroCork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.072, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4a468, emissive: 0x3b220b, emissiveIntensity: 0.5, roughness: 0.65 })
      );
      heroCork.position.set(-0.95, 1.22, -2.02);
      heroCork.rotation.z = 0.42;
      heroCork.visible = false;
      built.group.add(heroCork);

      const burglar = createCharacter("thug");
      const eddie = createCharacter("eddie");
      built.group.add(burglar, eddie);

      return {
        group: built.group,
        bgColor: 0x0b1019,
        fogColor: 0x0d1420,
        fogDensity: 0.02,
        rain: null,
        actors: [burglar, eddie],
        update(p, engine) {
          const poses = evaluateShotPoses("piano_cork", p);
          applyPose(burglar, poses.burglar);
          applyPose(eddie, poses.eddie);
          heroCork.visible = p >= 0.45;

          const e = smoothstep(p);
          const camPos = lerpVec3([2.55, 2.35, 3.25], [0.75, 1.88, 0.45], e);
          const look = lerpVec3([-0.25, 1.15, -1.15], [-0.95, 1.18, -1.9], e);
          engine.setCameraLookAt(camPos, look, lerp(50, 40, e));
        },
      };
    },
  },
  {
    id: "deadbolt",
    sceneId: "lobby",
    kicker: "PANEL IV · 3:19 AM · ELLIOTT BAY LOBBY",
    title: "The Deadbolt & The Witness",
    caption:
      "The brass deadbolt slides shut from outside. The lone witness sits squarely on Martin's spare key and offers zero commentary.",
    sfx: "door",
    midSfxAt: 0.56,
    midSfx: "bark",
    durationMs: 6800,
    panels: [
      {
        id: "cap4",
        type: "caption",
        pos: "top-left",
        showAt: 0.0,
        header: "3:19 AM · THE GETAWAY",
        text: "After deadbolting Unit 1901 from the hall and slapping a forged “OUT OF ORDER” sign on the elevator, the burglar bolts for the dock…",
      },
      {
        id: "sfx4",
        type: "sfx",
        pos: "top-right",
        showAt: 0.04,
        text: "CLACK!",
      },
      {
        id: "bal_eddie",
        type: "balloon",
        pos: "bottom-right",
        tail: "down-left",
        showAt: 0.54,
        speaker: "EDDIE (LONE WITNESS)",
        badge: "ED",
        badgeColor: "#7d5432",
        text: "*Arf.* (Sits squarely on Martin's spare brass key and offers zero commentary.)",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("lobby", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.38);

      const sconce = new THREE.PointLight(0xffcb80, 3.0, 12, 1.3);
      sconce.position.set(-0.35, 2.1, 1.75);
      built.group.add(sconce);

      const burglar = createCharacter("thug");
      const eddie = createCharacter("eddie");
      const spareKey = makeSpareKeyProp();
      spareKey.position.set(0.0, 0.035, 1.65);
      built.group.add(burglar, eddie, spareKey);

      return {
        group: built.group,
        bgColor: 0x101716,
        fogColor: 0x121b19,
        fogDensity: 0.018,
        rain: null,
        actors: [burglar, eddie],
        update(p, engine) {
          const poses = evaluateShotPoses("deadbolt", p);
          applyPose(burglar, poses.burglar);
          applyPose(eddie, poses.eddie);
          spareKey.rotation.y = 0.6 + p * 1.6;

          const e = smoothstep(p);
          const camPos = lerpVec3([-1.4, 2.05, 3.6], [0.75, 0.92, 2.85], e);
          const look = lerpVec3([0.1, 1.05, -1.2], [-0.28, 0.32, 1.5], e);
          engine.setCameraLookAt(camPos, look, lerp(48, 38, e));
        },
      };
    },
  },
  {
    id: "pier54_twist_tease",
    sceneId: "niles_cell",
    kicker: "PANEL V · MEANWHILE · UNDISCLOSED WATERFRONT CELLAR",
    title: "The First Pour",
    caption:
      'NILES: "Warm?! At seventy-four degrees?! Sit down, my dear man—you\'ve bruised the bouquet."',
    sfx: "bottle",
    midSfxAt: 0.44,
    midSfx: "chime",
    durationMs: 8400,
    panels: [
      {
        id: "cap5",
        type: "caption",
        pos: "top-left",
        showAt: 0.0,
        header: "MEANWHILE · AN UNDISCLOSED CELLAR",
        text: "Behind iron bars, a nervous kidnapper makes a fatal mistake—serving Niles a glass of room-temperature Merlot.",
      },
      {
        id: "bal_guard",
        type: "balloon",
        pos: "bottom-left",
        tail: "down-left",
        showAt: 0.08,
        speaker: "CORK CREW GUARD",
        badge: "CC",
        badgeColor: "#4a322d",
        text: "Here—warm hospitality Merlot. Drink up, fancy-pants.",
      },
      {
        id: "bal_niles2",
        type: "balloon",
        pos: "bottom-right",
        tail: "down-right",
        showAt: 0.42,
        speaker: "NILES CRANE",
        badge: "NC",
        badgeColor: "#4d5e73",
        text: "Warm?! At seventy-four degrees?! Sit down, my dear man—you've bruised the bouquet!",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 3, hasEddie: false };
      const built = buildScene("niles_cell", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;

      const niles = createCharacter("niles");
      const guard = createCharacter("thug");
      const wineGlass = makeWineGlassProp();
      wineGlass.position.set(0.38, 1.08, 1.0);
      built.group.add(niles, guard, wineGlass);

      return {
        group: built.group,
        bgColor: 0x140d0b,
        fogColor: 0x160e0c,
        fogDensity: 0.025,
        rain: null,
        actors: [niles, guard],
        update(p, engine) {
          const poses = evaluateShotPoses("pier54_twist_tease", p);
          applyPose(niles, poses.niles);
          applyPose(guard, poses.guard);

          if (p < 0.4) {
            wineGlass.position.set(0.38, 1.06 + Math.sin(p * 18) * 0.015, 1.0);
          } else {
            const k = (p - 0.4) / 0.6;
            wineGlass.position.set(
              0.4 + Math.cos(k * 20) * 0.04,
              1.18 + Math.sin(k * 12) * 0.03,
              0.92 + Math.sin(k * 20) * 0.04
            );
          }

          const e = smoothstep(p);
          const camPos =
            p < 0.5
              ? lerpVec3([0.15, 1.82, -2.85], [0.12, 1.56, 0.35], smoothstep(p / 0.5))
              : lerpVec3([0.12, 1.56, 0.35], [1.55, 1.58, 2.55], smoothstep((p - 0.5) / 0.5));
          const look = lerpVec3([0.2, 1.35, 0.3], [0.22, 1.35, 1.1], e);
          engine.setCameraLookAt(camPos, look, lerp(48, 40, e));
        },
      };
    },
  },
  {
    id: "title_slam",
    sceneId: "apartment",
    kicker: "DAY 1 · TUESDAY · 10:00 AM",
    title: "Niles is Missing",
    subtitleOverlay: "Frasier: Niles in Peril",
    caption:
      "Three rainy days. Eight Seattle landmarks. Eight cases of ransom wine. And one deeply imperiled gang of kidnappers.",
    sfx: "timeblock",
    durationMs: 6000,
    panels: [
      {
        id: "cap6",
        type: "caption",
        pos: "bottom-center",
        showAt: 0.12,
        header: "CASE FILE BEGINS",
        text: "Three rainy days. Eight Seattle landmarks. Eight cases of ransom wine. And one deeply imperiled gang of kidnappers.",
      },
    ],
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("apartment", dummy);

      const frasier = createCharacter("frasier");
      built.group.add(frasier);
      const actors = [frasier, ...built.npcs.values()];

      return {
        group: built.group,
        bgColor: built.bgColor,
        fogColor: built.fogColor,
        fogDensity: built.fogDensity,
        rain: null,
        actors,
        update(p, engine) {
          const poses = evaluateShotPoses("title_slam", p);
          applyPose(frasier, poses.frasier);

          const e = smoothstep(p);
          const camPos = lerpVec3([-0.55, 1.88, 1.05], [0.4, 2.8, 3.8], e);
          const look = lerpVec3([-0.95, 1.42, -1.8], [0.2, 1.35, -1.2], e);
          engine.setCameraLookAt(camPos, look, lerp(44, 48, e));
        },
      };
    },
  },
];

export class ProloguePlayer {
  constructor(rootEl, game) {
    this.root = rootEl;
    this.game = game;
    this.index = 0;
    this.timer = null;
    this.onFinish = null;
    this.active = false;
    this.paused = false;
    this.shotElapsedMs = 0;
    this.shotWallStart = 0;
    this.activeRig = null;
    this.midSfxFired = false;
    this.shownPanels = new Set();

    this._keyHandler = (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.skip();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        this.togglePause();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this.next();
      }
    };
  }

  play(onFinish) {
    this.onFinish = onFinish;
    this.index = 0;
    this.active = true;
    this.paused = false;
    this.game.audio?.unlock?.();
    this.game.audio?.playTrack?.("tension");
    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.add("cutscene-active");
    }
    this.root.classList.remove("hidden");
    this.root.classList.add("cinema-mode");
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this._keyHandler);
    }

    if (this.game.engine?.setCutsceneMode) {
      this.game.engine.setCutsceneMode(true, (dt) => this._tick3D(dt));
      this.game.engine.resize?.();
    }

    this._renderScene(0);
  }

  togglePause() {
    if (!this.active) return;
    this.paused = !this.paused;
    const sc = PROLOGUE_SCENES[this.index];
    const pauseBtn = this.root.querySelector?.("#btn-prologue-pause");
    if (pauseBtn) pauseBtn.textContent = this.paused ? "▶ Play" : "⏸ Pause";
    const bar = this.root.querySelector?.(".prologue-progress i");
    if (bar && bar.style) bar.style.animationPlayState = this.paused ? "paused" : "running";

    clearTimeout(this.timer);
    if (this.paused) {
      this.shotElapsedMs = Math.max(this.shotElapsedMs, Date.now() - this.shotWallStart);
    } else if (sc) {
      this.shotWallStart = Date.now() - this.shotElapsedMs;
      const rem = Math.max(400, sc.durationMs - this.shotElapsedMs);
      this.timer = setTimeout(() => {
        if (this.active && !this.paused) this.next();
      }, rem);
    }
  }

  _tick3D(dt) {
    if (!this.active || this.paused) return;
    const sc = PROLOGUE_SCENES[this.index];
    if (!sc) return;

    // Lock shot progress to real wall-clock time (with synthetic dt support for unit tests)
    // so 3D camera moves, word balloons, SFX bursts, and the progress bar stay 100% synced at any FPS.
    const wallMs = Math.max(0, Date.now() - this.shotWallStart);
    this.shotElapsedMs = Math.max(this.shotElapsedMs + dt * 1000, wallMs);
    const p = clamp01(this.shotElapsedMs / sc.durationMs);

    if (this.activeRig?.update && this.game.engine) {
      this.activeRig.update(p, this.game.engine);
    }

    if (!this.midSfxFired && sc.midSfx && sc.midSfxAt && p >= sc.midSfxAt) {
      this.midSfxFired = true;
      this.game.audio?.sfx?.(sc.midSfx);
    }

    // Pop in timed graphic-novel speech balloons, narration cells, and SFX bursts!
    for (const panel of sc.panels || []) {
      if (!this.shownPanels.has(panel.id) && p >= (panel.showAt ?? 0)) {
        this.shownPanels.add(panel.id);
        const el = this.root.querySelector?.(`[data-panel-id="${panel.id}"]`);
        el?.classList?.add?.("visible");
      }
    }
  }

  _renderPanelHtml(panel) {
    const startVis = (panel.showAt ?? 0) <= 0 ? "visible" : "";
    if (panel.type === "caption") {
      return `
        <aside class="gn-cell gn-caption gn-pos-${panel.pos} ${startVis}" data-panel-id="${panel.id}">
          ${panel.header ? `<div class="gn-cap-head">${panel.header}</div>` : ""}
          <p class="gn-cap-text">${panel.text}</p>
        </aside>
      `;
    }
    if (panel.type === "balloon") {
      return `
        <aside class="gn-cell gn-balloon gn-pos-${panel.pos} gn-tail-${panel.tail || "down-left"} ${startVis}" data-panel-id="${panel.id}">
          <div class="gn-speaker-row">
            <span class="gn-badge" style="background:${panel.badgeColor || "#5c2e24"}">${panel.badge || "?"}</span>
            <span class="gn-speaker-name">${panel.speaker}</span>
          </div>
          <p class="gn-balloon-text">“${panel.text}”</p>
        </aside>
      `;
    }
    if (panel.type === "sfx") {
      return `
        <div class="gn-cell gn-sfx gn-pos-${panel.pos} ${startVis}" data-panel-id="${panel.id}">
          ${panel.text}
        </div>
      `;
    }
    return "";
  }

  _renderScene(idx) {
    clearTimeout(this.timer);
    this.index = idx;
    this.shotElapsedMs = 0;
    this.shotWallStart = Date.now();
    this.midSfxFired = false;
    this.paused = false;
    this.shownPanels = new Set();

    const sc = PROLOGUE_SCENES[idx];
    if (!sc) {
      this.finish();
      return;
    }

    if (sc.sfx) this.game.audio?.sfx?.(sc.sfx);

    this.activeRig = null;
    if (this.game.engine?.loadCutsceneSet && typeof sc.buildRig === "function") {
      this.activeRig = sc.buildRig();
      this.game.engine.loadCutsceneSet(this.activeRig);
      this.activeRig.update(0, this.game.engine);
    }
    const rainLevel = this.activeRig?.rain === "heavy" ? 0.16 : 0.05;
    this.game.audio?.setRainLevel?.(rainLevel);

    for (const panel of sc.panels || []) {
      if ((panel.showAt ?? 0) <= 0) this.shownPanels.add(panel.id);
    }

    const isLast = idx === PROLOGUE_SCENES.length - 1;
    const muted = !!this.game.audio?.muted;
    const dots = PROLOGUE_SCENES.map(
      (s, i) => `<span class="pro-dot ${i <= idx ? "on" : ""}" title="${s.title}"></span>`
    ).join("");
    const panelsHtml = (sc.panels || []).map((p) => this._renderPanelHtml(p)).join("");

    this.root.innerHTML = `
      <div class="cinema-shell" data-scene="${sc.id}">
        <div class="cinema-bar cinema-bar-top">
          <div class="cinema-meta">
            <span class="prologue-kicker">${sc.kicker}</span>
            <span class="cinema-shot-title">${sc.title}</span>
          </div>
          <div class="prologue-dots">${dots}</div>
          <div class="cinema-controls">
            <button type="button" class="cinema-btn" id="btn-prologue-mute" title="Toggle Sound">${muted ? "🔇" : "🔊"}</button>
            <button type="button" class="cinema-btn" id="btn-prologue-pause" title="Pause / Resume (P)">⏸ Pause</button>
            <button type="button" class="cinema-btn" id="btn-prologue-next">${isLast ? "Begin Case ▸" : "Next Panel ▸"}</button>
            <button type="button" class="prologue-skip" id="btn-prologue-skip">Skip Prologue ⏭</button>
          </div>
        </div>

        <div class="cinema-viewport gn-panel-frame">
          <div class="cinema-cut-fade"></div>
          ${panelsHtml}
          ${
            sc.subtitleOverlay
              ? `<div class="cinema-title-overlay">
                   <p class="cinema-title-kicker">CRANE &amp; CRANE INTERACTIVE PRESENTS</p>
                   <h2>NILES IS MISSING</h2>
                   <p class="cinema-title-sub">${sc.subtitleOverlay}</p>
                 </div>`
              : ""
          }
        </div>

        <div class="cinema-bar cinema-bar-bottom cinema-bar-thin">
          <div class="prologue-progress">
            <i style="animation-duration:${sc.durationMs}ms"></i>
          </div>
        </div>
      </div>
    `;

    const muteBtn = this.root.querySelector("#btn-prologue-mute");
    muteBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const nowMuted = this.game.audio?.toggleMute?.();
      muteBtn.textContent = nowMuted ? "🔇" : "🔊";
      const hudMute = typeof document !== "undefined" ? document.getElementById("btn-mute") : null;
      if (hudMute) hudMute.textContent = nowMuted ? "🔇" : "🔊";
    });
    this.root.querySelector("#btn-prologue-pause")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.togglePause();
    });
    this.root.querySelector("#btn-prologue-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.skip();
    });
    this.root.querySelector("#btn-prologue-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.next();
    });

    this.timer = setTimeout(() => {
      if (this.active && !this.paused) this.next();
    }, sc.durationMs);
  }

  next() {
    if (!this.active) return;
    if (this.index + 1 < PROLOGUE_SCENES.length) {
      this._renderScene(this.index + 1);
    } else {
      this.finish();
    }
  }

  skip() {
    this.finish();
  }

  finish() {
    clearTimeout(this.timer);
    this.timer = null;
    this.active = false;
    this.paused = false;
    this.activeRig = null;
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this._keyHandler);
    }
    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.remove("cutscene-active");
    }
    this.root.classList.remove("cinema-mode");
    this.root.classList.add("hidden");
    this.root.innerHTML = "";

    if (this.game.engine?.setCutsceneMode) {
      this.game.engine.setCutsceneMode(false);
      this.game.engine.resize?.();
    }

    const cb = this.onFinish;
    this.onFinish = null;
    if (cb) cb();
  }
}
