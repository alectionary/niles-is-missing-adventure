// Skippable 1999 Gabriel Knight 3-Style Auto-Playing Painted Graphic Novel Cinematic
// ("The Abduction of the Fancy One")
// Auto-plays 9 custom-painted gouache shots inside a single 100dvh viewport (zero scrolling,
// zero forced clicking), combining subtle Ken Burns film motion with timed 1999 GK3 cream
// oval speech bubbles, understated narration boxes, synced .STK noir audio, and Pause/Skip controls.

export const PROLOGUE_SCENES = [
  {
    id: "p1_skyline",
    sceneNumber: 1,
    kicker: "PROLOGUE · SCENE I OF IX",
    title: "Rain Over Elliott Bay",
    aspect: "16 / 9",
    ratioClass: "gn-ratio-16x9",
    image: "assets/prologue/p1_skyline.jpg",
    alt: "Rainy Seattle waterfront outside Le Cigare Volant with the Space Needle glowing in the storm",
    motion: "kb-zoom-in",
    durationMs: 5600,
    sfx: "chime",
    midSfxAtMs: 1200,
    midSfx: "thunder",
    captions: [
      {
        id: "cap_1a_time",
        showAtMs: 250,
        style: "left: 2.5%; top: 4.5%;",
        text: "Seattle · Monday Night, 11:42 PM",
        compact: true,
      },
      {
        id: "cap_1a_story",
        showAtMs: 1100,
        style: "left: 2.5%; bottom: 5%; max-width: 47%;",
        text: "Rain sheets across Elliott Bay outside Le Cigare Volant—just as an unlikely conspiracy steps out of the mist.",
      },
    ],
    bubbles: [],
  },
  {
    id: "p1_ambush",
    sceneNumber: 2,
    kicker: "PROLOGUE · SCENE II OF IX",
    title: "Out of the Mist",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p1_ambush.jpg",
    alt: "Dr. Niles Crane under his burgundy umbrella as three trench-coated figures in cork hats emerge from a rainy alley",
    motion: "kb-pan-right",
    durationMs: 6200,
    sfx: null,
    captions: [],
    bubbles: [
      {
        id: "bub_1b_thug",
        showAtMs: 450,
        speaker: "Cork Crew Thug",
        style: "right: 3.5%; top: 4%; max-width: 53%;",
        tail: "down-center",
        text: "“Evening, Dr. Crane. The Boss wants a word.”",
      },
      {
        id: "bub_1b_niles",
        showAtMs: 2600,
        speaker: "Niles Crane",
        style: "left: 3%; bottom: 4%; max-width: 52%;",
        tail: "up-center",
        text: "“Excuse me—are those novelty wine-cork hats?”",
      },
    ],
  },
  {
    id: "p1_confrontation",
    sceneNumber: 3,
    kicker: "PROLOGUE · SCENE III OF IX",
    title: "The Abduction of ‘The Fancy One’",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p1_confrontation.jpg",
    alt: "Niles drops his umbrella as the waxed-moustache Head Sommelier in a burgundy coat and wine-cork top hat leans in",
    motion: "kb-zoom-in",
    durationMs: 6600,
    sfx: null,
    midSfxAtMs: 2600,
    midSfx: "cork",
    captions: [],
    bubbles: [
      {
        id: "bub_1c_niles",
        showAtMs: 400,
        speaker: "Niles Crane",
        style: "left: 3%; top: 3%; max-width: 50%;",
        tail: "down-center",
        text: "“I must insist you step away from my Burberry—”",
      },
      {
        id: "bub_1c_boss",
        showAtMs: 2600,
        speaker: "Head Sommelier",
        style: "right: 3%; bottom: 3.5%; max-width: 56%;",
        tail: "up-left",
        text: "“Eight cases of Grand Cru, Doctor—or ‘The Fancy One’ stays on ice.”",
      },
    ],
  },
  {
    id: "p2_breakin",
    sceneNumber: 4,
    kicker: "PROLOGUE · SCENE IV OF IX",
    title: "Unit 1901 · 3:14 AM",
    aspect: "16 / 9",
    ratioClass: "gn-ratio-16x9",
    image: "assets/prologue/p2_breakin.jpg",
    alt: "Moonlit penthouse living room overlooking the Space Needle as a cork-hatted intruder leans into Frasier's Steinway grand piano",
    motion: "kb-pan-right",
    durationMs: 6000,
    sfx: null,
    captions: [
      {
        id: "cap_2a_time",
        showAtMs: 300,
        style: "left: 2.5%; top: 4.5%; max-width: 42%;",
        text: "Tuesday, 3:14 AM · Elliott Bay Towers, Unit 1901. While Frasier sleeps down the hall, an intruder slips straight to his Steinway…",
      },
    ],
    bubbles: [
      {
        id: "bub_2a_burglar",
        showAtMs: 2200,
        speaker: "Cork Crew Intruder",
        style: "right: 2.5%; top: 4.5%; max-width: 38%;",
        tail: "down-left",
        text: "“Boss says leave our calling card right on middle C.”",
      },
    ],
  },
  {
    id: "p2_piano_cork",
    sceneNumber: 5,
    kicker: "PROLOGUE · SCENE V OF IX",
    title: "The Ransom in the Strings",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p2_piano_cork.jpg",
    alt: "Close-up of a red-wine-stained cork wedged into the golden Steinway harp strings beside a Merlot-ringed ransom note",
    motion: "kb-zoom-in",
    durationMs: 5200,
    sfx: "cork",
    captions: [
      {
        id: "cap_2b_cork",
        showAtMs: 400,
        style: "left: 4%; top: 4%; max-width: 78%;",
        text: "A cheap wine cork wedged into middle C—beside a hastily folded note ringed with cheap Merlot.",
      },
    ],
    bubbles: [],
  },
  {
    id: "p2_eddie_key",
    sceneNumber: 6,
    kicker: "PROLOGUE · SCENE VI OF IX",
    title: "The Deadbolt & The Witness",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p2_eddie_key.jpg",
    alt: "Eddie the Jack Russell terrier sitting calmly on the Persian rug beside brass spare keys in front of the deadbolted mahogany door",
    motion: "kb-pan-left",
    durationMs: 5600,
    sfx: "door",
    midSfxAtMs: 2400,
    midSfx: "bark",
    captions: [
      {
        id: "cap_2c_eddie",
        showAtMs: 350,
        style: "left: 3.5%; top: 4%; max-width: 68%;",
        text: "The brass deadbolt slides shut from outside. The lone witness guards Martin’s spare key—and offers zero commentary.",
      },
    ],
    bubbles: [
      {
        id: "bub_2c_eddie",
        showAtMs: 2400,
        speaker: "Eddie",
        style: "left: 48%; top: 52%; max-width: 24%;",
        tail: "left",
        text: "“…arf.”",
      },
    ],
  },
  {
    id: "p3_cellar_pour",
    sceneNumber: 7,
    kicker: "PROLOGUE · SCENE VII OF IX",
    title: "Meanwhile · An Undisclosed Cellar",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p3_cellar_pour.jpg",
    alt: "In a damp brick waterfront cellar, a nervous trench-coated guard slides a glass of red wine under iron bars to an immaculate Niles Crane",
    motion: "kb-pan-right",
    durationMs: 5400,
    sfx: "bottle",
    captions: [
      {
        id: "cap_3a_where",
        showAtMs: 250,
        style: "left: 3%; top: 3.5%;",
        text: "Meanwhile · An undisclosed waterfront cellar",
        compact: true,
      },
    ],
    bubbles: [
      {
        id: "bub_3a_guard",
        showAtMs: 1200,
        speaker: "Cellar Guard",
        style: "left: 3.5%; top: 21%; max-width: 52%;",
        tail: "down-center",
        text: "“House red. Boss says keep the hostage happy, fancy-pants.”",
      },
    ],
  },
  {
    id: "p3_niles_critique",
    sceneNumber: 8,
    kicker: "PROLOGUE · SCENE VIII OF IX",
    title: "The First Pour",
    aspect: "4 / 3",
    ratioClass: "gn-ratio-4x3",
    image: "assets/prologue/p3_niles_critique.jpg",
    alt: "Niles swirls the glass with profound disdain while the exhausted cork-hatted guard rubs his forehead behind the bars",
    motion: "kb-zoom-out",
    durationMs: 6800,
    sfx: null,
    midSfxAtMs: 450,
    midSfx: "chime",
    captions: [],
    bubbles: [
      {
        id: "bub_3b_niles",
        showAtMs: 400,
        speaker: "Niles Crane",
        style: "left: 3%; bottom: 3.5%; max-width: 60%;",
        tail: "up-center",
        text: "“Served lukewarm in a smudged glass?! Sit down, my dear man—you’ve bruised the bouquet!”",
      },
      {
        id: "bub_3b_guard",
        showAtMs: 3200,
        speaker: "Cellar Guard",
        style: "right: 3%; top: 3.5%; max-width: 44%;",
        tail: "down-center",
        text: "“Oh boy… it’s gonna be a long week.”",
      },
    ],
  },
  {
    id: "p3_morning_frasier",
    sceneNumber: 9,
    kicker: "DAY 1 · TUESDAY · 10:00 AM",
    title: "Niles is Missing",
    aspect: "16 / 9",
    ratioClass: "gn-ratio-16x9",
    image: "assets/prologue/p3_morning_frasier.jpg",
    alt: "Rainy Tuesday morning in Unit 1901 as Martin sits in his green plaid recliner and Frasier inspects the wine-stained ransom note beside his Steinway",
    motion: "kb-zoom-in",
    durationMs: 6800,
    sfx: "timeblock",
    captions: [
      {
        id: "cap_3c_dawn",
        showAtMs: 250,
        style: "left: 2.5%; top: 4%;",
        text: "Day 1 · Tuesday, 10:00 AM",
        compact: true,
      },
    ],
    bubbles: [
      {
        id: "bub_3c_martin",
        showAtMs: 1000,
        speaker: "Martin Crane",
        style: "left: 2.5%; bottom: 4%; max-width: 39%;",
        tail: "up-center",
        text: "“Wait—they want eight cases of wine? Not cash?”",
      },
      {
        id: "bub_3c_frasier",
        showAtMs: 3000,
        speaker: "Frasier Crane",
        style: "right: 2%; top: 5%; max-width: 31%;",
        tail: "left",
        text: "“Worse, Dad. They split an infinitive—and took Niles.”",
      },
    ],
  },
];

// Export alias for compatibility
export const PROLOGUE_PAGES = PROLOGUE_SCENES;

function renderTailSvg(tail) {
  if (tail === "down-center") {
    return `<svg class="gn-tail gn-tail-down-center" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M 3,0 L 21,0 Q 15,9 10,17 Q 8,9 3,0 Z" fill="#faf3e2"/>
      <path d="M 3,1.5 Q 8,9 10,17 Q 15,9 21,1.5" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (tail === "down-left") {
    return `<svg class="gn-tail gn-tail-down-left" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M 6,0 L 21,0 Q 12,10 2,17 Q 7,9 6,0 Z" fill="#faf3e2"/>
      <path d="M 6,1.5 Q 7,9 2,17 Q 12,10 21,1.5" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (tail === "down-right") {
    return `<svg class="gn-tail gn-tail-down-right" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M 3,0 L 18,0 Q 17,9 22,17 Q 12,10 3,0 Z" fill="#faf3e2"/>
      <path d="M 3,1.5 Q 12,10 22,17 Q 17,9 18,1.5" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (tail === "up-center") {
    return `<svg class="gn-tail gn-tail-up-center" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M 3,18 L 21,18 Q 15,9 11,1 Q 8,9 3,18 Z" fill="#faf3e2"/>
      <path d="M 3,16.5 Q 8,9 11,1 Q 15,9 21,16.5" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (tail === "up-left") {
    return `<svg class="gn-tail gn-tail-up-left" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M 6,18 L 21,18 Q 12,8 2,1 Q 7,9 6,18 Z" fill="#faf3e2"/>
      <path d="M 6,16.5 Q 7,9 2,1 Q 12,8 21,16.5" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (tail === "left") {
    return `<svg class="gn-tail gn-tail-left" viewBox="0 0 18 22" aria-hidden="true">
      <path d="M 18,3 L 18,19 Q 9,15 1,11 Q 9,7 18,3 Z" fill="#faf3e2"/>
      <path d="M 16.5,3 Q 9,7 1,11 Q 9,15 16.5,19" fill="none" stroke="#231914" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  return "";
}

export class ProloguePlayer {
  constructor(rootEl, game) {
    this.root = rootEl;
    this.game = game;
    this.index = 0;
    this.onFinish = null;
    this.active = false;
    this.paused = false;
    this._preloaded = false;
    this._shotTimer = null;
    this._beatTimers = [];
    this._firedBeats = new Set();
    this._elapsedMs = 0;
    this._shotStartedAt = 0;

    this._keyHandler = (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.skip();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        this.togglePause();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.prev();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this.next();
      }
    };
  }

  _preloadAllShots() {
    if (this._preloaded || typeof Image === "undefined") return;
    this._preloaded = true;
    for (const sc of PROLOGUE_SCENES) {
      const img = new Image();
      img.src = sc.image;
    }
  }

  _clearTimers() {
    if (this._shotTimer) {
      clearTimeout(this._shotTimer);
      this._shotTimer = null;
    }
    for (const id of this._beatTimers) clearTimeout(id);
    this._beatTimers = [];
  }

  play(onFinish) {
    this.onFinish = onFinish;
    this.index = 0;
    this.active = true;
    this.paused = false;
    this._preloadAllShots();
    this.game.audio?.unlock?.();
    this.game.audio?.playTrack?.("tension");
    this.game.audio?.setRainLevel?.(0.08);

    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.add("cutscene-active");
    }
    this.root.classList.remove("hidden");
    this.root.classList.add("gn-cinema-mode");

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this._keyHandler);
    }

    this._renderScene(0);
  }

  _scheduleBeats(sc) {
    this._clearTimers();
    this._shotStartedAt = Date.now();

    const beats = [
      ...(sc.captions || []).map((c) => ({ id: c.id, showAtMs: c.showAtMs ?? 0, kind: "dom" })),
      ...(sc.bubbles || []).map((b) => ({ id: b.id, showAtMs: b.showAtMs ?? 0, kind: "dom" })),
    ];
    if (sc.midSfx && sc.midSfxAtMs != null) {
      beats.push({ id: "__mid_sfx__", showAtMs: sc.midSfxAtMs, kind: "sfx", sfx: sc.midSfx });
    }

    for (const beat of beats) {
      if (this._firedBeats.has(beat.id)) continue;
      const delay = Math.max(0, beat.showAtMs - this._elapsedMs);
      const tid = setTimeout(() => {
        if (!this.active || this.paused) return;
        this._firedBeats.add(beat.id);
        if (beat.kind === "sfx") {
          this.game.audio?.sfx?.(beat.sfx);
        } else {
          const el = this.root.querySelector?.(`[data-beat-id="${beat.id}"]`);
          el?.classList?.add("visible");
        }
      }, delay);
      this._beatTimers.push(tid);
    }

    const remainingShotMs = Math.max(300, sc.durationMs - this._elapsedMs);
    this._shotTimer = setTimeout(() => {
      if (this.active && !this.paused) this.next();
    }, remainingShotMs);
  }

  togglePause() {
    if (!this.active) return;
    const sc = PROLOGUE_SCENES[this.index];
    if (!sc) return;

    this.paused = !this.paused;
    const shell = this.root.querySelector?.(".gn-cinema-shell");
    const pauseBtn = this.root.querySelector?.("#btn-prologue-pause");

    if (this.paused) {
      this._elapsedMs += Math.max(0, Date.now() - this._shotStartedAt);
      this._clearTimers();
      shell?.classList?.add("is-paused");
      if (pauseBtn) pauseBtn.textContent = "▶ Resume";
    } else {
      shell?.classList?.remove("is-paused");
      if (pauseBtn) pauseBtn.textContent = "⏸ Pause";
      this._scheduleBeats(sc);
    }
  }

  _renderScene(idx) {
    this._clearTimers();
    this.index = idx;
    this.paused = false;
    this._elapsedMs = 0;
    this._firedBeats = new Set();

    const sc = PROLOGUE_SCENES[idx];
    if (!sc) {
      this.finish();
      return;
    }

    if (sc.sfx) {
      this.game.audio?.sfx?.(sc.sfx);
    }

    const muted = !!this.game.audio?.muted;
    const isLast = idx === PROLOGUE_SCENES.length - 1;

    const captionsHtml = (sc.captions || [])
      .map(
        (c) => `
        <div class="gn-narrator gn-beat ${c.compact ? "gn-narrator-compact" : ""}" data-beat-id="${c.id}" style="${c.style}">
          ${c.text}
        </div>`
      )
      .join("");

    const bubblesHtml = (sc.bubbles || [])
      .map(
        (b) => `
        <div class="gn-oval gn-beat" data-beat-id="${b.id}" data-speaker="${b.speaker}" style="${b.style}">
          <span class="gn-oval-text">${b.text}</span>
          ${renderTailSvg(b.tail)}
        </div>`
      )
      .join("");

    const segmentsHtml = PROLOGUE_SCENES.map((s, i) => {
      const stateClass = i < idx ? "done" : i === idx ? "active" : "";
      const fillStyle = i === idx ? `style="animation-duration: ${sc.durationMs}ms;"` : "";
      return `<button type="button" class="gn-seg ${stateClass}" data-scene-idx="${i}" aria-label="Scene ${s.sceneNumber}: ${s.title}"><i ${fillStyle}></i></button>`;
    }).join("");

    this.root.innerHTML = `
      <div class="gn-cinema-shell" role="dialog" aria-label="Niles is Missing Opening Cinematic — Scene ${sc.sceneNumber} of ${PROLOGUE_SCENES.length}">
        <header class="gn-cinema-bar gn-cinema-top">
          <div class="gn-reader-meta">
            <span class="gn-reader-kicker">${sc.kicker}</span>
            <strong class="gn-reader-title">${sc.title}</strong>
          </div>
          <div class="gn-reader-actions">
            <button type="button" class="cinema-btn" id="btn-prologue-mute" title="Toggle Sound">${muted ? "🔇" : "🔊"}</button>
            <button type="button" class="cinema-btn" id="btn-prologue-pause" title="Pause / Resume (P)">⏸ Pause</button>
            <button type="button" class="prologue-skip" id="btn-prologue-skip">Skip Prologue ⏭</button>
          </div>
        </header>

        <div class="gn-cinema-stage" id="gn-cinema-stage" title="Click or press Space to advance">
          <article class="gn-paper-frame ${sc.ratioClass}" data-scene-id="${sc.id}">
            <figure class="gn-panel" style="aspect-ratio: ${sc.aspect};">
              <div class="gn-art-clip">
                <img
                  class="gn-panel-img ${sc.motion}"
                  src="${sc.image}"
                  alt="${sc.alt}"
                  style="animation-duration: ${sc.durationMs}ms;"
                  decoding="async"
                  draggable="false"
                />
              </div>
              ${captionsHtml}
              ${bubblesHtml}
            </figure>
          </article>
        </div>

        <footer class="gn-cinema-bar gn-cinema-bottom">
          <div class="gn-timeline" role="navigation" aria-label="Cinematic Progress">
            ${segmentsHtml}
          </div>
          <div class="gn-cinema-foot-row">
            <span class="gn-cinema-hint">Playing automatically · Tap frame or press Space to advance</span>
            <button type="button" class="gn-next-btn" id="btn-prologue-next">
              ${isLast ? "Begin Investigation ▸" : "Next ▸"}
            </button>
          </div>
        </footer>
      </div>
    `;

    const muteBtn = this.root.querySelector?.("#btn-prologue-mute");
    muteBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const nowMuted = this.game.audio?.toggleMute?.();
      muteBtn.textContent = nowMuted ? "🔇" : "🔊";
    });

    this.root.querySelector?.("#btn-prologue-pause")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.togglePause();
    });

    this.root.querySelector?.("#btn-prologue-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.skip();
    });

    this.root.querySelector?.("#btn-prologue-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.next();
    });

    this.root.querySelector?.("#gn-cinema-stage")?.addEventListener("click", () => {
      this.next();
    });

    const segBtns = this.root.querySelectorAll?.(".gn-seg") || [];
    for (const btn of segBtns) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetIdx = Number(btn.dataset?.sceneIdx);
        if (Number.isFinite(targetIdx)) this.goToScene(targetIdx);
      });
    }

    this._scheduleBeats(sc);
  }

  goToScene(idx) {
    if (!this.active) return;
    if (idx < 0 || idx >= PROLOGUE_SCENES.length) return;
    this.game.audio?.sfx?.("click");
    this._renderScene(idx);
  }

  prev() {
    if (!this.active || this.index <= 0) return;
    this.game.audio?.sfx?.("click");
    this._renderScene(this.index - 1);
  }

  next() {
    if (!this.active) return;
    if (this.index + 1 < PROLOGUE_SCENES.length) {
      this._renderScene(this.index + 1);
    } else {
      this.finish();
    }
  }

  skip() {
    if (!this.active) return;
    this.game.audio?.sfx?.("click");
    this.finish();
  }

  finish() {
    if (!this.active) return;
    this._clearTimers();
    this.active = false;
    this.paused = false;
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this._keyHandler);
    }
    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.remove("cutscene-active");
    }
    this.root.classList.add("hidden");
    this.root.classList.remove("gn-cinema-mode");
    this.root.innerHTML = "";
    const cb = this.onFinish;
    this.onFinish = null;
    if (cb) cb();
  }
}
