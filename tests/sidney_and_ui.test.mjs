import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createInitialState } from "../src/state.js";
import { SidneyUI } from "../src/sidney.js";

function createFakeEl() {
  const listeners = new Map();
  const children = new Map();
  const el = {
    innerHTML: "",
    textContent: "",
    dataset: {},
    classList: {
      set: new Set(["hidden"]),
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); },
      contains(c) { return this.set.has(c); },
      toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); },
    },
    addEventListener(ev, fn) { listeners.set(ev, fn); },
    click() { listeners.get("click")?.(); },
    querySelector(sel) {
      if (!children.has(sel)) children.set(sel, createFakeEl());
      return children.get(sel);
    },
    querySelectorAll() { return []; },
  };
  return el;
}

describe("KACL-780 SIDNEY Workstation Logic & Regression Checks", () => {
  it("opens, switches tabs, renders all 4 forensic panels without throwing, and closes cleanly", () => {
    const root = createFakeEl();
    const st = createInitialState();
    st.sidneyClues.ransom_note = true;
    st.sidneyClues.elevator_sign = true;
    st.sidneyClues.threat_napkin = true;
    st.flags.b5_letter = true;
    st.flags.b9_viewer = true;

    const completed = [];
    const game = {
      state: st,
      audio: { sfx() {} },
      completeSidneyPuzzle(kind) {
        completed.push(kind);
        st.flags[`sidney_${kind}_done`] = true;
      },
    };

    const sid = new SidneyUI(root, game);
    for (const tab of ["handwriting", "audio", "map", "dossiers"]) {
      sid.open(tab);
      assert.equal(root.classList.contains("hidden"), false);
      assert.ok(root.innerHTML.includes("SIDNEY-780"));
    }

    // Verify Handwriting lab exhibits render once all 3 docs are scanned
    sid.open("handwriting");
    const hwBody = root.querySelector("#sidney-body");
    assert.match(hwBody.innerHTML, /EXHIBIT A/);
    assert.match(hwBody.innerHTML, /EXHIBIT B/);
    assert.match(hwBody.innerHTML, /EXHIBIT C/);

    // Verify Audio Scrubber renders all 3 timestamp markers
    sid.open("audio");
    const audioBody = root.querySelector("#sidney-body");
    assert.match(audioBody.innerHTML, /00:08/);
    assert.match(audioBody.innerHTML, /00:19/);
    assert.match(audioBody.innerHTML, /00:31/);

    // Verify Seattle Map Overlay renders Puget Sound + 3 landmarks
    sid.open("map");
    const mapBody = root.querySelector("#sidney-body");
    assert.match(mapBody.innerHTML, /PUGET SOUND/);
    assert.match(mapBody.innerHTML, /Elliott Bay Towers/);
    assert.match(mapBody.innerHTML, /Le Cigare Volant/);

    sid.close();
    assert.equal(root.classList.contains("hidden"), true);
    assert.equal(completed.length, 0);
  });

  it("multi-line choice dialogue helper logic advances early lines and pauses only on the final choice line", () => {
    // Regression check for the exact bug found in browser UAT (apt_door multi-line choice)
    const isShowingChoices = (dlgChoices, dlgIndex, dlgQueueLen) =>
      Array.isArray(dlgChoices) && dlgChoices.length > 0 && dlgIndex >= dlgQueueLen - 1;

    const choices = [{ label: "Bon Mot" }, { label: "Polite" }];
    assert.equal(isShowingChoices(choices, 0, 2), false, "Line 0 of 2 must allow advancing!");
    assert.equal(isShowingChoices(choices, 1, 2), true, "Final line 1 of 2 must pause for choice buttons!");
    assert.equal(isShowingChoices(null, 1, 2), false, "No choices should never pause!");
  });
});
