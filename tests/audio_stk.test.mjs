import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { AudioManager, STK_PATHS, STINGER_PATHS, parseStkIni } from "../src/audio.js";

const ROOT = path.resolve(import.meta.dirname, "..");

function assertValidMp3(relPath) {
  const abs = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(abs), `Missing audio file: ${relPath}`);
  const stat = fs.statSync(abs);
  assert.ok(stat.size > 50_000, `MP3 unexpectedly small (${stat.size} bytes): ${relPath}`);
  const head = fs.readFileSync(abs).subarray(0, 3);
  const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33; // "ID3"
  const isSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
  assert.ok(isId3 || isSync, `File does not start with valid MP3/ID3 header: ${relPath}`);
}

describe("Gabriel Knight 3 .STK Dynamic Soundtrack System", () => {
  it("parses all 6 real .STK scripts and verifies every referenced 192kbps MP3 & source MIDI exists", () => {
    const keys = Object.keys(STK_PATHS);
    assert.deepEqual(keys.sort(), ["cafe", "cellar", "ending", "explore", "tension", "title"]);

    for (const [name, relStk] of Object.entries(STK_PATHS)) {
      const absStk = path.join(ROOT, relStk);
      assert.ok(fs.existsSync(absStk), `Missing .STK file: ${relStk}`);
      const parsed = parseStkIni(fs.readFileSync(absStk, "utf8"));

      assert.equal(parsed.name.toLowerCase(), name);
      assert.ok(parsed.waitMinMs >= 500 && parsed.waitMinMs <= parsed.waitMaxMs);
      assert.ok(parsed.volume > 0 && parsed.volume <= 1);
      assert.ok(parsed.nodes.length >= 2, `${relStk} should define at least 2 dynamic phrase nodes`);

      for (const node of parsed.nodes) {
        assert.equal(node.type, "Play");
        assert.ok(node.weight >= 1);
        assertValidMp3(node.clip);
        // Also ensure corresponding source MIDI exists
        const stem = path.basename(node.clip, ".mp3");
        const midPath = path.join(ROOT, "audio", "midi", `${stem}.mid`);
        assert.ok(fs.existsSync(midPath), `Missing source MIDI for ${node.clip}`);
      }
    }
  });

  it("verifies both event stinger MP3s (Time Block bumper & Holmes clue discovery)", () => {
    for (const rel of Object.values(STINGER_PATHS)) {
      assertValidMp3(rel);
    }
  });

  it("handles comments, whitespace, case-insensitivity, and malformed INI lines cleanly", () => {
    const raw = `
      ; Sierra comment
      # Hash comment
      [soundtrack]
      NAME = TEST_MIX
      waitminms = 1234
      waitmaxms = 4321
      noimmediaterepeat = false
      volume = 0.65
      broken line without equals

      [node_1]
      type = Play
      clip = audio/phrases/phr_crane_motif_a.mp3
      weight = 5
      fadeinms = 250
    `;
    const cfg = parseStkIni(raw);
    assert.equal(cfg.name, "TEST_MIX");
    assert.equal(cfg.waitMinMs, 1234);
    assert.equal(cfg.waitMaxMs, 4321);
    assert.equal(cfg.noImmediateRepeat, false);
    assert.equal(cfg.volume, 0.65);
    assert.equal(cfg.nodes.length, 1);
    assert.equal(cfg.nodes[0].weight, 5);
    assert.equal(cfg.nodes[0].fadeInMs, 250);
  });

  it("AudioManager honors noImmediateRepeat, mute toggling, and synthesizes all SFX cues cleanly", async () => {
    const makeParam = () => ({
      value: 1,
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
      setTargetAtTime() {},
      cancelScheduledValues() {},
    });
    const makeNode = () => ({
      gain: makeParam(),
      frequency: makeParam(),
      Q: makeParam(),
      connect() {},
      start() {},
      stop() {},
      type: "sine",
      buffer: null,
      loop: false,
    });
    const fakeCtx = {
      sampleRate: 44100,
      currentTime: 0,
      state: "running",
      destination: {},
      createGain: makeNode,
      createOscillator: makeNode,
      createBiquadFilter: makeNode,
      createBufferSource: makeNode,
      createBuffer: (_ch, len) => ({ getChannelData: () => new Float32Array(len) }),
      resume: async () => {},
    };
    globalThis.window = { AudioContext: function () { return fakeCtx; } };

    const am = new AudioManager();
    am.unlock();
    am.setRainLevel(0.12);
    assert.equal(am.toggleMute(), true);
    assert.equal(am.toggleMute(), false);

    // _pickNode should never pick the immediately preceding clip when noImmediateRepeat is true
    const stk = {
      noImmediateRepeat: true,
      nodes: [
        { clip: "a.mp3", weight: 10 },
        { clip: "b.mp3", weight: 1 },
      ],
    };
    am.lastClip = "a.mp3";
    for (let i = 0; i < 20; i++) {
      assert.equal(am._pickNode(stk).clip, "b.mp3");
    }

    // Exercise every SFX cue including Bulldog's airhorn and prologue thunder/door/stingers
    am.bufCache.set(STINGER_PATHS.timeblock, {});
    am.bufCache.set(STINGER_PATHS.clue, {});
    for (const sfxName of [
      "click", "wheel", "cork", "door", "thunder", "bottle", "points",
      "bonmot", "bark", "chime", "error", "sidney", "airhorn", "timeblock", "clue",
    ]) {
      am.sfx(sfxName);
    }

    // Track keys should normalize uppercase names (e.g. "TENSION" -> "tension")
    am.stkCache.set("tension", stk);
    am.bufCache.set("a.mp3", {});
    am.bufCache.set("b.mp3", {});
    await am.playTrack("TENSION");
    assert.equal(am.currentTrack, "tension");
    am.sessionToken += 1;
    am._fadeOutActive(0);
  });
});
