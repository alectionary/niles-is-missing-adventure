// Gabriel Knight 3 UI: Radial Context Verb Wheel, Dialogue & Verbal Duel panel,
// Inventory & GK3 Disguise Workbench, Travel Map, Case Notebook, and Time-Block Cards.
import { getBulldogEndingBlurb } from "./bulldog.js";
import { CLUE_LOUPES, hasClueLoupe } from "./clues.js";
import { DISGUISE_PARTS, ITEMS, TIME_BLOCKS, formatDuration, getBlock, isBlockReadyToAdvance } from "./state.js";

const VERB_META = {
  look: { icon: "👁️", label: "Look" },
  inspect: { icon: "🔎", label: "Close-Up" },
  talk: { icon: "💬", label: "Talk" },
  take: { icon: "✋", label: "Take / Use" },
  use: { icon: "🧰", label: "Use Item" },
  sniff: { icon: "🍷", label: "Sniff / Taste" },
  bonmot: { icon: "✒️", label: "Bon Mot" },
  eddie: { icon: "🐾", label: "Send Eddie" },
};

const SPEAKER_META = {
  frasier: { name: "Dr. Frasier Crane", badge: "FC", color: "#8c5b34" },
  niles: { name: "Dr. Niles Crane", badge: "NC", color: "#4d5e73" },
  martin: { name: "Martin Crane", badge: "MC", color: "#5e6e4a" },
  eddie: { name: "Eddie", badge: "ED", color: "#7d5432" },
  roz: { name: "Roz Doyle", badge: "RD", color: "#7d2934" },
  daphne: { name: "Daphne Moon", badge: "DM", color: "#365c59" },
  bulldog: { name: 'Bob "Bulldog" Briscoe (KACL 780)', badge: "BB", color: "#9e231c" },
  doorman: { name: "Elliott Bay Doorman", badge: "EB", color: "#283c5c" },
  barista: { name: "Café Nervosa Barista", badge: "CN", color: "#2b4d3a" },
  monger: { name: "Pike Place Fishmonger", badge: "PP", color: "#3b5875" },
  maitre: { name: "Le Cigare Maître d'", badge: "LC", color: "#381c22" },
  guard: { name: "Cork Crew Guard", badge: "CC", color: "#4a322d" },
  thief: { name: "Traumatized Kidnapper", badge: "CC", color: "#4a322d" },
  head_sommelier: { name: "Head Sommelier", badge: "HS", color: "#611724" },
  cork_captain: { name: "Cork Captain", badge: "CP", color: "#2c3f57" },
  broker: { name: "The Broker", badge: "TB", color: "#6e1626" },
  narrator: { name: "Case Log", badge: "★", color: "#7a5f2c" },
};

const SCENE_LABELS = {
  apartment: "Elliott Bay Apartment",
  lobby: "Elliott Bay Lobby & Dock",
  cafe: "Café Nervosa",
  niles_cell: "Holding Cell (Waterfront)",
  kacl: "KACL 780 AM Studio",
  pike: "Pike Place Market",
  dining: "Le Cigare Volant Dining",
  cellar: "Le Cigare Private Cellar",
  needle: "The Space Needle Deck",
  hideout: "Pier 54 Waterfront Hideout",
};

export class UIController {
  constructor(game) {
    this.game = game;
    this.wheelEl = document.getElementById("verb-wheel");
    this.tooltipEl = document.getElementById("hover-tooltip");
    this.dlgEl = document.getElementById("dialogue-panel");
    this.drawerEl = document.getElementById("drawer-overlay");
    this.cardEl = document.getElementById("timeblock-card");
    this.toastEl = document.getElementById("toast-stack");
    this.presetsEl = document.getElementById("camera-presets");
    this.titleEl = document.getElementById("title-screen");
    this.endingEl = document.getElementById("ending-screen");

    this.dlgQueue = [];
    this.dlgIndex = 0;
    this.dlgChoices = null;
    this.dlgDoneCb = null;
    this.wheelOpen = false;
    this.activeDrawer = null;

    this._bindGlobal();
  }

  _bindGlobal() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.hideVerbWheel();
        this.closeDrawer();
        this.game.sidney.close();
      } else if ((e.key === " " || e.key === "Enter") && !this.dlgEl.classList.contains("hidden") && !this._isShowingChoices()) {
        e.preventDefault();
        this.advanceDialogue();
      }
    });
    this.dlgEl.addEventListener("click", (e) => {
      if (e.target.closest(".dlg-choice-btn")) return;
      if (!this._isShowingChoices()) this.advanceDialogue();
    });

    document.getElementById("btn-inventory").addEventListener("click", () => this.toggleDrawer("inventory"));
    document.getElementById("btn-notebook").addEventListener("click", () => this.toggleDrawer("notebook"));
    document.getElementById("btn-map").addEventListener("click", () => this.toggleDrawer("map"));
    document.getElementById("btn-sidney").addEventListener("click", () => {
      this.hideVerbWheel();
      this.closeDrawer();
      this.game.sidney.open();
    });
    document.getElementById("btn-bulldog").addEventListener("click", () => {
      this.game.callBulldog();
    });
    document.getElementById("btn-cam-mode").addEventListener("click", () => {
      this.game.engine.toggleCameraMode();
      this.game.audio.sfx("click");
    });
    document.getElementById("btn-mute").addEventListener("click", () => {
      const muted = this.game.audio.toggleMute();
      document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
    });
    document.getElementById("btn-save").addEventListener("click", () => {
      this.game.saveNow(true);
      this.toggleDrawer("save");
    });
  }

  updateHud() {
    const st = this.game.state;
    const block = getBlock(st);
    document.getElementById("hud-day").textContent = `${block.dayLabel} · ${block.clock}`;
    document.getElementById("hud-location").textContent = SCENE_LABELS[st.scene] || block.title;
    document.getElementById("hud-protagonist").textContent =
      block.protagonist === "niles" ? "NILES CRANE" : st.wearingDisguise ? "FRASIER (DISGUISED)" : "FRASIER CRANE";
    document.getElementById("hud-score").textContent = `${String(st.score).padStart(3, "0")} / ${st.maxScore}`;
    document.getElementById("hud-palate").textContent = `${st.palate}/100`;
    document.getElementById("hud-bottles").textContent = `${st.bottles}`;

    // Selected inventory pill
    const selEl = document.getElementById("selected-item-pill");
    if (st.selectedItem && ITEMS[st.selectedItem]) {
      const it = ITEMS[st.selectedItem];
      selEl.textContent = `Holding: ${it.icon} ${it.name} ✕`;
      selEl.classList.remove("hidden");
      selEl.onclick = () => {
        st.selectedItem = null;
        this.updateHud();
      };
    } else {
      selEl.classList.add("hidden");
    }

    // Time block progress pips
    const pipsEl = document.getElementById("hud-pips");
    pipsEl.innerHTML = block.objectives
      .map((o) => `<span class="pip ${st.flags[o.flag] ? "done" : ""}" title="${o.label}"></span>`)
      .join("");

    // Current next hint chip
    const nextObj = block.objectives.find((o) => !st.flags[o.flag]);
    document.getElementById("hud-objective").textContent = nextObj
      ? `Lead: ${nextObj.label}`
      : isBlockReadyToAdvance(st)
        ? "All leads complete!"
        : "Investigate Seattle";

    // Highlight SIDNEY button when relevant puzzle awaits
    const sidBtn = document.getElementById("btn-sidney");
    const needsSidney =
      (st.blockIndex === 2 && st.flags.b3_napkin && !st.flags.sidney_handwriting_done) ||
      (st.blockIndex === 4 && st.flags.b5_letter && !st.flags.sidney_audio_done) ||
      (st.blockIndex === 8 && st.flags.b9_viewer && !st.flags.sidney_map_done);
    sidBtn.classList.toggle("pulse-gold", needsSidney);
  }

  setCameraModeLabel(mode) {
    const btn = document.getElementById("btn-cam-mode");
    btn.textContent = mode === "free" ? "🎥 Free (C)" : "🎥 Orbit (C)";
  }

  renderCameraPresets(presets) {
    this.presetsEl.innerHTML = "";
    (presets || []).forEach((p, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset-btn";
      b.textContent = `${idx + 1}. ${p.label}`;
      b.addEventListener("click", () => {
        this.tooltipEl.classList.add("hidden");
        this.game.audio.sfx("click");
        this.game.engine.applyCameraPreset(p.pos, p.look);
      });
      this.presetsEl.appendChild(b);
    });

    // GK3 Optical Zoom In / Zoom Out buttons
    for (const [label, delta, title] of [
      ["🔍+", -6, "Zoom Camera In (Z)"],
      ["🔍−", 6, "Zoom Camera Out (X)"],
    ]) {
      const zb = document.createElement("button");
      zb.type = "button";
      zb.className = "preset-btn zoom-btn";
      zb.textContent = label;
      zb.title = title;
      zb.addEventListener("click", () => {
        this.tooltipEl.classList.add("hidden");
        this.game.audio.sfx("click");
        this.game.engine.adjustZoom(delta);
      });
      this.presetsEl.appendChild(zb);
    }
  }

  showHover(hotspot, x, y) {
    if (!hotspot || this.wheelOpen || !this.dlgEl.classList.contains("hidden")) {
      this.tooltipEl.classList.add("hidden");
      return;
    }
    this.tooltipEl.textContent = hotspot.label;
    this.tooltipEl.classList.remove("hidden");
    this.moveHover(x, y);
  }

  moveHover(x, y) {
    if (this.tooltipEl.classList.contains("hidden")) return;
    this.tooltipEl.style.left = `${Math.min(window.innerWidth - 220, x + 16)}px`;
    this.tooltipEl.style.top = `${Math.max(64, y - 34)}px`;
  }

  showVerbWheel(hotspot, x, y) {
    this.tooltipEl.classList.add("hidden");
    this.closeDrawer();
    this.game.audio.sfx("wheel");

    const st = this.game.state;
    const block = getBlock(st);
    const verbs = [...(hotspot.verbs || ["look"])].filter((v) => {
      if (v === "eddie") return st.hasEddie && block.protagonist === "frasier";
      if (v === "use") return !!st.selectedItem;
      return true;
    });
    if (hasClueLoupe(hotspot.id) && !verbs.includes("inspect")) {
      verbs.splice(1, 0, "inspect");
    }
    if (st.selectedItem && !verbs.includes("use")) {
      verbs.push("use");
    }

    const compact = window.innerWidth < 540;
    const r = compact ? 64 : 74;
    const padX = compact ? 42 : 48;
    const padTop = compact ? 114 : 86;
    const padBot = compact ? 92 : 76;
    const cx = Math.max(r + padX, Math.min(window.innerWidth - r - padX, x));
    const cy = Math.max(r + padTop, Math.min(window.innerHeight - r - padBot, y));

    this.wheelEl.style.left = `${cx}px`;
    this.wheelEl.style.top = `${cy}px`;
    this.wheelEl.innerHTML = `<div class="wheel-center">${hotspot.label}</div>`;

    verbs.forEach((verb, i) => {
      const angle = (i / verbs.length) * Math.PI * 2 - Math.PI / 2;
      const vx = Math.cos(angle) * r;
      const vy = Math.sin(angle) * r;
      const meta = VERB_META[verb] || { icon: "•", label: verb };
      const label = verb === "use" && st.selectedItem && ITEMS[st.selectedItem]
        ? `Use ${ITEMS[st.selectedItem].name.split(" ")[0]}`
        : meta.label;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wheel-btn";
      btn.style.transform = `translate(${Math.round(vx)}px, ${Math.round(vy)}px)`;
      btn.innerHTML = `<span class="w-ico">${meta.icon}</span><span class="w-lbl">${label}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.hideVerbWheel();
        this.game.executeVerb(hotspot, verb);
      });
      this.wheelEl.appendChild(btn);
    });

    this.wheelEl.classList.remove("hidden");
    this.wheelOpen = true;
  }

  hideVerbWheel() {
    this.wheelEl.classList.add("hidden");
    this.wheelOpen = false;
  }

  showDialogue(lines, onDone, choices = null) {
    this.hideVerbWheel();
    this.dlgQueue = Array.isArray(lines) ? lines : [lines];
    this.dlgIndex = 0;
    this.dlgChoices = choices;
    this.dlgDoneCb = onDone || null;
    this.dlgEl.classList.remove("hidden");
    this._renderDialogueLine();
  }

  _isShowingChoices() {
    return (
      Array.isArray(this.dlgChoices) &&
      this.dlgChoices.length > 0 &&
      this.dlgIndex >= this.dlgQueue.length - 1
    );
  }

  _renderDialogueLine() {
    const line = this.dlgQueue[this.dlgIndex];
    if (!line) {
      this.closeDialogue();
      return;
    }
    const meta = SPEAKER_META[line.speaker] || SPEAKER_META.narrator;
    this.game.engine.setTalkingActor(line.speaker);

    const isLast = this.dlgIndex >= this.dlgQueue.length - 1;
    const showChoices = isLast && this.dlgChoices && this.dlgChoices.length > 0;

    this.dlgEl.innerHTML = `
      <div class="dlg-box">
        <div class="dlg-portrait" style="background:${meta.color}">
          <span>${meta.badge}</span>
        </div>
        <div class="dlg-content">
          <div class="dlg-speaker">${line.name || meta.name}</div>
          <p class="dlg-text">${line.text}</p>
          ${showChoices
            ? `<div class="dlg-choices">
                ${this.dlgChoices.map((c, idx) => `<button type="button" class="dlg-choice-btn" data-cidx="${idx}">${c.label}</button>`).join("")}
               </div>`
            : `<div class="dlg-next">Click or press Space to continue ▸</div>`
          }
        </div>
      </div>
    `;

    if (showChoices) {
      this.dlgEl.querySelectorAll(".dlg-choice-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const choice = this.dlgChoices[Number(b.dataset.cidx)];
          this.game.audio.sfx("click");
          this.dlgChoices = null;
          this.closeDialogue(false);
          choice.onSelect?.();
        });
      });
    }
  }

  advanceDialogue() {
    if (this.dlgEl.classList.contains("hidden")) return;
    this.game.audio.sfx("click");
    this.dlgIndex++;
    if (this.dlgIndex >= this.dlgQueue.length) {
      this.closeDialogue(true);
    } else {
      this._renderDialogueLine();
    }
  }

  closeDialogue(runDone = true) {
    this.dlgEl.classList.add("hidden");
    this.game.engine.setTalkingActor(null);
    this.game.engine.restoreZoomCamera?.();
    const cb = this.dlgDoneCb;
    this.dlgDoneCb = null;
    this.dlgQueue = [];
    this.dlgChoices = null;
    if (runDone && cb) cb();
  }

  toggleDrawer(kind) {
    this.hideVerbWheel();
    this.game.audio.sfx("click");
    if (this.activeDrawer === kind) {
      this.closeDrawer();
      return;
    }
    this.activeDrawer = kind;
    this.drawerEl.classList.remove("hidden");
    if (kind === "inventory") this._renderInventory();
    else if (kind === "notebook") this._renderNotebook();
    else if (kind === "map") this._renderTravelMap();
    else if (kind === "save") this._renderSaveDrawer();
  }

  openClueLoupe(hotspotId) {
    const clue = CLUE_LOUPES[hotspotId];
    if (!clue) return;
    this.hideVerbWheel();
    this.activeDrawer = "clue";
    this.drawerEl.classList.remove("hidden");

    const st = this.game.state;
    const render = (activeMsg = "Click any red forensic pin above to inspect the physical evidence closely.") => {
      const inspectedCount = clue.points.filter((pt) => st.flags[`loupe_${clue.id}_${pt.id}`]).length;
      this.drawerEl.innerHTML = `
        <div class="drawer-panel">
          <div class="drawer-head">
            <h3>🔎 Close-Up Inspection · ${clue.title}</h3>
            <button type="button" class="drawer-close">✕</button>
          </div>
          <p class="drawer-sub">${clue.subtitle} (${inspectedCount}/${clue.points.length} details logged)</p>
          <div class="clue-loupe-board clue-style-${clue.visualStyle}">
            <div class="clue-excerpt">${clue.excerpt}</div>
            ${clue.points.map((pt) => {
              const done = !!st.flags[`loupe_${clue.id}_${pt.id}`];
              return `<button type="button" class="clue-pin ${done ? "inspected" : ""}" data-pid="${pt.id}" style="left:${pt.x}%;top:${pt.y}%">${done ? "✓" : "🔎"} ${pt.label}</button>`;
            }).join("")}
          </div>
          <div class="clue-readout">${activeMsg}</div>
        </div>
      `;

      this.drawerEl.querySelector(".drawer-close").addEventListener("click", () => this.closeDrawer());
      this.drawerEl.querySelectorAll(".clue-pin").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pt = clue.points.find((p) => p.id === btn.dataset.pid);
          if (!pt) return;
          const flag = `loupe_${clue.id}_${pt.id}`;
          if (!st.flags[flag]) {
            st.flags[flag] = true;
            this.game.addNote(pt.note);
            this.game.audio.sfx("points");
            this.toast(`Logged forensic detail: ${pt.label}`);
            this.game.saveNow();
          } else {
            this.game.audio.sfx("click");
          }
          render(pt.comment);
        });
      });
    };
    render();
  }

  closeDrawer() {
    const wasClue = this.activeDrawer === "clue";
    this.activeDrawer = null;
    this.drawerEl.classList.add("hidden");
    if (wasClue) {
      this.game.engine.restoreZoomCamera?.();
    }
  }

  _renderInventory() {
    const st = this.game.state;
    const hasAllDisguise = DISGUISE_PARTS.every((id) => st.inventory.includes(id));
    const crafted = !!st.flags.b7_disguise;

    this.drawerEl.innerHTML = `
      <div class="drawer-panel">
        <div class="drawer-head">
          <h3>Frasier's Attaché &amp; Evidence</h3>
          <button type="button" class="drawer-close">✕</button>
        </div>
        <p class="drawer-sub">Click an item to hold it for <strong>Use Item</strong> on the 3D Context Verb Wheel.</p>
        <div class="inv-grid">
          ${st.inventory.map((id) => {
            const it = ITEMS[id];
            if (!it) return "";
            const sel = st.selectedItem === id;
            return `
              <button type="button" class="inv-card ${sel ? "selected" : ""}" data-item="${id}">
                <span class="inv-ico">${it.icon}</span>
                <strong>${it.name}</strong>
                <small>${it.desc}</small>
              </button>
            `;
          }).join("")}
        </div>
        <div class="craft-bar">
          <div>
            <strong>GK3 Disguise Workbench · Cork-Sommelier Kit</strong>
            <p class="craft-parts">
              ${DISGUISE_PARTS.map((p) => {
                const have = st.inventory.includes(p) || crafted;
                return `<span class="${have ? "have" : ""}">${have ? "✓" : "○"} ${ITEMS[p].name}</span>`;
              }).join(" · ")}
            </p>
          </div>
          ${crafted
            ? `<button type="button" class="gold-btn" id="toggle-disguise-btn">${st.wearingDisguise ? "Remove Disguise" : "Wear Disguise"}</button>`
            : `<button type="button" class="gold-btn" id="craft-disguise-btn" ${hasAllDisguise ? "" : "disabled"}>Assemble Disguise</button>`
          }
        </div>
      </div>
    `;

    this.drawerEl.querySelector(".drawer-close").addEventListener("click", () => this.closeDrawer());
    this.drawerEl.querySelectorAll(".inv-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.item;
        st.selectedItem = st.selectedItem === id ? null : id;
        this.game.audio.sfx("click");
        this.updateHud();
        this._renderInventory();
      });
    });

    const craftBtn = this.drawerEl.querySelector("#craft-disguise-btn");
    if (craftBtn) {
      craftBtn.addEventListener("click", () => {
        this.closeDrawer();
        this.game.craftSommelierDisguise();
      });
    }
    const togBtn = this.drawerEl.querySelector("#toggle-disguise-btn");
    if (togBtn) {
      togBtn.addEventListener("click", () => {
        st.wearingDisguise = !st.wearingDisguise;
        this.game.engine.setDisguiseVisible(st.wearingDisguise);
        this.updateHud();
        this._renderInventory();
        this.toast(st.wearingDisguise ? "Frasier dons the Eddie-fur Cork-Sommelier disguise." : "Frasier peels off the Brie wax goatee.");
      });
    }
  }

  _renderNotebook() {
    const st = this.game.state;
    const block = getBlock(st);
    this.drawerEl.innerHTML = `
      <div class="drawer-panel">
        <div class="drawer-head">
          <h3>Case Notebook · ${block.dayLabel}</h3>
          <button type="button" class="drawer-close">✕</button>
        </div>
        <div class="notebook-cols">
          <div>
            <h4>Current Time Block (${block.clock})</h4>
            <ul class="obj-list">
              ${block.objectives.map((o) => `
                <li class="${st.flags[o.flag] ? "done" : ""}">
                  <span>${st.flags[o.flag] ? "✓" : "○"}</span> ${o.label}
                </li>
              `).join("")}
            </ul>
            <div class="bottle-callout">
              <strong>Ransom Bottles Collected: ${st.bottles}</strong>
              <p>Collect 16+ bottles (including hidden Eddie sniffs) for the Master Vintage Ending.</p>
            </div>
          </div>
          <div>
            <h4>Frasier's Journal Entries</h4>
            <ul class="journal-list">
              ${st.notes.slice().reverse().map((n) => `<li>${n}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
    this.drawerEl.querySelector(".drawer-close").addEventListener("click", () => this.closeDrawer());
  }

  _renderTravelMap() {
    const st = this.game.state;
    const block = getBlock(st);
    const lockedToNiles = block.protagonist === "niles";

    this.drawerEl.innerHTML = `
      <div class="drawer-panel">
        <div class="drawer-head">
          <h3>Seattle Travel Map</h3>
          <button type="button" class="drawer-close">✕</button>
        </div>
        ${lockedToNiles
          ? `<p class="drawer-sub">Niles is currently mid-flight in his holding cell and refuses to leave until he finishes lecturing his captors.</p>`
          : `<p class="drawer-sub">Travel between unlocked Seattle landmarks (great for sending Eddie to sniff missed ransom bottles!):</p>
             <div class="travel-grid">
               ${st.unlockedScenes.map((sc) => `
                 <button type="button" class="travel-btn ${st.scene === sc ? "current" : ""}" data-sc="${sc}">
                   <strong>${SCENE_LABELS[sc] || sc}</strong>
                   <span>${st.scene === sc ? "Current Location" : "Travel Here ▸"}</span>
                 </button>
               `).join("")}
             </div>`
        }
      </div>
    `;
    this.drawerEl.querySelector(".drawer-close").addEventListener("click", () => this.closeDrawer());
    this.drawerEl.querySelectorAll(".travel-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sc = btn.dataset.sc;
        this.closeDrawer();
        if (sc !== st.scene) this.game.travelToScene(sc);
      });
    });
  }

  showTimeBlockCard(block, onContinue) {
    this.hideVerbWheel();
    this.closeDrawer();
    this.game.audio.playStinger("timeblock");
    this.cardEl.innerHTML = `
      <div class="tb-card">
        <p class="tb-day">${block.dayLabel}</p>
        <p class="tb-clock">${block.clock}</p>
        <h2>${block.title}</h2>
        <p class="tb-sub">${block.subtitle}</p>
        <p class="tb-protag">Protagonist: <strong>${block.protagonist === "niles" ? "Dr. Niles Crane" : "Dr. Frasier Crane"}</strong></p>
        <button type="button" class="gold-btn" id="tb-go-btn">Begin Time Block ▸</button>
      </div>
    `;
    this.cardEl.classList.remove("hidden");
    this.cardEl.querySelector("#tb-go-btn").addEventListener("click", () => {
      this.cardEl.classList.add("hidden");
      this.game.audio.sfx("click");
      onContinue?.();
    });
  }

  _renderSaveDrawer() {
    const st = this.game.state;
    const block = getBlock(st);
    const saveUrl = this.game.getSaveDeepLink();
    const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

    this.drawerEl.innerHTML = `
      <div class="drawer-panel">
        <div class="drawer-head">
          <h3>💾 Save &amp; Transfer Case File</h3>
          <button type="button" class="drawer-close">✕</button>
        </div>
        <p class="drawer-sub">
          Saved to this browser <strong>and synced to your page URL</strong> (${block.dayLabel} · ${block.title} · ${st.score} pts · ${st.bottles} bottles).
          Bookmark, text, or AirDrop this deep-link to resume on any Mac, PC, or iPhone!
        </p>

        <div class="save-section">
          <label for="save-url-box" class="save-label">Your Deep-Link Save URL</label>
          <textarea id="save-url-box" class="save-textarea" rows="3" readonly>${saveUrl}</textarea>
          <div class="save-btn-row">
            <button type="button" class="gold-btn" id="btn-copy-save">📋 Copy Save Link</button>
            ${canShare ? `<button type="button" class="ghost-btn" id="btn-share-save">📤 Share / AirDrop</button>` : ""}
          </div>
        </div>

        <div class="save-section save-restore">
          <label for="load-url-box" class="save-label">Restore From Another Device (Paste Save Link or Code)</label>
          <textarea id="load-url-box" class="save-textarea" rows="2" placeholder="Paste any #save=... link or code here"></textarea>
          <div class="save-btn-row">
            <button type="button" class="ghost-btn" id="btn-load-save">📥 Load Case File ▸</button>
            <button type="button" class="ghost-btn" id="btn-watch-prologue">🎬 Replay Opening Prologue</button>
          </div>
          <div id="load-save-err" class="save-err"></div>
        </div>
      </div>
    `;

    this.drawerEl.querySelector(".drawer-close").addEventListener("click", () => this.closeDrawer());
    const urlBox = this.drawerEl.querySelector("#save-url-box");
    urlBox.addEventListener("focus", () => urlBox.select());
    urlBox.addEventListener("click", () => urlBox.select());

    this.drawerEl.querySelector("#btn-copy-save").addEventListener("click", async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(saveUrl);
        } else {
          urlBox.select();
          document.execCommand("copy");
        }
        this.game.audio.sfx("points");
        this.toast("Deep-link save URL copied! Paste anywhere to resume.");
      } catch {
        urlBox.select();
        this.toast("Select and copy the save URL above.");
      }
    });

    const shareBtn = this.drawerEl.querySelector("#btn-share-save");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        try {
          await navigator.share({
            title: `Niles is Missing — ${block.title}`,
            text: `Resume Niles is Missing (${block.dayLabel}, ${st.score} pts, ${st.bottles} bottles):`,
            url: saveUrl,
          });
        } catch {
          // user cancelled share sheet
        }
      });
    }

    this.drawerEl.querySelector("#btn-load-save").addEventListener("click", () => {
      const raw = this.drawerEl.querySelector("#load-url-box").value;
      const errEl = this.drawerEl.querySelector("#load-save-err");
      if (this.game.loadFromSaveLink(raw)) {
        this.closeDrawer();
      } else {
        this.game.audio.sfx("error");
        errEl.textContent = "Could not decode that save link—make sure the full #save=... URL or code was pasted.";
      }
    });

    this.drawerEl.querySelector("#btn-watch-prologue").addEventListener("click", () => {
      this.closeDrawer();
      this.game.replayPrologueInGame();
    });
  }

  showTitleScreen(hasSave, onNew, onContinue, onPrologue) {
    this.titleEl.innerHTML = `
      <div class="title-card">
        <p class="sierra-kicker">CRANE &amp; CRANE INTERACTIVE · SEATTLE 1999</p>
        <h1>Niles is Missing</h1>
        <p class="title-sub">Frasier: Niles in Peril · A 3D Time-Block Mystery Adventure</p>
        <p class="title-blurb">
          Niles has been carried off by Seattle's most theatrical wine thieves. Over three rainy days,
          roam low-poly 3D landmarks, interrogate suspects, decode clues on KACL-780's SIDNEY terminal,
          and assemble the ransom before Frasier analyzes the situation to death.
        </p>
        <div class="title-actions">
          ${hasSave ? `<button type="button" class="gold-btn" id="btn-continue-game">Continue Investigation ▸</button>` : ""}
          <button type="button" class="${hasSave ? "ghost-btn" : "gold-btn"}" id="btn-new-game">Begin New 3-Day Case</button>
          <button type="button" class="ghost-btn" id="btn-title-prologue">🎬 Watch Prologue</button>
        </div>
        <div class="title-controls-mini">
          <span><strong>Click / Tap</strong> objects for Verb Wheel</span>
          <span><strong>Click / Tap floor</strong> to walk</span>
          <span><strong>Drag</strong> GK3 glide (turn &amp; forward/back)</span>
          <span><strong>Right-Drag / 2-Finger</strong> pitch &amp; strafe</span>
        </div>
      </div>
    `;
    this.titleEl.classList.remove("hidden");
    this.titleEl.querySelector("#btn-new-game").addEventListener("click", () => {
      this.titleEl.classList.add("hidden");
      onNew();
    });
    const cont = this.titleEl.querySelector("#btn-continue-game");
    if (cont) {
      cont.addEventListener("click", () => {
        this.titleEl.classList.add("hidden");
        onContinue();
      });
    }
    const proBtn = this.titleEl.querySelector("#btn-title-prologue");
    if (proBtn && onPrologue) {
      proBtn.addEventListener("click", () => {
        this.titleEl.classList.add("hidden");
        onPrologue();
      });
    }
  }

  showEndingScreen(state, onReplay) {
    const rich = state.bottles >= 16;
    const elapsed = formatDuration(state.elapsedMs || (Date.now() - state.startedAt));
    this.endingEl.innerHTML = `
      <div class="ending-card">
        <p class="sierra-kicker">CASE CLOSED · THURSDAY 2:00 PM</p>
        <h2>${rich ? "Niles Is Home — Paid to Leave in Quiet" : "Niles Is Home — They Begged"}</h2>
        <p class="ending-quote">"I was never in peril, Frasier. They were."</p>
        <div class="ending-stats">
          <div><span>Sierra Score</span><strong>${state.score} / ${state.maxScore}</strong></div>
          <div><span>Niles Palate Rating</span><strong>${state.palate} / 100</strong></div>
          <div><span>Ransom Bottles</span><strong>${state.bottles} ${rich ? "(Master Vintage!)" : "(Standard)"}</strong></div>
          <div><span>Investigation Time</span><strong>${elapsed}</strong></div>
        </div>
        <p class="ending-epilogue">
          ${rich
            ? "Having recovered a staggering cellar's worth of vintage bottles—and witnessing Niles break The Broker's spirit on the second pour—The Cork Crew surrendered the entire ransom and paid Frasier an additional stipend simply to remove Niles from Pier 54 in silence."
            : "The Cork Crew surrendered unconditionally after forty-eight hours of unsolicited tannin lectures. Martin immediately called a cab because Eddie missed the chair. (Tip: Recover 16+ bottles via Eddie's hidden sniffs for the Master Vintage Ending!)"
          }
        </p>
        <p class="ending-epilogue" style="color: var(--brass); font-size: 0.85rem;">
          📻 ${getBulldogEndingBlurb(state.bulldogCalls || 0)}
        </p>
        <div class="ending-credits">
          <span>FRASIER · NILES · MARTIN · EDDIE · ROZ · DAPHNE · BULLDOG</span>
          <span>Crane &amp; Crane Interactive · Seattle, WA</span>
        </div>
        <div class="title-actions">
          <button type="button" class="gold-btn" id="btn-replay-game">Play Again From Tuesday</button>
          <button type="button" class="ghost-btn" id="btn-explore-seattle">Keep Roaming Seattle</button>
        </div>
      </div>
    `;
    this.endingEl.classList.remove("hidden");
    this.endingEl.querySelector("#btn-replay-game").addEventListener("click", () => {
      this.endingEl.classList.add("hidden");
      onReplay();
    });
    this.endingEl.querySelector("#btn-explore-seattle").addEventListener("click", () => {
      this.endingEl.classList.add("hidden");
    });
  }

  toast(msg) {
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    this.toastEl.appendChild(el);
    setTimeout(() => el.classList.add("show"), 16);
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 350);
    }, 3400);
  }
}
