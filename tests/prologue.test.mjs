import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { makeBoxCollider, pointInsideAnyCollider } from "../src/collision.js";
import { PROLOGUE_SCENES, ProloguePlayer, evaluateShotPoses } from "../src/prologue.js";

const ROOT = path.resolve(import.meta.dirname, "..");

function makeFakeElement() {
  const classes = new Set(["hidden"]);
  const listeners = new Map();
  return {
    innerHTML: "",
    classList: {
      add(c) { classes.add(c); },
      remove(c) { classes.delete(c); },
      contains(c) { return classes.has(c); },
    },
    querySelector(sel) {
      return {
        textContent: "",
        style: {},
        classList: { add() {}, remove() {} },
        addEventListener(ev, fn) { listeners.set(`${sel}:${ev}`, fn); },
      };
    },
    _listeners: listeners,
  };
}

function extractStaticCollidersForScene(sceneId) {
  const fnNameMap = {
    needle: "buildNeedle",
    pike: "buildPike",
    apartment: "buildApartment",
    lobby: "buildLobby",
    niles_cell: "buildNilesCell",
  };
  const fnName = fnNameMap[sceneId];
  assert.ok(fnName, `Unknown prologue sceneId: ${sceneId}`);

  const scenesSrc = fs.readFileSync(path.join(ROOT, "src", "scenes.js"), "utf8");
  const start = scenesSrc.indexOf(`function ${fnName}(`);
  assert.ok(start >= 0, `Missing ${fnName} in src/scenes.js`);
  const nextFn = scenesSrc.indexOf("\nfunction build", start + 10);
  const body = nextFn >= 0 ? scenesSrc.slice(start, nextFn) : scenesSrc.slice(start);

  // Exclude daytime NPC colliders hidden during the midnight prologue (pike_daphne, ndl_martin)
  const hiddenDuringPrologue = new Set(["pike_daphne", "ndl_martin"]);
  const colliders = [];
  for (const m of body.matchAll(/makeBoxCollider\("([^"]+)",\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)/g)) {
    if (hiddenDuringPrologue.has(m[1])) continue;
    colliders.push(makeBoxCollider(m[1], Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])));
  }
  return colliders;
}

describe("Skippable 1999 3D Machinima + Graphic Novel Opening Cinematic (Prologue)", () => {
  it("defines 6 complete 3D shots with graphic novel caption cells / word balloons", () => {
    assert.equal(PROLOGUE_SCENES.length, 6);
    for (const sc of PROLOGUE_SCENES) {
      assert.ok(sc.id, "shot has id");
      assert.ok(sc.sceneId, `${sc.id} targets a 3D set`);
      assert.ok(sc.title, `${sc.id} has title`);
      assert.equal(typeof sc.buildRig, "function", `${sc.id} builds a live 3D cutscene rig`);
      assert.ok(Array.isArray(sc.panels) && sc.panels.length >= 1, `${sc.id} defines graphic novel panels`);
      assert.ok(sc.durationMs >= 5000, `${sc.id} has comfortable reading duration`);
    }
  });

  it("audits EVERY actor position across all 6 prologue shots against static scene colliders AND actor-to-actor spacing", () => {
    for (const sc of PROLOGUE_SCENES) {
      const colliders = extractStaticCollidersForScene(sc.sceneId);
      assert.ok(colliders.length >= 2, `${sc.id} (${sc.sceneId}) has static colliders to audit against`);

      for (let step = 0; step <= 20; step++) {
        const p = step / 20;
        const poses = evaluateShotPoses(sc.id, p);
        const entries = Object.entries(poses);
        assert.ok(entries.length >= 1, `${sc.id} has animated actors at p=${p}`);

        for (const [actorName, pose] of entries) {
          const radius = actorName === "eddie" ? 0.2 : 0.3;
          const hit = pointInsideAnyCollider(pose.x, pose.z, radius, colliders);
          assert.equal(
            hit,
            null,
            `Prologue collision! Shot "${sc.id}" at p=${p.toFixed(2)}: actor "${actorName}" at (${pose.x.toFixed(2)}, ${pose.z.toFixed(2)}) hit collider "${hit?.id}"`
          );
        }

        // Also ensure no two actors ever walk inside each other during any shot
        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const [nameA, a] = entries[i];
            const [nameB, b] = entries[j];
            const sep = Math.hypot(a.x - b.x, a.z - b.z);
            assert.ok(
              sep >= 0.55,
              `Actor overlap in "${sc.id}" at p=${p.toFixed(2)}: "${nameA}" & "${nameB}" are only ${sep.toFixed(2)}m apart`
            );
          }
        }
      }
    }
  });

  it("engages Engine3D cutscene mode, renders graphic novel word balloons, supports Pause and instant Skip", () => {
    const root = makeFakeElement();
    const sfxPlayed = [];
    const tracks = [];
    const cutsceneStates = [];

    const game = {
      audio: {
        unlock() {},
        playTrack(t) { tracks.push(t); },
        sfx(s) { sfxPlayed.push(s); },
        setRainLevel() {},
      },
      engine: {
        setCutsceneMode(active) { cutsceneStates.push(active); },
        resize() {},
      },
    };

    const player = new ProloguePlayer(root, game);
    let finished = 0;

    player.play(() => { finished += 1; });
    assert.equal(player.active, true);
    assert.equal(root.classList.contains("hidden"), false);
    assert.equal(root.classList.contains("cinema-mode"), true);
    assert.deepEqual(cutsceneStates, [true]);
    assert.equal(tracks[0], "tension");
    assert.match(root.innerHTML, /gn-caption/);
    assert.match(root.innerHTML, /Rain Over Elliott Bay/);

    // Pause / Resume works cleanly
    player.togglePause();
    assert.equal(player.paused, true);
    player.togglePause();
    assert.equal(player.paused, false);

    // Advance to Shot 2 (Abduction) and confirm graphic novel speech balloons render
    player.next();
    assert.equal(player.index, 1);
    assert.match(root.innerHTML, /gn-balloon/);
    assert.match(root.innerHTML, /NILES CRANE/);
    assert.match(root.innerHTML, /HEAD SOMMELIER/);

    // Mid-shot tick triggers mid-shot cork SFX cleanly
    player._tick3D(4.2);
    assert.ok(sfxPlayed.includes("cork"));

    // Skip instantly exits cutscene mode and invokes completion callback once
    player.skip();
    assert.equal(player.active, false);
    assert.equal(root.classList.contains("hidden"), true);
    assert.equal(root.classList.contains("cinema-mode"), false);
    assert.deepEqual(cutsceneStates, [true, false]);
    assert.equal(finished, 1);
    assert.equal(player.timer, null);
  });
});
