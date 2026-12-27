import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PROLOGUE_SCENES, ProloguePlayer } from "../src/prologue.js";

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
        addEventListener(ev, fn) { listeners.set(`${sel}:${ev}`, fn); },
      };
    },
    _listeners: listeners,
  };
}

describe("Skippable 1999 3D Machinima Opening Cinematic (Prologue)", () => {
  it("defines 6 complete real-time 3D machinima shots with scene IDs, rigs, and subtitles", () => {
    assert.equal(PROLOGUE_SCENES.length, 6);
    for (const sc of PROLOGUE_SCENES) {
      assert.ok(sc.id, "shot has id");
      assert.ok(sc.sceneId, `${sc.id} targets a 3D set`);
      assert.ok(sc.title, `${sc.id} has title`);
      assert.ok(sc.caption, `${sc.id} has caption`);
      assert.equal(typeof sc.buildRig, "function", `${sc.id} builds a live 3D cutscene rig`);
      assert.ok(sc.durationMs >= 4000, `${sc.id} has readable duration`);
    }
  });

  it("engages Engine3D cutscene mode, advances shots, and supports instant Skip cleanly", () => {
    const root = makeFakeElement();
    const sfxPlayed = [];
    const tracks = [];
    const cutsceneStates = [];

    const game = {
      audio: {
        unlock() {},
        playTrack(t) { tracks.push(t); },
        sfx(s) { sfxPlayed.push(s); },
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
    assert.equal(tracks[0], "TENSION");
    assert.match(root.innerHTML, /Rain Over Elliott Bay/);
    assert.match(root.innerHTML, /cinema-bar-top/);

    // Advance one shot
    player.next();
    assert.equal(player.index, 1);
    assert.match(root.innerHTML, /The Abduction of 'The Fancy One'/);

    // Mid-shot tick triggers mid-shot cork SFX cleanly
    player._tick3D(4.0);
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
