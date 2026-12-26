import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  DISGUISE_PARTS,
  ITEMS,
  SAVE_KEY,
  TIME_BLOCKS,
  clearSavedState,
  createInitialState,
  formatDuration,
  getBlock,
  isBlockReadyToAdvance,
  loadSavedState,
  saveGameState,
} from "../src/state.js";

function installMockStorage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
  return store;
}

describe("Game State & Time Blocks", () => {
  beforeEach(() => {
    installMockStorage();
  });

  it("defines 10 unique time blocks across Days 1-3 with valid protagonists and objectives", () => {
    assert.equal(TIME_BLOCKS.length, 10);
    const ids = new Set();
    const days = new Set();
    for (const b of TIME_BLOCKS) {
      assert.ok(b.id && !ids.has(b.id), `Duplicate or missing block id: ${b.id}`);
      ids.add(b.id);
      days.add(b.day);
      assert.ok(b.protagonist === "frasier" || b.protagonist === "niles");
      assert.ok(b.objectives.length >= 2, `Block ${b.id} should have >=2 objectives`);
      for (const o of b.objectives) {
        assert.ok(o.flag && o.label);
      }
    }
    assert.deepEqual([...days].sort(), [1, 2, 3]);
  });

  it("marks all 4 GK3 disguise parts cleanly in ITEMS", () => {
    assert.equal(DISGUISE_PARTS.length, 4);
    for (const partId of DISGUISE_PARTS) {
      assert.ok(ITEMS[partId], `Missing disguise part in ITEMS: ${partId}`);
      assert.equal(ITEMS[partId].craftPart, true);
    }
    assert.ok(ITEMS.sommelier_disguise, "Crafted sommelier_disguise item must exist");
  });

  it("initializes fresh state cleanly and evaluates block readiness", () => {
    const st = createInitialState();
    assert.equal(st.blockIndex, 0);
    assert.equal(st.scene, "apartment");
    assert.equal(st.score, 0);
    assert.equal(st.palate, 100);
    assert.equal(st.bottles, 0);
    assert.equal(st.bulldogCalls, 0);
    assert.deepEqual(st.inventory, ["gold_card"]);
    assert.equal(getBlock(st).id, "d1_b1");
    assert.equal(isBlockReadyToAdvance(st), false);

    // Mark all Block 1 objectives done
    for (const o of getBlock(st).objectives) st.flags[o.flag] = true;
    assert.equal(isBlockReadyToAdvance(st), true);
  });

  it("clamps getBlock safely if blockIndex exceeds length", () => {
    const st = createInitialState();
    st.blockIndex = 999;
    assert.equal(getBlock(st).id, "d3_b2");
  });

  it("round-trips saveGameState / loadSavedState / clearSavedState and handles corrupt JSON", () => {
    const st = createInitialState();
    st.blockIndex = 4;
    st.score = 195;
    st.bottles = 7;
    st.bulldogCalls = 2;
    st.flags.b1_piano = true;

    assert.equal(saveGameState(st), true);
    const loaded = loadSavedState();
    assert.equal(loaded.blockIndex, 4);
    assert.equal(loaded.score, 195);
    assert.equal(loaded.bottles, 7);
    assert.equal(loaded.bulldogCalls, 2);
    assert.equal(loaded.flags.b1_piano, true);

    // Corrupt storage falls back cleanly to null
    globalThis.localStorage.setItem(SAVE_KEY, "{not valid json");
    assert.equal(loadSavedState(), null);

    // Non-game JSON falls back cleanly to null
    globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify({ hello: "world" }));
    assert.equal(loadSavedState(), null);

    clearSavedState();
    assert.equal(loadSavedState(), null);
  });

  it("formats elapsed durations cleanly", () => {
    assert.equal(formatDuration(0), "00:00");
    assert.equal(formatDuration(-5000), "00:00");
    assert.equal(formatDuration(65000), "01:05");
    assert.equal(formatDuration(754000), "12:34");
  });
});
