// Skippable 1999 Gabriel Knight 3-Style Painted Graphic Novel Opening Prologue
// ("The Abduction of the Fancy One")
// Presents 3 hand-painted gouache graphic novel pages on warm vintage comic paper
// with clean paper gutters, delicate cream oval speech bubbles, seamless ink tails,
// manual page turning (plus keyboard & Skip Prologue), and synced .STK noir audio.

export const PROLOGUE_PAGES = [
  {
    id: "page_1_abduction",
    pageNumber: 1,
    header: "PROLOGUE · PAGE I OF III",
    title: "Rain Over Elliott Bay",
    layout: "wide-top",
    sfx: "chime",
    panels: [
      {
        id: "p1_skyline",
        slot: "wide",
        aspect: "16 / 9",
        image: "assets/prologue/p1_skyline.jpg",
        alt: "Rainy Seattle waterfront outside Le Cigare Volant with the Space Needle glowing in the storm",
        captions: [
          {
            id: "cap_1a_time",
            style: "left: 2.5%; top: 4.5%;",
            text: "Seattle · Monday Night, 11:42 PM",
            italic: false,
            compact: true,
          },
          {
            id: "cap_1a_story",
            style: "left: 2.5%; bottom: 5%; max-width: 47%;",
            text: "Rain sheets across Elliott Bay outside Le Cigare Volant—just as an unlikely conspiracy steps out of the mist.",
          },
        ],
        bubbles: [],
      },
      {
        id: "p1_ambush",
        slot: "left",
        aspect: "4 / 3",
        image: "assets/prologue/p1_ambush.jpg",
        alt: "Dr. Niles Crane under his burgundy umbrella as three trench-coated figures in cork hats emerge from a rainy alley",
        captions: [],
        bubbles: [
          {
            id: "bub_1b_thug",
            speaker: "Cork Crew Thug",
            style: "right: 3.5%; top: 4%; max-width: 53%;",
            tail: "down-center",
            text: "“Evening, Dr. Crane. The Boss wants a word.”",
          },
          {
            id: "bub_1b_niles",
            speaker: "Niles Crane",
            style: "left: 3%; bottom: 4%; max-width: 52%;",
            tail: "up-center",
            text: "“Excuse me—are those novelty wine-cork hats?”",
          },
        ],
      },
      {
        id: "p1_confrontation",
        slot: "right",
        aspect: "4 / 3",
        image: "assets/prologue/p1_confrontation.jpg",
        alt: "Niles drops his umbrella as the waxed-moustache Head Sommelier in a burgundy coat and wine-cork top hat leans in",
        captions: [],
        bubbles: [
          {
            id: "bub_1c_niles",
            speaker: "Niles Crane",
            style: "left: 3%; top: 3%; max-width: 50%;",
            tail: "down-center",
            text: "“I must insist you step away from my Burberry—”",
          },
          {
            id: "bub_1c_boss",
            speaker: "Head Sommelier",
            style: "right: 3%; bottom: 3.5%; max-width: 56%;",
            tail: "up-left",
            text: "“Eight cases of Grand Cru, Doctor—or ‘The Fancy One’ stays on ice.”",
          },
        ],
      },
    ],
  },
  {
    id: "page_2_breakin",
    pageNumber: 2,
    header: "PROLOGUE · PAGE II OF III",
    title: "The Ransom in the Strings",
    layout: "wide-top",
    sfx: "door",
    panels: [
      {
        id: "p2_breakin",
        slot: "wide",
        aspect: "16 / 9",
        image: "assets/prologue/p2_breakin.jpg",
        alt: "Moonlit penthouse living room overlooking the Space Needle as a cork-hatted intruder leans into Frasier's Steinway grand piano",
        captions: [
          {
            id: "cap_2a_time",
            style: "left: 2.5%; top: 4.5%; max-width: 42%;",
            text: "Tuesday, 3:14 AM · Elliott Bay Towers, Unit 1901. While Frasier sleeps upstairs, an intruder slips straight to his Steinway…",
          },
        ],
        bubbles: [
          {
            id: "bub_2a_burglar",
            speaker: "Cork Crew Intruder",
            style: "right: 2.5%; top: 4.5%; max-width: 38%;",
            tail: "down-left",
            text: "“Boss says leave our calling card right on middle C.”",
          },
        ],
      },
      {
        id: "p2_piano_cork",
        slot: "left",
        aspect: "4 / 3",
        image: "assets/prologue/p2_piano_cork.jpg",
        alt: "Close-up of a red-wine-stained cork wedged into the golden Steinway harp strings beside a Merlot-ringed ransom note",
        captions: [
          {
            id: "cap_2b_cork",
            style: "left: 4%; top: 4%; max-width: 78%;",
            text: "A cheap wine cork wedged into the strings—beside a ransom note containing an unforgivable split infinitive.",
          },
        ],
        bubbles: [],
      },
      {
        id: "p2_eddie_key",
        slot: "right",
        aspect: "4 / 3",
        image: "assets/prologue/p2_eddie_key.jpg",
        alt: "Eddie the Jack Russell terrier sitting calmly on the Persian rug beside brass spare keys in front of the deadbolted mahogany door",
        captions: [
          {
            id: "cap_2c_eddie",
            style: "left: 3.5%; top: 4%; max-width: 68%;",
            text: "The brass deadbolt slides shut from outside. The lone witness guards Martin’s spare key—and offers zero commentary.",
          },
        ],
        bubbles: [
          {
            id: "bub_2c_eddie",
            speaker: "Eddie",
            style: "left: 48%; top: 52%; max-width: 24%;",
            tail: "left",
            text: "“…arf.”",
          },
        ],
      },
    ],
  },
  {
    id: "page_3_cellar_and_dawn",
    pageNumber: 3,
    header: "PROLOGUE · PAGE III OF III",
    title: "The First Pour",
    layout: "wide-bottom",
    sfx: "timeblock",
    panels: [
      {
        id: "p3_cellar_pour",
        slot: "left",
        aspect: "4 / 3",
        image: "assets/prologue/p3_cellar_pour.jpg",
        alt: "In a damp brick waterfront cellar, a nervous trench-coated guard slides a glass of red wine under iron bars to an immaculate Niles Crane",
        captions: [
          {
            id: "cap_3a_where",
            style: "left: 3%; top: 3.5%; max-width: 72%;",
            text: "Meanwhile · An undisclosed waterfront cellar",
            italic: false,
            compact: true,
          },
        ],
        bubbles: [
          {
            id: "bub_3a_guard",
            speaker: "Cellar Guard",
            style: "left: 3.5%; top: 21%; max-width: 52%;",
            tail: "down-center",
            text: "“Here—hospitality Merlot. Drink up, fancy-pants.”",
          },
        ],
      },
      {
        id: "p3_niles_critique",
        slot: "right",
        aspect: "4 / 3",
        image: "assets/prologue/p3_niles_critique.jpg",
        alt: "Niles swirls the glass with profound disdain while the exhausted cork-hatted guard rubs his forehead behind the bars",
        captions: [],
        bubbles: [
          {
            id: "bub_3b_niles",
            speaker: "Niles Crane",
            style: "left: 3%; bottom: 3.5%; max-width: 60%;",
            tail: "up-center",
            text: "“Warm?! At seventy-four degrees?! Sit down, my dear man—you’ve bruised the bouquet!”",
          },
          {
            id: "bub_3b_guard",
            speaker: "Cellar Guard",
            style: "right: 3%; top: 3.5%; max-width: 44%;",
            tail: "down-center",
            text: "“Oh boy… it’s gonna be a long week.”",
          },
        ],
      },
      {
        id: "p3_morning_frasier",
        slot: "wide",
        aspect: "16 / 9",
        image: "assets/prologue/p3_morning_frasier.jpg",
        alt: "Rainy Tuesday morning in Unit 1901 as Martin sits in his green plaid recliner and Frasier inspects the wine-stained ransom note beside his Steinway",
        captions: [
          {
            id: "cap_3c_dawn",
            style: "left: 2.5%; top: 4%;",
            text: "Day 1 · Tuesday, 10:00 AM",
            italic: false,
            compact: true,
          },
        ],
        bubbles: [
          {
            id: "bub_3c_martin",
            speaker: "Martin Crane",
            style: "left: 2.5%; bottom: 4%; max-width: 39%;",
            tail: "up-center",
            text: "“Wait—they want eight cases of wine? Not cash?”",
          },
          {
            id: "bub_3c_frasier",
            speaker: "Frasier Crane",
            style: "right: 2%; top: 5%; max-width: 31%;",
            tail: "left",
            text: "“Worse, Dad. They split an infinitive—and took Niles.”",
          },
        ],
      },
    ],
  },
];

// Alias for callers inspecting prologue pages/scenes generically
export const PROLOGUE_SCENES = PROLOGUE_PAGES;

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

function renderPanelHtml(panel) {
  const captionsHtml = (panel.captions || [])
    .map(
      (c) => `
      <div class="gn-narrator ${c.compact ? "gn-narrator-compact" : ""}" style="${c.style}">
        ${c.text}
      </div>`
    )
    .join("");

  const bubblesHtml = (panel.bubbles || [])
    .map(
      (b) => `
      <div class="gn-oval" style="${b.style}" data-speaker="${b.speaker}">
        <span class="gn-oval-text">${b.text}</span>
        ${renderTailSvg(b.tail)}
      </div>`
    )
    .join("");

  return `
    <figure class="gn-panel gn-slot-${panel.slot}" data-panel-id="${panel.id}" style="aspect-ratio: ${panel.aspect};">
      <img class="gn-panel-img" src="${panel.image}" alt="${panel.alt}" decoding="async" draggable="false" />
      ${captionsHtml}
      ${bubblesHtml}
    </figure>`;
}

export class ProloguePlayer {
  constructor(rootEl, game) {
    this.root = rootEl;
    this.game = game;
    this.index = 0;
    this.onFinish = null;
    this.active = false;
    this._preloaded = false;

    this._keyHandler = (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.skip();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.prev();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this.next();
      }
    };
  }

  _preloadAllPages() {
    if (this._preloaded || typeof Image === "undefined") return;
    this._preloaded = true;
    for (const page of PROLOGUE_PAGES) {
      for (const panel of page.panels) {
        const img = new Image();
        img.src = panel.image;
      }
    }
  }

  play(onFinish) {
    this.onFinish = onFinish;
    this.index = 0;
    this.active = true;
    this._preloadAllPages();
    this.game.audio?.unlock?.();
    this.game.audio?.playTrack?.("tension");
    this.game.audio?.setRainLevel?.(0.08);

    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.add("cutscene-active");
    }
    this.root.classList.remove("hidden");
    this.root.classList.add("gn-reader-mode");

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this._keyHandler);
    }

    this._renderPage(0);
  }

  _renderPage(idx) {
    this.index = idx;
    const page = PROLOGUE_PAGES[idx];
    if (!page) {
      this.finish();
      return;
    }

    if (page.sfx) {
      this.game.audio?.sfx?.(page.sfx);
    }

    const isFirst = idx === 0;
    const isLast = idx === PROLOGUE_PAGES.length - 1;
    const muted = !!this.game.audio?.muted;

    const dots = PROLOGUE_PAGES.map(
      (p, i) =>
        `<button type="button" class="gn-page-dot ${i === idx ? "active" : ""}" data-page-idx="${i}" aria-label="Go to Page ${p.pageNumber}">${p.pageNumber}</button>`
    ).join("");

    const panelsHtml = page.panels.map(renderPanelHtml).join("");

    this.root.innerHTML = `
      <div class="gn-reader-shell" role="dialog" aria-label="Niles is Missing Graphic Novel Prologue — Page ${page.pageNumber} of ${PROLOGUE_PAGES.length}">
        <header class="gn-reader-bar gn-reader-top">
          <div class="gn-reader-meta">
            <span class="gn-reader-kicker">${page.header}</span>
            <strong class="gn-reader-title">${page.title}</strong>
          </div>
          <div class="gn-reader-actions">
            <button type="button" class="cinema-btn" id="btn-prologue-mute" title="Toggle Sound">${muted ? "🔇" : "🔊"}</button>
            <button type="button" class="prologue-skip" id="btn-prologue-skip">Skip Prologue ⏭</button>
          </div>
        </header>

        <div class="gn-reader-scroll" id="gn-reader-scroll">
          <article class="gn-paper-sheet" data-page-id="${page.id}">
            <div class="gn-page-grid gn-layout-${page.layout}">
              ${panelsHtml}
            </div>
            <footer class="gn-paper-folio">
              <span>Niles is Missing</span>
              <span>— ${page.pageNumber} —</span>
            </footer>
          </article>
        </div>

        <footer class="gn-reader-bar gn-reader-bottom">
          <button type="button" class="cinema-btn" id="btn-prologue-prev" ${isFirst ? "disabled" : ""}>← Prev Page</button>
          <div class="gn-page-dots" role="navigation" aria-label="Prologue Pages">${dots}</div>
          <button type="button" class="gn-next-btn" id="btn-prologue-next">
            ${isLast ? "Begin Investigation ▸" : "Next Page ▸"}
          </button>
        </footer>
      </div>
    `;

    const scrollEl = this.root.querySelector?.("#gn-reader-scroll");
    if (scrollEl) scrollEl.scrollTop = 0;

    const muteBtn = this.root.querySelector?.("#btn-prologue-mute");
    muteBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const nowMuted = this.game.audio?.toggleMute?.();
      muteBtn.textContent = nowMuted ? "🔇" : "🔊";
    });

    this.root.querySelector?.("#btn-prologue-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.skip();
    });

    this.root.querySelector?.("#btn-prologue-prev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.prev();
    });

    this.root.querySelector?.("#btn-prologue-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.next();
    });

    const dotBtns = this.root.querySelectorAll?.(".gn-page-dot") || [];
    for (const btn of dotBtns) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetIdx = Number(btn.dataset?.pageIdx);
        if (Number.isFinite(targetIdx)) this.goToPage(targetIdx);
      });
    }
  }

  goToPage(idx) {
    if (!this.active) return;
    if (idx < 0 || idx >= PROLOGUE_PAGES.length || idx === this.index) return;
    this.game.audio?.sfx?.("click");
    this._renderPage(idx);
  }

  prev() {
    if (!this.active || this.index <= 0) return;
    this.game.audio?.sfx?.("click");
    this._renderPage(this.index - 1);
  }

  next() {
    if (!this.active) return;
    if (this.index + 1 < PROLOGUE_PAGES.length) {
      this.game.audio?.sfx?.("click");
      this._renderPage(this.index + 1);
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
    this.active = false;
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this._keyHandler);
    }
    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.remove("cutscene-active");
    }
    this.root.classList.add("hidden");
    this.root.classList.remove("gn-reader-mode");
    this.root.innerHTML = "";
    const cb = this.onFinish;
    this.onFinish = null;
    if (cb) cb();
  }
}
