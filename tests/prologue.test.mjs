import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PROLOGUE_SCENES, ProloguePlayer } from "../src/prologue.js";

function createMockRoot() {
  const clicks = new Map();
  const classes = new Set(["hidden"]);
  return {
    innerHTML: "",
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
    querySelector(sel) {
      return {
        addEventListener(ev, fn) {
          if (ev === "click") clicks.set(sel, fn);
        },
      };
    },
    click(sel) {
      clicks.get(sel)?.();
    },
  };
}

describe("Skippable 1999 Opening Cinematic (Prologue)", () => {
  it("defines 6 complete storyboard scenes with titles, captions, and inline SVG art", () => {
    assert.equal(PROLOGUE_SCENES.length, 6);
    for (const sc of PROLOGUE_SCENES) {
      assert.ok(sc.id && sc.kicker && sc.title && sc.caption);
      assert.ok(sc.durationMs >= 4000);
      assert.match(sc.art, /<svg[\s\S]+<\/svg>/);
    }
  });

  it("plays scenes sequentially and supports instant Skip without leaking timers", () => {
    const keyListeners = new Set();
    globalThis.window = {
      addEventListener: (_ev, fn) => keyListeners.add(fn),
      removeEventListener: (_ev, fn) => keyListeners.delete(fn),
    };

    const root = createMockRoot();
    const sfxLog = [];
    const game = {
      audio: {
        unlock() {},
        playTrack() {},
        playStinger(k) { sfxLog.push(`stinger:${k}`); },
        sfx(k) { sfxLog.push(k); },
      },
    };

    let finished = 0;
    const player = new ProloguePlayer(root, game);
    player.play(() => finished++);

    assert.equal(player.active, true);
    assert.equal(root.classList.contains("hidden"), false);
    assert.match(root.innerHTML, /Rain Over Elliott Bay/);

    // Advance one scene
    player.next();
    assert.equal(player.index, 1);
    assert.match(root.innerHTML, /The Abduction/);

    // Skip immediately
    player.skip();
    assert.equal(player.active, false);
    assert.equal(root.classList.contains("hidden"), true);
    assert.equal(finished, 1);
    assert.equal(keyListeners.size, 0, "Skip must remove keydown listener cleanly");
  });
});
