import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TIME_BLOCKS, createInitialState } from "../src/state.js";
import { getBulldogEndingBlurb, triggerBulldogCall } from "../src/bulldog.js";

function runBulldog(state, choiceIdx = 0) {
  let airhornCount = 0;
  let capturedOpenLines = null;
  let capturedChoices = null;
  let capturedReply = null;
  const mock = {
    state,
    audio: {
      sfx(k) {
        if (k === "airhorn") airhornCount++;
      },
    },
    saveNow() {},
    adjustPalate(delta) {
      state.palate = Math.max(0, Math.min(100, state.palate + delta));
    },
    say(lines, _done, choices) {
      if (!capturedOpenLines) {
        capturedOpenLines = lines;
        capturedChoices = choices || [];
        if (choices && choices[choiceIdx]) {
          choices[choiceIdx].onSelect();
        }
      } else {
        capturedReply = lines;
      }
    },
  };
  triggerBulldogCall(mock);
  return { airhornCount, openLines: capturedOpenLines, choices: capturedChoices, reply: capturedReply };
}

describe("Bulldog's Gonzo Sports Show Clue System", () => {
  it("provides context-aware nudges, spoilers (-2 Palate), and bottle tips across all 10 Time Blocks", () => {
    for (let i = 0; i < TIME_BLOCKS.length; i++) {
      const block = TIME_BLOCKS[i];
      const st = createInitialState();
      st.blockIndex = i;
      st.scene = block.scene;

      // Tier 1: gentle nudge (hang up cleanly, zero Palate penalty)
      const t1 = runBulldog(st, 0);
      assert.equal(t1.airhornCount, 1);
      assert.ok(t1.openLines.length >= 3);
      assert.equal(st.palate, 100, `Nudge should not dock Palate on ${block.id}`);

      if (block.protagonist === "frasier") {
        assert.equal(t1.choices.length, 3, `Frasier should have 3 choices (hang up, spoiler, bottle tip) on ${block.id}`);
      } else {
        assert.equal(t1.choices.length, 2, `Niles should have 2 choices (hang up, spoiler) on ${block.id}`);
      }

      // Tier 2: explicit spoiler (-2 Palate + second airhorn!)
      const t2 = runBulldog(st, 1);
      assert.equal(t2.airhornCount, 2);
      assert.equal(st.palate, 98);
      assert.ok(t2.reply.some((l) => l.speaker === "bulldog" && l.text.length > 15));
    }
  });

  it("cycles through escalating terrible aliases for Frasier and tracks call count", () => {
    const st = createInitialState();
    const seen = new Set();
    for (let i = 0; i < 5; i++) {
      const r = runBulldog(st, 0);
      seen.add(r.openLines[0].text);
    }
    assert.equal(st.bulldogCalls, 5);
    assert.equal(seen.size, 5, "Each of the first 5 calls should use a distinct terrible alias");
  });

  it("gives dynamic missing-part hints during the Le Cigare Volant GK3 disguise puzzle", () => {
    const st = createInitialState();
    st.blockIndex = 6;
    st.scene = "dining";
    st.flags.b7_maitre = true;
    st.inventory = ["gold_card", "piano_cork"]; // missing brie_wheel, eddie_fur, apron

    const res = runBulldog(st, 1);
    const combined = [...res.openLines, ...res.reply].map((l) => l.text).join(" ");
    assert.match(combined, /Wheel of Brie/);
    assert.match(combined, /Tuft of Eddie's Fur/);
    assert.match(combined, /Sommelier Apron/);
  });

  it("reports remaining hidden bottles or clean sweep when asking Bulldog's listeners", () => {
    const st = createInitialState();
    const res1 = runBulldog(st, 2);
    assert.match(res1.reply[0].text, /need 16/i);

    for (const flag of [
      "opt_bottle_shelf", "opt_bottle_ficus", "opt_bottle_crates", "opt_bottle_cafe",
      "opt_bottle_kacl", "opt_bottle_fish", "opt_bottle_brie", "opt_bottle_shiraz",
      "opt_bottle_corked", "opt_bottle_needle", "opt_bottle_stash",
    ]) {
      st.flags[flag] = true;
    }
    const res2 = runBulldog(st, 2);
    assert.match(res2.reply[0].text, /clean sweep/i);
  });

  it("covers every mid-block objective sub-stage across all 10 Time Blocks (including cellar & disguise states)", () => {
    const scenarios = [
      // Block 1 sub-stages
      { blockIndex: 0, scene: "apartment", flags: { b1_piano: true }, expect: /recliner|Martin/i },
      { blockIndex: 0, scene: "apartment", flags: { b1_piano: true, b1_martin: true }, expect: /Eddie|terrier/i },
      { blockIndex: 0, scene: "apartment", flags: { b1_piano: true, b1_martin: true, b1_key: true }, expect: /Front Door|deadbolt/i },
      // Block 2 sub-stages
      { blockIndex: 1, scene: "lobby", flags: { b2_sign: true }, expect: /Doorman|open tab/i },
      { blockIndex: 1, scene: "lobby", flags: { b2_sign: true, b2_pass: true }, expect: /Loading Dock/i },
      // Block 3 sub-stages
      { blockIndex: 2, scene: "cafe", flags: { b3_napkin: true }, expect: /SIDNEY|Handwriting/i },
      { blockIndex: 2, scene: "cafe", flags: { b3_napkin: true, sidney_handwriting_done: true }, expect: /Roz/i },
      { blockIndex: 2, scene: "cafe", flags: { b3_napkin: true, sidney_handwriting_done: true, b3_roz_ok: true }, expect: /Sidewalk Exit/i },
      // Block 4 Niles I sub-stages
      { blockIndex: 3, scene: "niles_cell", flags: { n1_tasted: true }, expect: /thermometer|74/i },
      { blockIndex: 3, scene: "niles_cell", flags: { n1_tasted: true, n1_temp: true }, expect: /Guard/i },
      // Block 5 KACL sub-stages
      { blockIndex: 4, scene: "kacl", flags: { b5_letter: true }, expect: /waveform|Audio Lab/i },
      { blockIndex: 4, scene: "kacl", flags: { b5_letter: true, sidney_audio_done: true }, expect: /ON AIR|Roz/i },
      // Block 6 Pike Place sub-stages
      { blockIndex: 5, scene: "pike", flags: { b6_invoice: true }, expect: /Daphne/i },
      { blockIndex: 5, scene: "pike", flags: { b6_invoice: true, b6_bag: true }, expect: /Arcade Exit/i },
      // Block 7 Dining & Cellar sub-stages
      { blockIndex: 6, scene: "dining", flags: { b7_maitre: true }, inventory: ["piano_cork", "brie_wheel", "eddie_fur", "apron"], expect: /Assemble Disguise/i },
      { blockIndex: 6, scene: "dining", flags: { b7_maitre: true, b7_disguise: true }, wearingDisguise: false, expect: /Wear Disguise|BACK ON/i },
      { blockIndex: 6, scene: "dining", flags: { b7_maitre: true, b7_disguise: true }, wearingDisguise: true, expect: /Wine List/i },
      { blockIndex: 6, scene: "dining", flags: { b7_maitre: true, b7_disguise: true, b7_list: true }, wearingDisguise: true, expect: /Cellar Door/i },
      { blockIndex: 6, scene: "cellar", flags: { b7_maitre: true, b7_disguise: true, b7_list: true }, expect: /1982/i },
      { blockIndex: 6, scene: "cellar", flags: { b7_rack_open: true }, expect: /Head Sommelier|crowbar/i },
      // Block 8 Niles II sub-stage
      { blockIndex: 7, scene: "niles_cell", flags: { n2_tasted: true }, expect: /Seventy-Two|OUT LOUD/i },
      // Block 9 Space Needle sub-stages
      { blockIndex: 8, scene: "needle", flags: { b9_viewer: true }, expect: /Map Overlay|Pier 54/i },
      { blockIndex: 8, scene: "needle", flags: { b9_viewer: true, sidney_map_done: true }, expect: /Martin/i },
      { blockIndex: 8, scene: "needle", flags: { b9_viewer: true, sidney_map_done: true, b9_martin: true }, expect: /Cork Captain|STEP ASIDE/i },
      // Block 10 Hideout sub-stages
      { blockIndex: 9, scene: "hideout", flags: { b10_key: true }, expect: /Niles/i },
      { blockIndex: 9, scene: "hideout", flags: { b10_key: true, b10_niles: true }, expect: /Broker/i },
    ];

    for (const sc of scenarios) {
      const st = createInitialState();
      st.blockIndex = sc.blockIndex;
      st.scene = sc.scene;
      Object.assign(st.flags, sc.flags);
      if (sc.inventory) st.inventory = sc.inventory;
      if (typeof sc.wearingDisguise === "boolean") st.wearingDisguise = sc.wearingDisguise;
      const res = runBulldog(st, 1);
      const text = [...res.openLines, ...res.reply].map((l) => l.text).join(" ");
      assert.match(text, sc.expect, `Mismatch on block ${sc.blockIndex} (${sc.scene}): ${text}`);
    }
  });

  it("returns distinct End-of-Case KACL gossip blurbs for 0, 1-2, and 3+ calls", () => {
    const b0 = getBulldogEndingBlurb(0);
    const b1 = getBulldogEndingBlurb(1);
    const b4 = getBulldogEndingBlurb(4);
    assert.match(b0, /Public Dignity Intact/i);
    assert.match(b1, /Ratings spiked/i);
    assert.match(b4, /Panic Line/i);
  });
});
