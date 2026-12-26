// Skippable 1999 Gabriel Knight 3-Style Opening Cinematic ("The Abduction of the Fancy One")
// Renders 6 atmospheric storyboard frames with Ken Burns motion, rain, subtitles, and synced SFX.

export const PROLOGUE_SCENES = [
  {
    id: "seattle_storm",
    kicker: "MONDAY NIGHT · 11:42 PM",
    title: "Rain Over Elliott Bay",
    caption: "Seattle. Rain sheets down across Elliott Bay like an uninvited houseguest, washing the neon glare off the cobblestones outside Le Cigare Volant.",
    sfx: "chime",
    durationMs: 6200,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg ken-burns-a" aria-hidden="true">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#09101a"/>
            <stop offset="65%" stop-color="#1b2c3d"/>
            <stop offset="100%" stop-color="#101822"/>
          </linearGradient>
        </defs>
        <rect width="800" height="400" fill="url(#sky1)"/>
        <!-- Distant lightning glow -->
        <ellipse cx="210" cy="80" rx="180" ry="70" fill="rgba(160, 198, 232, 0.14)"/>
        <!-- Space Needle silhouette -->
        <g fill="#0c131c">
          <rect x="206" y="75" width="8" height="245"/>
          <polygon points="172,115 248,115 234,132 186,132"/>
          <polygon points="184,104 236,104 242,115 178,115"/>
          <rect x="208" y="42" width="4" height="62"/>
          <!-- Skyline towers -->
          <rect x="30" y="210" width="70" height="190"/>
          <rect x="112" y="185" width="54" height="215"/>
          <rect x="275" y="160" width="82" height="240"/>
          <rect x="372" y="135" width="74" height="265"/>
          <rect x="460" y="180" width="90" height="220"/>
          <rect x="568" y="150" width="76" height="250"/>
          <rect x="658" y="195" width="110" height="205"/>
        </g>
        <!-- Warm glowing apartment windows -->
        <g fill="#e6c36a" opacity="0.72">
          <rect x="292" y="182" width="8" height="10"/><rect x="312" y="182" width="8" height="10"/>
          <rect x="332" y="208" width="8" height="10"/><rect x="392" y="158" width="9" height="12"/>
          <rect x="415" y="158" width="9" height="12"/><rect x="392" y="188" width="9" height="12"/>
          <rect x="588" y="176" width="8" height="11"/><rect x="610" y="196" width="8" height="11"/>
          <rect x="684" y="220" width="10" height="12"/><rect x="708" y="220" width="10" height="12"/>
        </g>
        <!-- Rain streaks -->
        <g stroke="#b8d4ec" stroke-opacity="0.3" stroke-width="1.3">
          <line x1="80" y1="20" x2="40" y2="140"/><line x1="190" y1="10" x2="150" y2="130"/>
          <line x1="340" y1="40" x2="300" y2="180"/><line x1="510" y1="15" x2="470" y2="155"/>
          <line x1="660" y1="30" x2="620" y2="170"/><line x1="740" y1="80" x2="700" y2="210"/>
          <line x1="140" y1="190" x2="100" y2="330"/><line x1="430" y1="210" x2="390" y2="350"/>
          <line x1="610" y1="220" x2="570" y2="360"/>
        </g>
      </svg>
    `,
  },
  {
    id: "abduction",
    kicker: "MONDAY NIGHT · 11:47 PM · ALLEY OUTSIDE LE CIGARE VOLANT",
    title: "The Abduction of 'The Fancy One'",
    caption: "Three shadowy figures in unmistakably absurd cork hats emerge from the fog—cornering Dr. Niles Crane before he can even finish criticizing the valet's umbrella technique.",
    sfx: "cork",
    durationMs: 6800,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg ken-burns-b" aria-hidden="true">
        <defs>
          <radialGradient id="lamp" cx="50%" cy="22%" r="60%">
            <stop offset="0%" stop-color="#ffd992" stop-opacity="0.45"/>
            <stop offset="55%" stop-color="#301e17" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#0d0a0a" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect width="800" height="400" fill="#130e0d"/>
        <rect width="800" height="400" fill="url(#lamp)"/>
        <!-- Wet alley cobblestones -->
        <rect x="0" y="295" width="800" height="105" fill="#1a1d22"/>
        <!-- Streetlamp glow -->
        <rect x="394" y="40" width="12" height="260" fill="#22252a"/>
        <circle cx="400" cy="48" r="18" fill="#ffe19e"/>
        <!-- Niles silhouette center with umbrella -->
        <g transform="translate(380, 175)">
          <rect x="-18" y="40" width="36" height="62" rx="4" fill="#3a4554"/>
          <rect x="-13" y="102" width="11" height="42" fill="#222832"/>
          <rect x="2" y="102" width="11" height="42" fill="#222832"/>
          <circle cx="0" cy="24" r="15" fill="#ecc7a8"/>
          <path d="M-15,18 Q0,4 15,18 Z" fill="#c29e5a"/>
          <!-- Dropping umbrella -->
          <path d="M18,55 Q52,32 76,62 Z" fill="#6b1824"/>
          <line x1="46" y1="48" x2="22" y2="96" stroke="#d4ae5a" stroke-width="3"/>
        </g>
        <!-- Two Cork Crew silhouettes closing in with giant cork hats! -->
        <g transform="translate(185, 165)" fill="#0e0a0b">
          <rect x="-26" y="45" width="52" height="108" rx="6"/>
          <circle cx="0" cy="28" r="18"/>
          <!-- Giant cork hat -->
          <polygon points="-16,12 16,12 20,-30 -20,-30" fill="#a87c49"/>
          <rect x="-17" y="4" width="34" height="8" fill="#6c1824"/>
        </g>
        <g transform="translate(605, 165)" fill="#0e0a0b">
          <rect x="-26" y="45" width="52" height="108" rx="6"/>
          <circle cx="0" cy="28" r="18"/>
          <polygon points="-16,12 16,12 20,-30 -20,-30" fill="#a87c49"/>
          <rect x="-17" y="4" width="34" height="8" fill="#6c1824"/>
        </g>
      </svg>
    `,
  },
  {
    id: "piano_cork",
    kicker: "TUESDAY · 3:14 AM · ELLIOTT BAY TOWERS, UNIT 1901",
    title: "The Ransom in the Strings",
    caption: "While Frasier sleeps, a gloved intruder creeps past the African art, jams a cheap wine cork straight into the Steinway strings, and leaves a ransom note—with a split infinitive.",
    sfx: "cork",
    durationMs: 6500,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg ken-burns-a" aria-hidden="true">
        <rect width="800" height="400" fill="#17100c"/>
        <!-- Steinway body & gold soundboard harp -->
        <polygon points="80,290 720,290 660,115 160,115" fill="#111010" stroke="#3c281b" stroke-width="4"/>
        <polygon points="150,255 650,255 605,135 205,135" fill="#8f6c28" opacity="0.65"/>
        <!-- Piano strings -->
        <g stroke="#e6c87a" stroke-width="1.4" opacity="0.72">
          <line x1="185" y1="250" x2="230" y2="140"/><line x1="225" y1="250" x2="265" y2="140"/>
          <line x1="265" y1="250" x2="300" y2="140"/><line x1="305" y1="250" x2="335" y2="140"/>
          <line x1="345" y1="250" x2="370" y2="140"/><line x1="385" y1="250" x2="405" y2="140"/>
          <line x1="425" y1="250" x2="440" y2="140"/><line x1="465" y1="250" x2="475" y2="140"/>
          <line x1="505" y1="250" x2="510" y2="140"/><line x1="545" y1="250" x2="545" y2="140"/>
        </g>
        <!-- Piano keys along bottom -->
        <rect x="130" y="290" width="540" height="58" fill="#efe6d5"/>
        <g fill="#151313">
          <rect x="165" y="290" width="22" height="36"/><rect x="205" y="290" width="22" height="36"/>
          <rect x="275" y="290" width="22" height="36"/><rect x="315" y="290" width="22" height="36"/>
          <rect x="355" y="290" width="22" height="36"/><rect x="425" y="290" width="22" height="36"/>
          <rect x="465" y="290" width="22" height="36"/><rect x="535" y="290" width="22" height="36"/>
          <rect x="575" y="290" width="22" height="36"/>
        </g>
        <!-- Folded Ransom Note with Merlot stain -->
        <g transform="translate(260, 158) rotate(-5)">
          <rect x="0" y="0" width="245" height="92" fill="#f3e5c8" stroke="#9e8252" stroke-width="2"/>
          <circle cx="215" cy="70" r="18" fill="#701824" opacity="0.48"/>
          <text x="16" y="34" font-family="Georgia, serif" font-size="16" fill="#2a1610" font-style="italic">EIGHT CASES, OR THE</text>
          <text x="16" y="56" font-family="Georgia, serif" font-size="16" fill="#2a1610" font-style="italic">FANCY ONE GETS IT.</text>
          <text x="115" y="80" font-family="Georgia, serif" font-size="13" fill="#6c1c26">— The Cork Crew</text>
        </g>
        <!-- Jammed Cork -->
        <g transform="translate(530, 175) rotate(18)">
          <rect x="-18" y="-32" width="36" height="64" rx="5" fill="#c2955e" stroke="#6c4924" stroke-width="2"/>
          <rect x="-18" y="-8" width="36" height="14" fill="#6c1c26" opacity="0.8"/>
        </g>
      </svg>
    `,
  },
  {
    id: "deadbolt",
    kicker: "TUESDAY · 3:19 AM · HALLWAY OUTSIDE 1901",
    title: "The Deadbolt & The Witness",
    caption: "A brass deadbolt slides shut from the hall. Only one member of the Crane household is awake—sitting smugly on Martin's spare key and offering zero commentary.",
    sfx: "bark",
    durationMs: 5800,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg ken-burns-b" aria-hidden="true">
        <rect width="800" height="400" fill="#1c120d"/>
        <!-- Mahogany apartment door -->
        <rect x="190" y="25" width="420" height="350" fill="#462715" stroke="#26130a" stroke-width="8"/>
        <rect x="230" y="60" width="340" height="125" fill="#3b2011" stroke="#6b4125" stroke-width="3"/>
        <!-- Giant brass deadbolt sliding locked -->
        <g transform="translate(510, 225)">
          <circle cx="0" cy="0" r="44" fill="#c29a48" stroke="#6c501d" stroke-width="4"/>
          <rect x="-10" y="-26" width="20" height="52" rx="4" fill="#402b10"/>
          <rect x="44" y="-14" width="66" height="28" rx="3" fill="#e0bc66" stroke="#6c501d" stroke-width="3"/>
        </g>
        <!-- Eddie silhouette watching smugly in the foreground -->
        <g transform="translate(215, 290)">
          <ellipse cx="0" cy="40" rx="58" ry="34" fill="#efe6d6"/>
          <ellipse cx="-14" cy="36" rx="22" ry="18" fill="#6e4728"/>
          <circle cx="38" cy="12" r="24" fill="#efe6d6"/>
          <polygon points="18,0 26,-18 36,2" fill="#6e4728"/>
          <polygon points="44,0 56,-16 58,6" fill="#6e4728"/>
          <circle cx="48" cy="12" r="4" fill="#161210"/>
          <circle cx="34" cy="12" r="4" fill="#161210"/>
          <circle cx="44" cy="22" r="5" fill="#161210"/>
          <!-- Shiny key peeking under Eddie! -->
          <circle cx="6" cy="70" r="9" fill="none" stroke="#e6c35c" stroke-width="3.5"/>
          <rect x="15" y="68" width="22" height="5" fill="#e6c35c"/>
        </g>
      </svg>
    `,
  },
  {
    id: "pier54_twist_tease",
    kicker: "MEANWHILE · AN UNDISCLOSED WATERFRONT CELLAR",
    title: "The First Pour",
    caption: "Behind iron bars, a nervous kidnapper slides a warm glass of 'hospitality Merlot' across the stone floor. Niles adjusts his cuffs, inhales once—and begins to take notes.",
    sfx: "bottle",
    durationMs: 6500,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg ken-burns-a" aria-hidden="true">
        <rect width="800" height="400" fill="#130b0a"/>
        <!-- Moody warm cellar spotlight -->
        <radialGradient id="bulb" cx="50%" cy="15%" r="65%">
          <stop offset="0%" stop-color="#ffbe70" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#120908" stop-opacity="0"/>
        </radialGradient>
        <rect width="800" height="400" fill="url(#bulb)"/>
        <!-- Niles swirling glass calmly -->
        <g transform="translate(400, 175)">
          <rect x="-32" y="45" width="64" height="125" rx="8" fill="#3a4552"/>
          <polygon points="-10,45 10,45 4,95 -4,95" fill="#8f2634"/>
          <circle cx="0" cy="20" r="24" fill="#ecc7a8"/>
          <path d="M-24,12 Q0,-12 24,12 Z" fill="#c29e5a"/>
          <!-- Arching eyebrow -->
          <path d="M-12,14 Q-6,8 -2,13" stroke="#3c2818" stroke-width="2.5" fill="none"/>
          <path d="M4,12 Q10,6 15,12" stroke="#3c2818" stroke-width="2.5" fill="none"/>
          <!-- Wine glass -->
          <g transform="translate(56, 65)">
            <path d="M-16,-22 L16,-22 L10,2 L-10,2 Z" fill="#701220" stroke="#d8e0e6" stroke-width="2"/>
            <line x1="0" y1="2" x2="0" y2="28" stroke="#d8e0e6" stroke-width="2.5"/>
            <line x1="-12" y1="28" x2="12" y2="28" stroke="#d8e0e6" stroke-width="2.5"/>
          </g>
        </g>
        <!-- Iron cell bars foreground -->
        <g fill="#22252a">
          <rect x="120" y="0" width="14" height="400"/><rect x="235" y="0" width="14" height="400"/>
          <rect x="350" y="0" width="14" height="400"/><rect x="465" y="0" width="14" height="400"/>
          <rect x="580" y="0" width="14" height="400"/><rect x="695" y="0" width="14" height="400"/>
          <rect x="0" y="275" width="800" height="14"/>
        </g>
      </svg>
    `,
  },
  {
    id: "title_slam",
    kicker: "CRANE & CRANE INTERACTIVE PRESENTS",
    title: "Niles is Missing",
    caption: "Three rainy days. Eight Seattle landmarks. Eight cases of ransom wine. And one deeply imperiled gang of kidnappers.",
    sfx: "timeblock",
    durationMs: 5200,
    art: `
      <svg viewBox="0 0 800 400" class="pro-svg" aria-hidden="true">
        <defs>
          <radialGradient id="titleGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#4e2326"/>
            <stop offset="100%" stop-color="#120b09"/>
          </radialGradient>
        </defs>
        <rect width="800" height="400" fill="url(#titleGlow)"/>
        <rect x="36" y="36" width="728" height="328" fill="none" stroke="#d4ae5a" stroke-width="2" opacity="0.65"/>
        <text x="400" y="168" text-anchor="middle" font-family="Georgia, serif" font-size="60" fill="#f2e6ce" letter-spacing="4">NILES IS MISSING</text>
        <text x="400" y="218" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="24" fill="#d4ae5a">Frasier: Niles in Peril</text>
        <text x="400" y="278" text-anchor="middle" font-family="Georgia, serif" font-size="15" fill="#b8a586" letter-spacing="3">A 1999 SEATTLE MYSTERY ADVENTURE</text>
      </svg>
    `,
  },
];

export class ProloguePlayer {
  constructor(rootEl, game) {
    this.root = rootEl;
    this.game = game;
    this.index = 0;
    this.timer = null;
    this.onFinish = null;
    this.active = false;
    this._keyHandler = (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.skip();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this.next();
      }
    };
  }

  play(onFinish) {
    this.onFinish = onFinish;
    this.index = 0;
    this.active = true;
    this.root.classList.remove("hidden");
    window.addEventListener("keydown", this._keyHandler);
    this.game.audio.unlock();
    this.game.audio.playTrack("title");
    this._renderSlide();
  }

  _clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  _renderSlide() {
    this._clearTimer();
    const sc = PROLOGUE_SCENES[this.index];
    if (!sc) {
      this.finish();
      return;
    }
    if (sc.sfx === "timeblock") this.game.audio.playStinger("timeblock");
    else if (sc.sfx) this.game.audio.sfx(sc.sfx);

    const isLast = this.index === PROLOGUE_SCENES.length - 1;
    this.root.innerHTML = `
      <div class="prologue-frame" role="dialog" aria-label="Opening Cinematic">
        <div class="prologue-top">
          <span class="prologue-kicker">${sc.kicker}</span>
          <div class="prologue-dots">
            ${PROLOGUE_SCENES.map((_, i) => `<span class="pro-dot ${i <= this.index ? "on" : ""}"></span>`).join("")}
          </div>
          <button type="button" class="prologue-skip" id="pro-skip-btn">Skip Prologue ⏭</button>
        </div>
        <div class="prologue-stage">
          ${sc.art}
        </div>
        <div class="prologue-sub">
          <h3>${sc.title}</h3>
          <p>${sc.caption}</p>
          <div class="prologue-actions">
            <span class="prologue-progress"><i style="animation-duration:${sc.durationMs}ms"></i></span>
            <button type="button" class="gold-btn prologue-next-btn" id="pro-next-btn">${isLast ? "Begin Day 1 ▸" : "Next Scene ▸"}</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector("#pro-skip-btn").addEventListener("click", () => this.skip());
    this.root.querySelector("#pro-next-btn").addEventListener("click", () => this.next());

    this.timer = setTimeout(() => {
      if (this.active) this.next();
    }, sc.durationMs);
  }

  next() {
    this.index += 1;
    if (this.index >= PROLOGUE_SCENES.length) {
      this.finish();
    } else {
      this.game.audio.sfx("click");
      this._renderSlide();
    }
  }

  skip() {
    this.game.audio.sfx("click");
    this.finish();
  }

  finish() {
    this._clearTimer();
    this.active = false;
    window.removeEventListener("keydown", this._keyHandler);
    this.root.classList.add("hidden");
    const cb = this.onFinish;
    this.onFinish = null;
    cb?.();
  }
}
