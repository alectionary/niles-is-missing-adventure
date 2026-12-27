import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DISGUISE_PARTS, TIME_BLOCKS, createInitialState, getBlock } from "../src/state.js";
import { getBlockIntroLines, handleInteraction } from "../src/story.js";

function createHarness(choiceStrategy = () => 0) {
  const game = {
    state: createInitialState(),
    audio: { sfx() {}, playTrack() {}, playStinger() {} },
    sidney: { open() {} },
    engine: { setDisguiseVisible() {} },
    endingShown: false,
    lastLines: [],
    lastChoices: null,
    stagedEncounters: [],
    stageEncounter(opts) {
      this.stagedEncounters.push({ scene: this.state.scene, blockIndex: this.state.blockIndex, ...opts });
    },
    say(lines, onDone, choices) {
      this.lastLines = lines;
      this.lastChoices = choices || null;
      if (choices && choices.length) {
        const idx = choiceStrategy(choices, lines, this.state);
        choices[idx].onSelect();
      } else if (onDone) {
        onDone();
      }
    },
    addItem(id) {
      if (!this.state.inventory.includes(id)) this.state.inventory.push(id);
    },
    addBottles(n) {
      this.state.bottles += n;
    },
    addPoints(pts, flag) {
      if (flag && this.state.flags[flag]) return;
      if (flag) this.state.flags[flag] = true;
      this.state.score = Math.min(this.state.maxScore, this.state.score + pts);
    },
    adjustPalate(delta) {
      this.state.palate = Math.max(0, Math.min(100, this.state.palate + delta));
    },
    addNote(note) {
      if (!this.state.notes.includes(note)) this.state.notes.push(note);
    },
    reloadCurrentScene() {},
    travelToScene(sc) {
      this.state.scene = sc;
    },
    advanceBlock() {
      this.state.blockIndex += 1;
      this.state.scene = getBlock(this.state).scene;
    },
    showEnding() {
      this.endingShown = true;
    },
    craftSommelierDisguise() {
      assert.ok(
        DISGUISE_PARTS.every((id) => this.state.inventory.includes(id)),
        `Missing disguise parts: ${JSON.stringify(this.state.inventory)}`
      );
      this.state.flags.b7_disguise = true;
      this.state.wearingDisguise = true;
      this.addItem("sommelier_disguise");
      this.addPoints(30, "b7_disguise_pts");
    },
  };
  const act = (id, verb = "look") => handleInteraction(game, { id, label: id }, verb);
  return { game, act };
}

describe("3-Day Story Progression & Endings", () => {
  it("provides non-empty intro dialogue for every one of the 10 Time Blocks", () => {
    for (const block of TIME_BLOCKS) {
      const lines = getBlockIntroLines(block.id);
      assert.ok(lines.length > 0, `Missing intro lines for ${block.id}`);
    }
  });

  it("completes the full 3-day Standard Ending (<16 bottles) using backup Le Cigare apron with zero softlocks", () => {
    const { game, act } = createHarness();

    // Block 1: Apartment (skip optional shelf bottle)
    act("apt_piano", "look");
    act("apt_martin", "talk");
    act("apt_eddie", "take");
    act("apt_door", "take");
    assert.equal(game.state.blockIndex, 1);

    // Block 2: Lobby (skip optional ficus & crates)
    act("lob_elev", "look");
    act("lob_doorman", "talk");
    act("lob_dock", "take");
    assert.equal(game.state.blockIndex, 2);

    // Block 3: Cafe Nervosa (intentionally skip cafe_apron to test zero-softlock backup apron at Le Cigare Volant!)
    act("cafe_barista", "talk");
    game.state.flags.sidney_handwriting_done = true;
    act("cafe_roz", "talk");
    act("cafe_door", "take");
    assert.equal(game.state.blockIndex, 3);
    assert.equal(game.state.inventory.includes("apron"), false);

    // Block 4: Niles Interlude I
    act("niles_merlot", "sniff");
    act("niles_thermo", "look");
    act("niles_guard", "talk");
    assert.equal(game.state.blockIndex, 4);

    // Block 5: KACL 780 AM
    act("kacl_cart", "take");
    game.state.flags.sidney_audio_done = true;
    act("kacl_roz", "talk");
    assert.equal(game.state.blockIndex, 5);

    // Block 6: Pike Place Market
    act("pike_brie", "take");
    act("pike_daphne", "talk");
    act("pike_exit", "take");
    assert.equal(game.state.blockIndex, 6);

    // Block 7: Le Cigare Volant — grab backup apron here, fur from Eddie, craft disguise!
    act("din_maitre", "talk");
    act("din_apron", "take");
    act("eddie_companion", "take");
    game.craftSommelierDisguise();
    act("din_list", "look");
    act("din_cellar", "take");
    assert.equal(game.state.scene, "cellar");
    act("cel_rack82", "take");
    act("cel_boss", "bonmot");
    assert.equal(game.state.blockIndex, 7);

    // Block 8: Niles Interlude II
    act("niles_merlot", "sniff");
    act("niles_guard", "talk");
    assert.equal(game.state.blockIndex, 8);

    // Block 9: Space Needle
    act("ndl_viewer", "take");
    game.state.flags.sidney_map_done = true;
    act("ndl_martin", "talk");
    act("ndl_captain", "bonmot");
    assert.equal(game.state.blockIndex, 9);

    // Block 10: Pier 54 Waterfront Hideout
    act("hid_table", "take");
    act("hid_niles", "talk");
    act("hid_broker", "bonmot");

    assert.equal(game.endingShown, true);
    assert.equal(game.state.completed, true);
    assert.equal(game.state.bottles, 13, "Mandatory-only path should yield exactly 13 bottles (<16)");
    const thiefLine = game.lastLines.find((l) => l.speaker === "thief");
    assert.match(thiefLine.text, /Please, just take him home/i);
  });

  it("completes the full 3-day Master Vintage Ending (24 bottles, 500/500 score, 100 palate)", () => {
    const { game, act } = createHarness();

    // Block 1 + shelf bottle
    act("apt_piano", "look");
    act("apt_martin", "talk");
    act("apt_eddie", "take");
    act("apt_shelf", "eddie");
    act("apt_shelf", "eddie"); // idempotent check!
    act("apt_door", "take");

    // Block 2 + ficus & crates
    act("lob_dir", "look");
    act("lob_ficus", "eddie");
    act("lob_ficus", "eddie");
    act("lob_elev", "look");
    act("lob_doorman", "talk");
    act("lob_crates", "take");
    act("lob_crates", "take");
    act("lob_dock", "take");

    // Block 3 + apron + corner table
    act("cafe_apron", "take");
    act("cafe_corner", "eddie");
    act("cafe_corner", "eddie");
    act("cafe_barista", "talk");
    game.state.flags.sidney_handwriting_done = true;
    game.addPoints(30, "sidney_hw_pts");
    act("cafe_roz", "talk");
    act("cafe_door", "take");

    // Block 4: Niles I
    act("niles_merlot", "sniff");
    act("niles_thermo", "look");
    act("niles_guard", "talk");

    // Block 5 + poster bottle
    act("kacl_poster", "look");
    act("kacl_poster", "look");
    act("kacl_cart", "take");
    game.state.flags.sidney_audio_done = true;
    game.addPoints(30, "sidney_audio_pts");
    act("kacl_roz", "talk");

    // Block 6 + fish bonmot + brie eddie
    act("pike_fish", "bonmot");
    act("pike_fish", "bonmot");
    act("pike_brie", "take");
    act("pike_brie", "eddie");
    act("pike_brie", "eddie");
    act("pike_daphne", "talk");
    act("pike_exit", "take");

    // Block 7 + Shiraz & Corked racks
    act("din_maitre", "talk");
    act("eddie_companion", "take");
    game.craftSommelierDisguise();
    act("din_list", "look");
    act("din_cellar", "take");
    act("cel_rack1", "take");
    act("cel_rack1", "take");
    act("cel_rack2", "eddie");
    act("cel_rack2", "eddie");
    act("cel_rack82", "take");
    act("cel_boss", "bonmot");

    // Block 8: Niles II
    act("niles_merlot", "sniff");
    act("niles_guard", "talk");

    // Block 9 + Space Needle cooler
    act("ndl_cooler", "take");
    act("ndl_cooler", "take");
    act("ndl_viewer", "take");
    game.state.flags.sidney_map_done = true;
    game.addPoints(35, "sidney_map_pts");
    act("ndl_martin", "talk");
    act("ndl_captain", "bonmot");

    // Block 10 + Hideout stash
    act("hid_stash", "take");
    act("hid_stash", "take");
    act("hid_table", "take");
    act("hid_niles", "talk");
    act("hid_broker", "bonmot");

    assert.equal(game.endingShown, true);
    assert.equal(game.state.bottles, 24, "All mandatory (13) + optional (11) bottles = 24");
    assert.equal(game.state.score, 500);
    assert.equal(game.state.palate, 100);
    assert.equal(game.stagedEncounters.length, 7, "All 7 doorway/ambush encounters visibly stage 3D actors & camera framing");
    const spawnedActorCount = game.stagedEncounters.reduce((sum, e) => sum + (e.actors?.length || 0), 0);
    assert.equal(spawnedActorCount, 6, "Apartment, Lobby, Cafe, KACL (2 thugs), and Pike Place spawn 6 visible encounter actors");
    const thiefLine = game.lastLines.find((l) => l.speaker === "thief");
    assert.match(thiefLine.text, /PAY you to remove him/i);
  });

  it("enforces puzzle gating and docks Palate cleanly on wrong dialogue choices without softlocking", () => {
    // Pick the wrong (last) choice when choices have 2+ options
    let pickWrong = true;
    const { game, act } = createHarness((choices) => (pickWrong && choices.length > 1 ? choices.length - 1 : 0));

    // Cannot grab Eddie's key before Martin tells you, cannot open door before key
    act("apt_eddie", "take");
    assert.equal(game.state.hasEddie, false);
    act("apt_door", "take");
    assert.equal(game.state.blockIndex, 0);

    // Wrong choice on Apartment door docks -5 Palate and stays in Block 1
    act("apt_piano", "look");
    act("apt_martin", "talk");
    act("apt_eddie", "take");
    act("apt_door", "take");
    assert.equal(game.state.palate, 95);
    assert.equal(game.state.blockIndex, 0);

    // Correct choice then succeeds
    pickWrong = false;
    act("apt_door", "take");
    assert.equal(game.state.blockIndex, 1);

    // Cannot read Wine List or enter Cellar without wearing the disguise
    game.state.blockIndex = 6;
    game.state.scene = "dining";
    act("din_list", "look");
    assert.equal(!!game.state.flags.b7_list, false);
    act("din_cellar", "take");
    assert.equal(game.state.scene, "dining");

    // Cannot confront Broker before unlocking Niles
    game.state.blockIndex = 9;
    game.state.scene = "hideout";
    act("hid_niles", "talk");
    assert.equal(!!game.state.flags.b10_niles, false);
    act("hid_broker", "bonmot");
    assert.equal(game.endingShown, false);
  });
});
