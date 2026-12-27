import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { PROLOGUE_PAGES, PROLOGUE_SCENES, ProloguePlayer } from "../src/prologue.js";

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
        scrollTop: 0,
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

describe("Skippable 1999 Gabriel Knight 3 Painted Graphic Novel Prologue", () => {
  it("defines 3 graphic novel pages with 9 bundled painted JPEG panels on disk", () => {
    assert.equal(PROLOGUE_PAGES.length, 3);
    assert.equal(PROLOGUE_SCENES, PROLOGUE_PAGES);

    let panelCount = 0;
    const seenImages = new Set();

    for (const [idx, page] of PROLOGUE_PAGES.entries()) {
      assert.equal(page.pageNumber, idx + 1);
      assert.ok(page.id && page.header && page.title, `Page ${idx + 1} has metadata`);
      assert.ok(["wide-top", "wide-bottom"].includes(page.layout), `Page ${idx + 1} uses valid grid layout`);
      assert.equal(page.panels.length, 3, `Page ${idx + 1} has 3 painted panels`);

      for (const panel of page.panels) {
        panelCount += 1;
        assert.ok(panel.id && panel.image && panel.alt, `Panel ${panel.id} has id/image/alt`);
        assert.ok(!seenImages.has(panel.image), `Panel image ${panel.image} is unique`);
        seenImages.add(panel.image);

        const imgPath = path.join(ROOT, panel.image);
        assert.ok(fs.existsSync(imgPath), `Bundled artwork exists: ${panel.image}`);
        const buf = fs.readFileSync(imgPath);
        assert.ok(buf.length > 25_000, `${panel.image} is a non-trivial painted illustration (${buf.length} bytes)`);
        assert.equal(buf[0], 0xff, `${panel.image} starts with JPEG SOI header`);
        assert.equal(buf[1], 0xd8, `${panel.image} starts with JPEG SOI header`);
      }
    }

    assert.equal(panelCount, 9);
  });

  it("uses delicate oval speech bubbles and understated narration with ZERO superhero SFX stickers", () => {
    const bannedSfxPattern = /\b(KER-BOOM|KRACK-OOM|TWANG|POP!|CLACK!|POW!|BAM!)\b/i;
    let totalBubbles = 0;
    let totalCaptions = 0;

    for (const page of PROLOGUE_PAGES) {
      for (const panel of page.panels) {
        for (const cap of panel.captions || []) {
          totalCaptions += 1;
          assert.ok(cap.text && cap.style, `Caption ${cap.id} has text and positioning`);
          assert.doesNotMatch(cap.text, bannedSfxPattern, `No superhero SFX text in ${cap.id}`);
        }
        for (const bub of panel.bubbles || []) {
          totalBubbles += 1;
          assert.ok(bub.text && bub.style && bub.speaker, `Bubble ${bub.id} has text, speaker, and style`);
          assert.ok(
            ["down-center", "down-left", "down-right", "up-center", "up-left", "left"].includes(bub.tail),
            `Bubble ${bub.id} uses a supported seamless SVG tail direction`
          );
          assert.doesNotMatch(bub.text, bannedSfxPattern, `No superhero SFX text in ${bub.id}`);
        }
      }
    }

    assert.ok(totalBubbles >= 9, "All key dialogue beats are delivered via oval speech bubbles");
    assert.ok(totalCaptions >= 5, "Story time/location transitions use understated narration strips");
  });

  it("renders painted paper pages, turns pages forward/backward, and skips cleanly", () => {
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
    assert.equal(root.classList.contains("hidden"), false);
    assert.equal(root.classList.contains("gn-reader-mode"), true);
    assert.equal(tracks[0], "tension");
    assert.equal(rainSet, 0.08);
    assert.match(root.innerHTML, /gn-paper-sheet/);
    assert.match(root.innerHTML, /p1_skyline\.jpg/);
    assert.match(root.innerHTML, /gn-oval/);
    assert.doesNotMatch(root.innerHTML, /gn-sfx/);

    // Page 2
    player.next();
    assert.equal(player.index, 1);
    assert.match(root.innerHTML, /p2_breakin\.jpg/);
    assert.match(root.innerHTML, /p2_eddie_key\.jpg/);
    assert.ok(sfxPlayed.includes("door"));

    // Back to Page 1
    player.prev();
    assert.equal(player.index, 0);
    assert.match(root.innerHTML, /p1_confrontation\.jpg/);

    // Jump straight to Page 3
    player.goToPage(2);
    assert.equal(player.index, 2);
    assert.match(root.innerHTML, /p3_morning_frasier\.jpg/);
    assert.match(root.innerHTML, /Begin Investigation/);
    assert.ok(sfxPlayed.includes("timeblock"));

    // Next on final page finishes cleanly
    player.next();
    assert.equal(player.active, false);
    assert.equal(root.classList.contains("hidden"), true);
    assert.equal(root.classList.contains("gn-reader-mode"), false);
    assert.equal(finished, 1);

    // Replay + instant Skip works too
    player.play(() => { finished += 1; });
    player.skip();
    assert.equal(player.active, false);
    assert.equal(finished, 2);
  });
});
