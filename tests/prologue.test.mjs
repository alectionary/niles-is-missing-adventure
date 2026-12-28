import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { PROLOGUE_SCENES, ProloguePlayer } from "../src/prologue.js";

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
    querySelectorAll() {
      return [];
    },
    _listeners: listeners,
  };
}

describe("Skippable 1999 Gabriel Knight 3 Auto-Playing Painted Graphic Novel Cinematic", () => {
  it("defines 9 auto-playing painted shots with valid bundled JPEG artwork on disk", () => {
    assert.equal(PROLOGUE_SCENES.length, 9);
    const seenImages = new Set();

    for (const [idx, sc] of PROLOGUE_SCENES.entries()) {
      assert.equal(sc.sceneNumber, idx + 1);
      assert.ok(sc.id && sc.kicker && sc.title, `Scene ${idx + 1} has metadata`);
      assert.ok(["16 / 9", "4 / 3"].includes(sc.aspect), `${sc.id} uses a valid cinema aspect ratio`);
      assert.ok(["kb-zoom-in", "kb-zoom-out", "kb-pan-right", "kb-pan-left"].includes(sc.motion), `${sc.id} defines Ken Burns motion`);
      assert.ok(sc.durationMs >= 5000, `${sc.id} has comfortable reading duration`);
      assert.ok(!seenImages.has(sc.image), `Scene image ${sc.image} is unique`);
      seenImages.add(sc.image);

      const imgPath = path.join(ROOT, sc.image);
      assert.ok(fs.existsSync(imgPath), `Bundled artwork exists: ${sc.image}`);
      const buf = fs.readFileSync(imgPath);
      assert.ok(buf.length > 25_000, `${sc.image} is a non-trivial painted illustration (${buf.length} bytes)`);
      assert.equal(buf[0], 0xff, `${sc.image} starts with JPEG SOI header`);
      assert.equal(buf[1], 0xd8, `${sc.image} starts with JPEG SOI header`);
    }
  });

  it("uses timed delicate oval speech bubbles and understated narration with ZERO superhero SFX stickers", () => {
    const bannedSfxPattern = /\b(KER-BOOM|KRACK-OOM|TWANG|POP!|CLACK!|POW!|BAM!)\b/i;
    let totalBubbles = 0;
    let totalCaptions = 0;

    for (const sc of PROLOGUE_SCENES) {
      for (const cap of sc.captions || []) {
        totalCaptions += 1;
        assert.ok(cap.id && cap.text && cap.style, `Caption ${cap.id} has id/text/style`);
        assert.ok(typeof cap.showAtMs === "number" && cap.showAtMs < sc.durationMs, `Caption ${cap.id} reveals before shot ends`);
        assert.doesNotMatch(cap.text, bannedSfxPattern, `No superhero SFX text in ${cap.id}`);
      }
      for (const bub of sc.bubbles || []) {
        totalBubbles += 1;
        assert.ok(bub.id && bub.text && bub.style && bub.speaker, `Bubble ${bub.id} has id/text/speaker/style`);
        assert.ok(typeof bub.showAtMs === "number" && bub.showAtMs < sc.durationMs, `Bubble ${bub.id} reveals before shot ends`);
        assert.ok(
          ["down-center", "down-left", "down-right", "up-center", "up-left", "left"].includes(bub.tail),
          `Bubble ${bub.id} uses a supported seamless SVG tail direction`
        );
        assert.doesNotMatch(bub.text, bannedSfxPattern, `No superhero SFX text in ${bub.id}`);
      }
    }

    assert.ok(totalBubbles >= 9, "All dialogue beats are delivered via timed oval speech bubbles");
    assert.ok(totalCaptions >= 6, "Time and location transitions use understated narration strips");

    const allPrologueText = PROLOGUE_SCENES.flatMap((sc) => [
      ...(sc.captions || []).map((c) => c.text),
      ...(sc.bubbles || []).map((b) => b.text),
    ]).join(" ");
    const infMatches = allPrologueText.match(/infinitive/gi) || [];
    assert.equal(infMatches.length, 1, "Split-infinitive punchline should appear only once in the prologue");
    assert.doesNotMatch(allPrologueText, /\bupstairs\b/i, "Unit 1901 is canonically a single-floor condo");
  });

  it("auto-plays with scheduled timers, supports Pause/Resume, scene jumps, and clean Skip", () => {
    const root = makeFakeElement();
    const sfxPlayed = [];
    const tracks = [];
    let rainSet = null;

    const game = {
      audio: {
        muted: false,
        unlock() {},
        playTrack(t) { tracks.push(t); },
        sfx(s) { sfxPlayed.push(s); },
        setRainLevel(lvl) { rainSet = lvl; },
      },
    };

    const player = new ProloguePlayer(root, game);
    let finished = 0;

    player.play(() => { finished += 1; });
    assert.equal(player.active, true);
    assert.equal(player.index, 0);
    assert.equal(player.paused, false);
    assert.ok(player._shotTimer !== null, "Auto-advance shot timer is scheduled");
    assert.ok(player._beatTimers.length >= 2, "Timed dialogue/caption beat timers are scheduled");
    assert.equal(root.classList.contains("hidden"), false);
    assert.equal(root.classList.contains("gn-cinema-mode"), true);
    assert.equal(tracks[0], "tension");
    assert.equal(rainSet, 0.08);
    assert.match(root.innerHTML, /gn-paper-frame/);
    assert.match(root.innerHTML, /p1_skyline\.jpg/);
    assert.doesNotMatch(root.innerHTML, /gn-sfx/);

    // Pause clears all timers; Resume re-schedules them cleanly
    player.togglePause();
    assert.equal(player.paused, true);
    assert.equal(player._shotTimer, null);
    assert.equal(player._beatTimers.length, 0);
    player.togglePause();
    assert.equal(player.paused, false);
    assert.ok(player._shotTimer !== null);

    // Advance to Scene 2 (Ambush) and confirm oval speech bubbles render
    player.next();
    assert.equal(player.index, 1);
    assert.match(root.innerHTML, /p1_ambush\.jpg/);
    assert.match(root.innerHTML, /gn-oval/);

    // Jump to final Scene 9 and confirm Begin Investigation button + timeblock stinger
    player.goToScene(8);
    assert.equal(player.index, 8);
    assert.match(root.innerHTML, /p3_morning_frasier\.jpg/);
    assert.match(root.innerHTML, /Begin Investigation/);
    assert.ok(sfxPlayed.includes("timeblock"));

    // Next on final scene finishes and clears every timer
    player.next();
    assert.equal(player.active, false);
    assert.equal(player._shotTimer, null);
    assert.equal(player._beatTimers.length, 0);
    assert.equal(root.classList.contains("hidden"), true);
    assert.equal(root.classList.contains("gn-cinema-mode"), false);
    assert.equal(finished, 1);

    // Replay + instant Skip clears timers cleanly
    player.play(() => { finished += 1; });
    player.skip();
    assert.equal(player.active, false);
    assert.equal(player._shotTimer, null);
    assert.equal(player._beatTimers.length, 0);
    assert.equal(finished, 2);
  });
});
