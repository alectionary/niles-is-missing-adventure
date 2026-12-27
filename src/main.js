// Main coordinator tying Engine3D, Scenes, Story, SIDNEY Workstation, UI, and Audio together.
import { AudioManager } from "./audio.js";
import { triggerBulldogCall } from "./bulldog.js";
import { Engine3D } from "./engine3d.js";
import { ProloguePlayer } from "./prologue.js";
import { buildScene } from "./scenes.js";
import { SidneyUI } from "./sidney.js";
import {
  DISGUISE_PARTS,
  TIME_BLOCKS,
  buildSaveUrl,
  clearSavedState,
  createInitialState,
  decodeStateFromToken,
  encodeStateToToken,
  getBlock,
  loadSavedState,
  saveGameState,
} from "./state.js";
import { getBlockIntroLines, handleInteraction } from "./story.js";
import { UIController } from "./ui.js";

class NilesAdventureGame {
  constructor() {
    this.state = createInitialState();
    this.audio = new AudioManager();
    this.canvas = document.getElementById("viewport-3d");

    this.ui = new UIController(this);
    this.sidney = new SidneyUI(document.getElementById("sidney-overlay"), this);
    this.prologue = new ProloguePlayer(document.getElementById("prologue-overlay"), this);

    this.engine = new Engine3D(this.canvas, {
      onHover: (hit, x, y) => this.ui.showHover(hit, x, y),
      onHoverMove: (x, y) => this.ui.moveHover(x, y),
      onHotspotClick: (hit, x, y) => {
        this.audio.unlock();
        if (!document.getElementById("dialogue-panel").classList.contains("hidden")) return;
        this.ui.showVerbWheel(hit, x, y);
      },
      onFloorClick: () => {
        this.audio.unlock();
        this.ui.hideVerbWheel();
      },
      onCameraMode: (mode) => this.ui.setCameraModeLabel(mode),
    });

    // Global audio unlock on real user gestures (keep active until AudioContext is running for iOS Safari)
    const unlockUntilRunning = () => {
      this.audio.unlock();
      if (this.audio.ctx && this.audio.ctx.state === "running") {
        window.removeEventListener("touchend", unlockUntilRunning);
        window.removeEventListener("click", unlockUntilRunning);
        window.removeEventListener("keydown", unlockUntilRunning);
      }
    };
    window.addEventListener("touchend", unlockUntilRunning, { passive: true });
    window.addEventListener("click", unlockUntilRunning);
    window.addEventListener("keydown", unlockUntilRunning);

    // Expose debug handle for inspection & automated QA
    window.__NILES_GAME__ = this;

    this._boot();
  }

  _boot() {
    // Load Apartment behind title screen for moody rainy-Seattle 3D backdrop!
    this._mountScene("apartment");
    this.ui.updateHud();

    // Warm up the opening cinematic & Day 1 .STK scripts + lead MP3s so music starts instantly on tap
    this.audio.preloadTrack("tension");
    this.audio.preloadTrack("explore");

    const loop = () => {
      this.engine.update();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    // Check for a bulletproof #save= / ?save= deep-link URL first!
    const urlSaved = decodeStateFromToken(window.location.href);
    if (urlSaved) {
      this.continueGame(urlSaved, "📂 Restored Case File from Deep-Link URL!");
      return;
    }

    const saved = loadSavedState();
    this.ui.showTitleScreen(
      !!saved,
      () => this.startNewGame(true),
      () => this.continueGame(saved),
      () => this.watchPrologueFromTitle()
    );
  }

  watchPrologueFromTitle() {
    const saved = loadSavedState();
    this.prologue.play(() => {
      this._mountScene("apartment");
      this.ui.showTitleScreen(
        !!saved,
        () => this.startNewGame(false),
        () => this.continueGame(saved),
        () => this.watchPrologueFromTitle()
      );
    });
  }

  replayPrologueInGame() {
    const camPos = this.engine.camPos.clone();
    const camYaw = this.engine.camYaw;
    const camPitch = this.engine.camPitch;
    const protPos = this.engine.protagonist ? this.engine.protagonist.position.clone() : null;
    const protRot = this.engine.protagonist ? this.engine.protagonist.rotation.y : null;

    this.prologue.play(() => {
      const curBlock = getBlock(this.state);
      this._mountScene(this.state.scene || curBlock.scene);
      this.engine.camPos.copy(camPos);
      this.engine.camYaw = camYaw;
      this.engine.camPitch = camPitch;
      this.engine.targetCamPos = null;
      if (protPos && this.engine.protagonist) {
        this.engine.protagonist.position.copy(protPos);
        this.engine.protagonist.rotation.y = protRot;
      }
      this.audio.playTrack(curBlock.music);
    });
  }

  startNewGame(playPrologue = true) {
    clearSavedState();
    try {
      if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch {
      // ignore history errors in sandboxed iframes
    }
    this.state = createInitialState();
    this.sidney.hwSelected.clear();
    this.sidney.audioFound.clear();
    this.sidney.mapPins.clear();
    this.audio.unlock();
    if (playPrologue) {
      this.prologue.play(() => this._enterCurrentBlock(true));
    } else {
      this._enterCurrentBlock(true);
    }
  }

  continueGame(saved, customToast) {
    this.state = saved || createInitialState();
    this.audio.unlock();
    const block = getBlock(this.state);
    this._mountScene(this.state.scene || block.scene);
    this.audio.playTrack(block.music);
    this.ui.updateHud();
    this.saveNow(true);
    this.ui.toast(customToast || `Resumed ${block.dayLabel} · ${block.title}`);
  }

  getSaveDeepLink() {
    return buildSaveUrl(this.state, window.location.href);
  }

  loadFromSaveLink(rawInput) {
    const decoded = decodeStateFromToken(rawInput);
    if (!decoded) return false;
    this.continueGame(decoded, "📂 Loaded Case File from Save Link!");
    return true;
  }

  _mountScene(sceneId) {
    this.state.scene = sceneId;
    if (!this.state.unlockedScenes.includes(sceneId) && sceneId !== "niles_cell") {
      this.state.unlockedScenes.push(sceneId);
    }
    const block = getBlock(this.state);
    const built = buildScene(sceneId, this.state);
    this.engine.loadBuiltScene(
      built,
      block.protagonist,
      this.state.hasEddie,
      this.state.wearingDisguise
    );
    this.ui.renderCameraPresets(built.presets || []);
    this.audio.setRainLevel(built.rain === "heavy" ? 0.14 : built.rain ? 0.08 : 0.035);
    this.ui.updateHud();
  }

  reloadCurrentScene() {
    const camPos = this.engine.camPos.clone();
    const camYaw = this.engine.camYaw;
    const camPitch = this.engine.camPitch;
    const protPos = this.engine.protagonist ? this.engine.protagonist.position.clone() : null;
    const protRot = this.engine.protagonist ? this.engine.protagonist.rotation.y : null;

    this._mountScene(this.state.scene);

    this.engine.camPos.copy(camPos);
    this.engine.camYaw = camYaw;
    this.engine.camPitch = camPitch;
    this.engine.targetCamPos = null;
    if (protPos && this.engine.protagonist) {
      this.engine.protagonist.position.copy(protPos);
      this.engine.protagonist.rotation.y = protRot;
    }
  }

  travelToScene(sceneId) {
    this.audio.sfx("click");
    this._mountScene(sceneId);
    this.ui.toast(`Arrived at ${document.getElementById("hud-location").textContent}`);
    this.saveNow();
  }

  _enterCurrentBlock(showCard = true) {
    const block = getBlock(this.state);
    this.state.scene = block.scene;
    this._mountScene(block.scene);
    this.audio.playTrack(block.music);
    this.saveNow();

    const startIntro = () => {
      const intro = getBlockIntroLines(block.id);
      if (intro.length && !this.state.flags[`intro_${block.id}`]) {
        this.state.flags[`intro_${block.id}`] = true;
        this.say(intro);
      }
      this.ui.updateHud();
    };

    if (showCard) {
      this.ui.showTimeBlockCard(block, startIntro);
    } else {
      startIntro();
    }
  }

  advanceBlock() {
    if (this.state.blockIndex < TIME_BLOCKS.length - 1) {
      this.state.blockIndex += 1;
      this.saveNow();
      this._enterCurrentBlock(true);
    }
  }

  executeVerb(hotspot, verb) {
    this.audio.sfx("click");
    const run = () => {
      if (hotspot?.object && ["inspect", "look", "sniff", "talk", "take", "bonmot"].includes(verb)) {
        this.engine.focusHotspotCamera?.(hotspot, verb);
      }
      if (verb === "inspect") {
        this.ui.openClueLoupe(hotspot.id);
        return;
      }
      handleInteraction(this, hotspot, verb);
      this.ui.updateHud();
      this.saveNow();
    };
    if (hotspot.walkPos && this.engine.protagonist) {
      const dx = hotspot.walkPos[0] - this.engine.protagonist.position.x;
      const dz = hotspot.walkPos[1] - this.engine.protagonist.position.z;
      if (Math.hypot(dx, dz) > 0.75) {
        this.engine.walkProtagonistTo(hotspot.walkPos[0], hotspot.walkPos[1], run);
        return;
      }
    }
    run();
  }

  say(lines, onDone, choices = null) {
    this.ui.showDialogue(lines, () => {
      this.ui.updateHud();
      onDone?.();
    }, choices);
  }

  stageEncounter(opts) {
    this.engine.stageEncounter?.(opts);
  }

  addItem(itemId) {
    if (!this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
      this.audio.sfx("points");
      this.ui.updateHud();
    }
  }

  addBottles(n) {
    this.state.bottles += n;
    this.audio.sfx("bottle");
    this.ui.toast(`+${n} Ransom Bottle${n > 1 ? "s" : ""} (Total: ${this.state.bottles})`);
    this.ui.updateHud();
  }

  addPoints(pts, flagId) {
    if (flagId && this.state.flags[flagId]) return;
    if (flagId) this.state.flags[flagId] = true;
    this.state.score = Math.min(this.state.maxScore, this.state.score + pts);
    this.ui.toast(`+${pts} Sierra Points`);
    this.ui.updateHud();
  }

  adjustPalate(delta) {
    this.state.palate = Math.max(0, Math.min(100, this.state.palate + delta));
    if (delta < 0) this.ui.toast(`Niles Palate Rating ${delta}`);
    this.ui.updateHud();
  }

  addNote(entry) {
    if (!this.state.notes.includes(entry)) {
      this.state.notes.push(entry);
    }
  }

  craftSommelierDisguise() {
    const hasAll = DISGUISE_PARTS.every((id) => this.state.inventory.includes(id));
    if (!hasAll || this.state.flags.b7_disguise) return;
    this.state.flags.b7_disguise = true;
    this.state.wearingDisguise = true;
    this.addItem("sommelier_disguise");
    this.addPoints(30, "b7_disguise_pts");
    this.addNote("Assembled the Cork-Sommelier Disguise from Eddie's fur, Brie rind wax, the piano cork, and a service apron. Gabriel Knight would be proud.");
    this.engine.setDisguiseVisible(true);
    this.audio.playStinger("clue");
    this.say([
      L("frasier", "Good heavens… Eddie's fur affixed with triple-crème Brie wax, a piano cork lapel crest, and a pilfered service apron."),
      L("frasier", "I look like a disgraced Lyon vintner—which makes me indistinguishable from the Cork Crew! Now to bluff past the Maître d' and read that Wine List."),
    ]);
    this.saveNow();
  }

  completeSidneyPuzzle(kind) {
    if (kind === "handwriting") {
      this.state.flags.sidney_handwriting_done = true;
      this.addPoints(30, "sidney_hw_pts");
      this.addNote("SIDNEY Handwriting Lab: Confirmed all 3 notes share cork doodles & cheap Merlot blotches—linked to the crossed-out Elliott Bay caterer!");
      this.audio.playStinger("clue");
      this.ui.toast("SIDNEY Match Confirmed! Talk to Roz at Café Nervosa.");
    } else if (kind === "audio") {
      this.state.flags.sidney_audio_done = true;
      this.addPoints(30, "sidney_audio_pts");
      this.addNote("SIDNEY Audio Lab: Isolated Pike Place fish shouts, popping corks, and waterfront foghorns from the anonymous call-in tape.");
      this.audio.playStinger("clue");
      this.ui.toast("SIDNEY Tape Decoded! Return to Roz to go ON AIR.");
    } else if (kind === "map") {
      this.state.flags.sidney_map_done = true;
      this.addPoints(35, "sidney_map_pts");
      this.addNote("SIDNEY Seattle Map Overlay: Triangulated the Cork Flag bearing (245° WSW) directly onto Pier 54 Waterfront Warehouse!");
      this.audio.playStinger("clue");
      this.ui.toast("Pier 54 Locked! Talk to Martin on the Observation Deck.");
    }
    this.ui.updateHud();
    this.saveNow();
  }

  showEnding() {
    this.saveNow();
    this.ui.showEndingScreen(this.state, () => this.startNewGame());
  }

  callBulldog() {
    this.audio.unlock();
    this.ui.hideVerbWheel();
    this.ui.closeDrawer();
    this.sidney.close();
    triggerBulldogCall(this);
  }

  saveNow(syncUrl = false) {
    this.state.elapsedMs = Math.max(0, Date.now() - (this.state.startedAt || Date.now()));
    saveGameState(this.state);
    if (syncUrl) {
      try {
        const token = encodeStateToToken(this.state);
        window.history.replaceState(null, "", `#save=${token}`);
      } catch {
        // ignore if history API is restricted
      }
    }
  }
}

function L(speaker, text) {
  return { speaker, text };
}

window.addEventListener("DOMContentLoaded", () => {
  new NilesAdventureGame();
});
