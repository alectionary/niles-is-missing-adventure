// Skippable 1999 Gabriel Knight 3-Style Real-Time 3D Machinima Opening Cinematic
// ("The Abduction of the Fancy One")
// Drives Engine3D directly across 6 choreographed 3D WebGL shots with animated
// low-poly characters, sweeping 3D camera cuts, dynamic lightning, 3D rain,
// widescreen cinema letterbox bars, two-beat subtitles, and synced .STK audio/SFX.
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

export const PROLOGUE_SCENES = [
  {
    id: "seattle_storm",
    sceneId: "needle",
    kicker: "MONDAY NIGHT · 11:42 PM · ELLIOTT BAY",
    title: "Rain Over Elliott Bay",
    caption:
      "Seattle. Rain sheets down across Elliott Bay as an unlikely conspiracy descends on the city's finest palates.",
    sfx: "chime",
    midSfxAt: 0.19,
    midSfx: "thunder",
    durationMs: 5600,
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
      thugA.position.set(-3.4, 0, -2.0);
      thugB.position.set(-4.0, 0, -1.1);
      thugA.userData.rig.walking = true;
      thugB.userData.rig.walking = true;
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
          const e = smoothstep(p);
          const pos = lerpVec3([-4.4, 3.85, 4.9], [0.8, 2.25, 3.4], e);
          const look = lerpVec3([-1.2, 1.35, -2.2], [1.2, 1.35, 0.4], e);
          engine.setCameraLookAt(pos, look, lerp(54, 44, e));

          // Thugs hurry across the windswept deck toward the elevator
          thugA.position.set(lerp(-3.4, 1.9, e), 0, lerp(-2.0, 1.0, e));
          thugB.position.set(lerp(-4.0, 1.1, e), 0, lerp(-1.1, 1.8, e));
          thugA.rotation.y = Math.atan2(5.3, 3.0);
          thugB.rotation.y = Math.atan2(5.1, 2.9);

          // Dramatic double lightning flash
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
    kicker: "MONDAY NIGHT · 11:47 PM · ALLEY OUTSIDE LE CIGARE VOLANT",
    title: "The Abduction of 'The Fancy One'",
    caption:
      'NILES: "Excuse me—are those novelty cork hats? I really must insist you step away from my Burberry—"',
    captionLateAt: 0.48,
    captionLate:
      'HEAD SOMMELIER: "Eight cases of Grand Cru, Dr. Crane—or \'The Fancy One\' stays on ice!"',
    sfx: null,
    midSfxAt: 0.48,
    midSfx: "cork",
    durationMs: 7400,
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("pike", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.36);

      // Moody midnight streetlamp pool over the wet cobblestones
      const lamp = new THREE.PointLight(0xffcf82, 3.2, 14, 1.3);
      lamp.position.set(0.2, 3.8, 0.8);
      built.group.add(lamp);

      const niles = createCharacter("niles");
      const thugL = createCharacter("thug");
      const thugR = createCharacter("thug");
      const boss = createCharacter("head_sommelier");
      const umbrella = makeUmbrellaProp();

      niles.position.set(-2.6, 0, 1.2);
      thugL.position.set(-4.2, 0, -1.6);
      thugR.position.set(4.1, 0, -1.2);
      boss.position.set(0.2, 0, -2.5);
      umbrella.position.set(-2.25, 0.95, 1.2);

      built.group.add(niles, thugL, thugR, boss, umbrella);

      return {
        group: built.group,
        bgColor: 0x0d1420,
        fogColor: 0x0f1826,
        fogDensity: 0.026,
        rain: "heavy",
        windStrength: 1.0,
        actors: [niles, thugL, thugR, boss],
        update(p, engine) {
          if (p < 0.42) {
            const k = smoothstep(p / 0.42);
            niles.position.set(lerp(-2.6, 0.15, k), 0, lerp(1.2, 0.95, k));
            niles.rotation.y = Math.PI / 2 - 0.1;
            niles.userData.rig.walking = true;
            niles.userData.rig.talking = false;

            umbrella.position.set(niles.position.x + 0.34, 1.04, niles.position.z + 0.22);
            umbrella.rotation.set(0.06, 0, -0.18);

            thugL.position.set(lerp(-4.0, -1.35, k), 0, lerp(-1.5, 0.75, k));
            thugL.rotation.y = Math.atan2(1.4, 0.2);
            thugL.userData.rig.walking = true;

            thugR.position.set(lerp(4.0, 1.45, k), 0, lerp(-1.2, 0.75, k));
            thugR.rotation.y = Math.atan2(-1.4, 0.2);
            thugR.userData.rig.walking = true;

            boss.position.set(0.15, 0, lerp(-2.6, -0.55, k));
            boss.rotation.y = 0;
            boss.userData.rig.walking = true;
            boss.userData.rig.talking = false;

            const camPos = lerpVec3([-1.3, 1.6, 4.3], [1.85, 1.72, 3.6], k);
            const look = [niles.position.x, 1.18, niles.position.z - 0.2];
            engine.setCameraLookAt(camPos, look, lerp(48, 44, k));
          } else if (p < 0.65) {
            const k = smoothstep((p - 0.42) / 0.23);
            niles.position.set(0.15, 0, 0.95);
            niles.rotation.y = lerp(Math.PI / 2, Math.PI, k);
            niles.userData.rig.walking = false;
            niles.userData.rig.talking = true;

            // Umbrella drops & clatters onto the wet cobblestones!
            umbrella.position.set(lerp(0.49, 0.78, k), lerp(1.04, 0.16, k), lerp(1.17, 1.8, k));
            umbrella.rotation.set(lerp(0.06, 1.48, k), k * 1.1, lerp(-0.18, 0.85, k));

            thugL.position.set(-1.35, 0, 0.75);
            thugL.rotation.y = 1.3;
            thugL.userData.rig.walking = false;

            thugR.position.set(1.45, 0, 0.75);
            thugR.rotation.y = -1.3;
            thugR.userData.rig.walking = false;

            boss.position.set(0.15, 0, -0.55);
            boss.rotation.y = 0;
            boss.userData.rig.walking = false;
            boss.userData.rig.talking = true;

            const camPos = lerpVec3([1.85, 1.72, 3.6], [2.35, 1.9, 2.55], k);
            engine.setCameraLookAt(camPos, [0.15, 1.2, 0.35], 44);
          } else {
            const k = smoothstep((p - 0.65) / 0.35);
            const marchZ = lerp(0.95, -2.9, k);
            niles.position.set(0.15, 0, marchZ);
            niles.rotation.y = Math.PI;
            niles.userData.rig.walking = true;
            niles.userData.rig.talking = true;

            thugL.position.set(-0.78, 0, marchZ + 0.15);
            thugL.rotation.y = Math.PI;
            thugL.userData.rig.walking = true;

            thugR.position.set(1.08, 0, marchZ + 0.15);
            thugR.rotation.y = Math.PI;
            thugR.userData.rig.walking = true;

            boss.position.set(0.15, 0, lerp(-0.55, -3.5, k));
            boss.rotation.y = Math.PI;
            boss.userData.rig.walking = true;
            boss.userData.rig.talking = false;

            // Abandoned umbrella remains in rainy foreground as camera pulls low
            umbrella.position.set(0.78, 0.16, 1.8);
            umbrella.rotation.set(1.48, 1.1 + k * 0.25, 0.85);

            const camPos = lerpVec3([2.35, 1.9, 2.55], [-1.2, 1.35, 3.3], k);
            const look = lerpVec3([0.15, 1.2, -0.4], [0.25, 0.9, -1.6], k);
            engine.setCameraLookAt(camPos, look, lerp(44, 46, k));
          }
        },
      };
    },
  },
  {
    id: "piano_cork",
    sceneId: "apartment",
    kicker: "TUESDAY · 3:14 AM · ELLIOTT BAY TOWERS, UNIT 1901",
    title: "The Ransom in the Strings",
    caption:
      "While Frasier sleeps, a gloved intruder creeps past the African art, jams a cheap wine cork into the Steinway strings, and leaves a ransom note—with a split infinitive.",
    sfx: null,
    midSfxAt: 0.45,
    midSfx: "cork",
    durationMs: 6800,
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("apartment", dummy);
      // Hide daytime Martin & default Eddie; midnight apartment!
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.26);

      const moonShaft = new THREE.PointLight(0x8bb6ea, 2.6, 13, 1.3);
      moonShaft.position.set(-1.1, 3.0, -2.0);
      built.group.add(moonShaft);

      const warmRim = new THREE.PointLight(0xd9a05b, 1.2, 10, 1.4);
      warmRim.position.set(1.8, 2.2, 1.4);
      built.group.add(warmRim);

      // Oversized gleaming cork highlight placed right on the Steinway harp when jammed
      const heroCork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.072, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4a468, emissive: 0x3b220b, emissiveIntensity: 0.5, roughness: 0.65 })
      );
      heroCork.position.set(-0.95, 1.22, -2.02);
      heroCork.rotation.z = 0.42;
      heroCork.visible = false;
      built.group.add(heroCork);

      const burglar = createCharacter("thug");
      burglar.position.set(1.95, 0, -0.15);
      const eddie = createCharacter("eddie");
      eddie.position.set(1.25, 0, 1.05);
      eddie.rotation.y = -2.2;
      built.group.add(burglar, eddie);

      return {
        group: built.group,
        bgColor: 0x0b1019,
        fogColor: 0x0d1420,
        fogDensity: 0.02,
        rain: null,
        actors: [burglar, eddie],
        update(p, engine) {
          if (p < 0.36) {
            const k = smoothstep(p / 0.36);
            burglar.position.set(lerp(1.95, -0.05, k), 0, lerp(-0.15, -1.25, k));
            burglar.rotation.y = Math.atan2(-2.0, -1.1);
            burglar.userData.rig.walking = true;
            burglar.userData.rig.talking = false;
            heroCork.visible = false;
          } else if (p < 0.68) {
            burglar.position.set(-0.05, 0, -1.25);
            burglar.rotation.y = -2.25;
            burglar.userData.rig.walking = false;
            burglar.userData.rig.talking = true;
            heroCork.visible = p >= 0.45;
          } else {
            const k = smoothstep((p - 0.68) / 0.32);
            burglar.position.set(lerp(-0.05, 3.6, k), 0, lerp(-1.25, -0.35, k));
            burglar.rotation.y = Math.atan2(3.65, 0.9);
            burglar.userData.rig.walking = true;
            burglar.userData.rig.talking = false;
            heroCork.visible = true;
          }

          // Eddie silently tracks the burglar across the living room
          eddie.rotation.y = Math.atan2(
            burglar.position.x - eddie.position.x,
            burglar.position.z - eddie.position.z
          );

          const e = smoothstep(p);
          const camPos = lerpVec3([2.65, 2.35, 3.35], [0.65, 1.85, 0.25], e);
          const look = lerpVec3([-0.15, 1.15, -1.3], [-0.95, 1.18, -1.95], e);
          engine.setCameraLookAt(camPos, look, lerp(50, 40, e));
        },
      };
    },
  },
  {
    id: "deadbolt",
    sceneId: "lobby",
    kicker: "TUESDAY · 3:19 AM · ELLIOTT BAY TOWERS",
    title: "The Deadbolt & The Witness",
    caption:
      "A brass deadbolt slides shut from the hall. Only one member of the Crane household is awake—sitting smugly on Martin's spare key and offering zero commentary.",
    sfx: "door",
    midSfxAt: 0.56,
    midSfx: "bark",
    durationMs: 5800,
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("lobby", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;
      dimSceneLights(built.group, 0.38);

      const sconce = new THREE.PointLight(0xffcb80, 3.0, 12, 1.3);
      sconce.position.set(-0.35, 2.1, 1.75);
      built.group.add(sconce);

      const burglar = createCharacter("thug");
      burglar.position.set(-1.8, 0, -2.4);

      const eddie = createCharacter("eddie");
      eddie.position.set(-0.35, 0, 1.45);
      eddie.rotation.y = 0.2;

      const spareKey = makeSpareKeyProp();
      spareKey.position.set(0.05, 0.035, 1.65);
      spareKey.rotation.y = 0.6;

      built.group.add(burglar, eddie, spareKey);

      return {
        group: built.group,
        bgColor: 0x101716,
        fogColor: 0x121b19,
        fogDensity: 0.018,
        rain: null,
        actors: [burglar, eddie],
        update(p, engine) {
          if (p < 0.38) {
            const k = smoothstep(p / 0.38);
            burglar.position.set(lerp(-1.8, 0.3, k), 0, lerp(-2.4, -3.5, k));
            burglar.rotation.y = Math.atan2(2.1, -1.1);
            burglar.userData.rig.walking = true;
            burglar.userData.rig.talking = false;
          } else if (p < 0.55) {
            burglar.position.set(0.3, 0, -3.5);
            burglar.rotation.y = Math.PI;
            burglar.userData.rig.walking = false;
            burglar.userData.rig.talking = true;
          } else {
            const k = smoothstep((p - 0.55) / 0.45);
            burglar.position.set(lerp(0.3, 4.6, k), 0, lerp(-3.5, 0.6, k));
            burglar.rotation.y = Math.atan2(4.3, 4.1);
            burglar.userData.rig.walking = true;
            burglar.userData.rig.talking = false;
          }

          spareKey.rotation.y = 0.6 + p * 1.6;
          const e = smoothstep(p);
          const camPos = lerpVec3([-1.4, 2.05, 3.6], [0.75, 0.92, 2.85], e);
          const look = lerpVec3([-0.1, 1.05, -1.2], [-0.2, 0.32, 1.5], e);
          engine.setCameraLookAt(camPos, look, lerp(48, 38, e));
        },
      };
    },
  },
  {
    id: "pier54_twist_tease",
    sceneId: "niles_cell",
    kicker: "MEANWHILE · AN UNDISCLOSED WATERFRONT CELLAR",
    title: "The First Pour",
    caption: 'CORK GUARD: "Here—warm hospitality Merlot. Drink up, fancy-pants."',
    captionLateAt: 0.42,
    captionLate:
      'NILES: "Warm?! At seventy-four degrees?! Sit down, my dear man—you\'ve bruised the bouquet."',
    sfx: "bottle",
    midSfxAt: 0.46,
    midSfx: "chime",
    durationMs: 7200,
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 3, hasEddie: false };
      const built = buildScene("niles_cell", dummy);
      for (const npc of built.npcs.values()) npc.visible = false;

      const niles = createCharacter("niles");
      niles.position.set(0.28, 0, 1.25);
      niles.rotation.y = Math.PI;

      const wineGlass = makeWineGlassProp();
      wineGlass.position.set(0.5, 1.08, 1.0);

      const guard = createCharacter("thug");
      guard.position.set(-0.25, 0, -1.55);
      guard.rotation.y = 0.2;

      built.group.add(niles, guard, wineGlass);

      return {
        group: built.group,
        bgColor: 0x140d0b,
        fogColor: 0x160e0c,
        fogDensity: 0.025,
        rain: null,
        actors: [niles, guard],
        update(p, engine) {
          if (p < 0.42) {
            guard.position.set(-0.25, 0, -1.55);
            guard.rotation.y = 0.2;
            guard.userData.rig.walking = false;
            guard.userData.rig.talking = true;
            niles.userData.rig.talking = false;
            wineGlass.position.set(0.5, 1.06 + Math.sin(p * 18) * 0.015, 1.0);
          } else {
            const k = (p - 0.42) / 0.58;
            // Guard paces nervously back and forth as Niles launches into his tannin lecture!
            const paceX = -0.25 + Math.sin(k * Math.PI * 3.2) * 1.45;
            guard.position.set(paceX, 0, -1.85);
            guard.rotation.y = Math.cos(k * Math.PI * 3.2) > 0 ? Math.PI / 2 : -Math.PI / 2;
            guard.userData.rig.walking = true;
            guard.userData.rig.talking = false;

            niles.userData.rig.talking = true;
            // Niles swirls the Merlot glass while gesturing imperiously!
            wineGlass.position.set(
              0.52 + Math.cos(k * 20) * 0.04,
              1.18 + Math.sin(k * 12) * 0.03,
              0.92 + Math.sin(k * 20) * 0.04
            );
          }

          // Sweeping camera pushes cleanly between iron bars toward Niles without bisecting his face!
          const e = smoothstep(p);
          const camPos =
            p < 0.5
              ? lerpVec3([0.15, 1.82, -2.85], [0.12, 1.56, 0.35], smoothstep(p / 0.5))
              : lerpVec3([0.12, 1.56, 0.35], [1.55, 1.58, 2.55], smoothstep((p - 0.5) / 0.5));
          const look = lerpVec3([0.28, 1.35, 0.3], [0.3, 1.35, 1.1], e);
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
    durationMs: 5400,
    buildRig() {
      const dummy = { flags: {}, inventory: [], blockIndex: 0, hasEddie: false };
      const built = buildScene("apartment", dummy);

      const frasier = createCharacter("frasier");
      frasier.position.set(-1.05, 0, -0.7);
      frasier.rotation.y = Math.PI;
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
          const e = smoothstep(p);
          // Frasier turns away from the rainy Seattle skyline window toward the Steinway & room
          frasier.rotation.y = lerp(Math.PI, 0.45, smoothstep(clamp01((p - 0.15) / 0.6)));
          frasier.userData.rig.talking = p > 0.55 && p < 0.85;

          // Pull back smoothly right into Day 1's exact defaultCam establishing pose!
          const camPos = lerpVec3([-0.55, 1.88, 1.05], [0.4, 2.8, 3.8], e);
          const look = lerpVec3([-1.05, 1.42, -1.8], [0.2, 1.35, -1.2], e);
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
    this.shotElapsedMs = 0;
    this.activeRig = null;
    this.midSfxFired = false;
    this.lateCaptionShown = false;

    this._keyHandler = (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.skip();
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

    // Engage real-time 3D cutscene camera mode if Engine3D is present
    if (this.game.engine?.setCutsceneMode) {
      this.game.engine.setCutsceneMode(true, (dt) => this._tick3D(dt));
      this.game.engine.resize?.();
    }

    this._renderScene(0);
  }

  _tick3D(dt) {
    if (!this.active) return;
    const sc = PROLOGUE_SCENES[this.index];
    if (!sc) return;

    this.shotElapsedMs += dt * 1000;
    const p = clamp01(this.shotElapsedMs / sc.durationMs);

    if (this.activeRig?.update && this.game.engine) {
      this.activeRig.update(p, this.game.engine);
    }

    // Trigger mid-shot beat SFX (cork pop, Eddie bark, dramatic chime)
    if (!this.midSfxFired && sc.midSfx && sc.midSfxAt && p >= sc.midSfxAt) {
      this.midSfxFired = true;
      this.game.audio?.sfx?.(sc.midSfx);
    }

    // Trigger two-beat dialogue subtitle swap
    if (!this.lateCaptionShown && sc.captionLate && sc.captionLateAt && p >= sc.captionLateAt) {
      this.lateCaptionShown = true;
      const capEl = this.root.querySelector?.("#pro-caption");
      if (capEl) capEl.textContent = sc.captionLate;
    }
  }

  _renderScene(idx) {
    clearTimeout(this.timer);
    this.index = idx;
    this.shotElapsedMs = 0;
    this.midSfxFired = false;
    this.lateCaptionShown = false;

    const sc = PROLOGUE_SCENES[idx];
    if (!sc) {
      this.finish();
      return;
    }

    if (sc.sfx) this.game.audio?.sfx?.(sc.sfx);

    // Mount real-time 3D WebGL set for this shot
    this.activeRig = null;
    if (this.game.engine?.loadCutsceneSet && typeof sc.buildRig === "function") {
      this.activeRig = sc.buildRig();
      this.game.engine.loadCutsceneSet(this.activeRig);
      this.activeRig.update(0, this.game.engine);
    }
    const rainLevel = this.activeRig?.rain === "heavy" ? 0.16 : 0.05;
    this.game.audio?.setRainLevel?.(rainLevel);

    const isLast = idx === PROLOGUE_SCENES.length - 1;
    const muted = !!this.game.audio?.muted;
    const dots = PROLOGUE_SCENES.map(
      (s, i) => `<span class="pro-dot ${i <= idx ? "on" : ""}" title="${s.title}"></span>`
    ).join("");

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
            <button type="button" class="cinema-btn" id="btn-prologue-next">${isLast ? "Begin Case ▸" : "Next Cut ▸"}</button>
            <button type="button" class="prologue-skip" id="btn-prologue-skip">Skip Prologue ⏭</button>
          </div>
        </div>

        <div class="cinema-viewport">
          <div class="cinema-cut-fade"></div>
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

        <div class="cinema-bar cinema-bar-bottom">
          <p id="pro-caption" class="cinema-caption">${sc.caption}</p>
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
    this.root.querySelector("#btn-prologue-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.skip();
    });
    this.root.querySelector("#btn-prologue-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.next();
    });

    this.timer = setTimeout(() => {
      if (this.active) this.next();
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
