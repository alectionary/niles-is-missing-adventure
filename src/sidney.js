// KACL-780 "SIDNEY" Forensic Workstation — Handwriting Lab, Broadcast Audio Scrubber,
// Le Bouchon Rouge Seattle Map Triangulation, and Suspect/Vintage Dossiers.

export class SidneyUI {
  constructor(rootEl, game) {
    this.root = rootEl;
    this.game = game;
    this.activeTab = "handwriting";
    this.hwSelected = new Set();
    this.audioFound = new Set();
    this.mapPins = new Set();
  }

  open(defaultTab) {
    if (defaultTab) this.activeTab = defaultTab;
    this.game.audio.sfx("sidney");
    this.root.classList.remove("hidden");
    this.render();
  }

  close() {
    this.root.classList.add("hidden");
    this.game.audio.sfx("click");
  }

  render() {
    const st = this.game.state;
    const hwDone = !!st.flags.sidney_handwriting_done;
    const audioDone = !!st.flags.sidney_audio_done;
    const mapDone = !!st.flags.sidney_map_done;

    this.root.innerHTML = `
      <div class="sidney-window" role="dialog" aria-label="KACL-780 SIDNEY Workstation">
        <div class="sidney-titlebar">
          <div class="sidney-brand">
            <span class="sidney-led"></span>
            <strong>SIDNEY-780</strong>
            <span>KACL Forensic &amp; Broadcast Suite v3.99</span>
          </div>
          <button type="button" class="sidney-close" id="sidney-close-btn">✕ Close</button>
        </div>

        <div class="sidney-tabs" role="tablist">
          <button type="button" class="sidney-tab ${this.activeTab === "handwriting" ? "active" : ""}" data-tab="handwriting">
            1. Handwriting Lab ${hwDone ? "✓" : ""}
          </button>
          <button type="button" class="sidney-tab ${this.activeTab === "audio" ? "active" : ""}" data-tab="audio">
            2. On-Air Audio Lab ${audioDone ? "✓" : ""}
          </button>
          <button type="button" class="sidney-tab ${this.activeTab === "map" ? "active" : ""}" data-tab="map">
            3. Seattle Map Overlay ${mapDone ? "✓" : ""}
          </button>
          <button type="button" class="sidney-tab ${this.activeTab === "dossiers" ? "active" : ""}" data-tab="dossiers">
            4. Suspects &amp; Vintages
          </button>
        </div>

        <div class="sidney-body" id="sidney-body"></div>
      </div>
    `;

    this.root.querySelector("#sidney-close-btn").addEventListener("click", () => this.close());
    this.root.querySelectorAll(".sidney-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.tab;
        this.game.audio.sfx("sidney");
        this.render();
      });
    });

    const body = this.root.querySelector("#sidney-body");
    if (this.activeTab === "handwriting") this._renderHandwriting(body);
    else if (this.activeTab === "audio") this._renderAudio(body);
    else if (this.activeTab === "map") this._renderMap(body);
    else this._renderDossiers(body);
  }

  _renderHandwriting(el) {
    const st = this.game.state;
    const hasDocs = st.sidneyClues.ransom_note && st.sidneyClues.elevator_sign && st.sidneyClues.threat_napkin;
    const done = !!st.flags.sidney_handwriting_done;

    if (!hasDocs && !done) {
      el.innerHTML = `
        <div class="sidney-empty">
          <h3>Insufficient Handwriting Samples</h3>
          <p>Scan all three Cork Crew documents to run calligraphic matching:</p>
          <ul>
            <li>${st.sidneyClues.ransom_note ? "✓" : "○"} Piano Ransom Note (Elliott Bay Apartment)</li>
            <li>${st.sidneyClues.elevator_sign ? "✓" : "○"} Forged "Out of Order" Elevator Sign (Elliott Bay Lobby)</li>
            <li>${st.sidneyClues.threat_napkin ? "✓" : "○"} Café Nervosa Threat Napkin (Barista)</li>
          </ul>
        </div>
      `;
      return;
    }

    const traits = [
      { id: "cork_loop", label: "Little cork doodles replacing every dotted 'i'", valid: true },
      { id: "merlot_ink", label: "Cheap 1994 Merlot blotch along the right margin", valid: true },
      { id: "split_inf", label: "Theatrical cursive flourish & split infinitive phrasing", valid: true },
      { id: "typewriter", label: "IBM Selectric monospace ribbon strike", valid: false },
    ];

    el.innerHTML = `
      <div class="sidney-panel-grid">
        <div class="sidney-samples">
          <h4>Scanned Exhibits</h4>
          <div class="exhibit-card">
            <strong>EXHIBIT A · PIANO NOTE</strong>
            <p class="calligraphy">"Eight cases, or the fancy one gets it. — The Cork Crew"</p>
            <small>Margins stained with oxidized Merlot; little corks above each 'i'.</small>
          </div>
          <div class="exhibit-card">
            <strong>EXHIBIT B · ELEVATOR SIGN</strong>
            <p class="calligraphy">"OUT OF ORDER" (drawn with exuberant cork curls)</p>
            <small>Doorman insists he did not write it. Matching pen nib width.</small>
          </div>
          <div class="exhibit-card">
            <strong>EXHIBIT C · NERVOSA NAPKIN</strong>
            <p class="calligraphy">"KACL, top of the hour. Apologize on air."</p>
            <small>Barista remarked on the 'lovely hand' — identical cork-dust smudge.</small>
          </div>
        </div>
        <div class="sidney-controls">
          <h4>Forensic Match Analysis</h4>
          <p class="sidney-hint">Select the <strong>3 genuine shared traits</strong> linking all three documents to the Cork Crew's scribe:</p>
          <div class="trait-list">
            ${traits.map((t) => `
              <button type="button" class="trait-btn ${this.hwSelected.has(t.id) || (done && t.valid) ? "selected" : ""}" data-trait="${t.id}" ${done ? "disabled" : ""}>
                <span>${this.hwSelected.has(t.id) || (done && t.valid) ? "☑" : "☐"}</span> ${t.label}
              </button>
            `).join("")}
          </div>
          ${done
            ? `<div class="sidney-success">MATCH CONFIRMED (99.4%): All three notes were penned by the same theatrical scribe—matching the caterer crossed out in cork dust on Elliott Bay's directory! Report back to Roz at Café Nervosa.</div>`
            : `<button type="button" class="sidney-action" id="hw-verify-btn">Run Calligraphic Comparison</button>
               <div id="hw-feedback" class="sidney-feedback"></div>`
          }
        </div>
      </div>
    `;

    if (!done) {
      el.querySelectorAll(".trait-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.trait;
          if (this.hwSelected.has(id)) this.hwSelected.delete(id);
          else this.hwSelected.add(id);
          this.game.audio.sfx("sidney");
          this.render();
        });
      });
      el.querySelector("#hw-verify-btn").addEventListener("click", () => {
        const fb = el.querySelector("#hw-feedback");
        const ok =
          this.hwSelected.has("cork_loop") &&
          this.hwSelected.has("merlot_ink") &&
          this.hwSelected.has("split_inf") &&
          !this.hwSelected.has("typewriter");
        if (ok) {
          this.game.completeSidneyPuzzle("handwriting");
          this.render();
        } else {
          this.game.audio.sfx("error");
          fb.textContent = "Analysis inconclusive — check the three handwritten/stained anomalies and exclude the typewriter trait.";
        }
      });
    }
  }

  _renderAudio(el) {
    const st = this.game.state;
    const ready = !!st.flags.b5_letter || st.blockIndex >= 4;
    const done = !!st.flags.sidney_audio_done;

    if (!ready && !done) {
      el.innerHTML = `
        <div class="sidney-empty">
          <h3>No Broadcast Tape Loaded</h3>
          <p>Wait until Day 2 at <strong>KACL 780 AM</strong> and examine the <strong>Listener Letter Copy Cart</strong> to load the Cork Crew's anonymous call-in recording.</p>
        </div>
      `;
      return;
    }

    const markers = [
      { id: "m1", time: "00:08", pct: 20, label: "Band A · 1.2 kHz", clue: "Distant seagulls & Puget Sound bell buoy — near the waterfront." },
      { id: "m2", time: "00:19", pct: 52, label: "Band B · 2.4 kHz", clue: "Background shout: 'FISH FOR THE DOCTOR!' — recorded right beside Pike Place Market." },
      { id: "m3", time: "00:31", pct: 82, label: "Band C · 0.6 kHz", clue: "Rapid popping corks + heavy freight foghorn — a waterfront cellar!" },
    ];

    el.innerHTML = `
      <div class="audio-lab">
        <h4>KACL 780 AM · Anonymous Caller Tape (Track #04 — "Bring Brie")</h4>
        <p class="sidney-hint">Click all <strong>3 acoustic spike markers</strong> on the waveform to strip out studio static and isolate background ambience:</p>
        <div class="waveform-box">
          <div class="waveform-bars">
            ${Array.from({ length: 42 }, (_, i) => {
              const h = 18 + Math.abs(Math.sin(i * 0.72) * 58) + ((i * 13) % 18);
              return `<span style="height:${Math.round(h)}%"></span>`;
            }).join("")}
          </div>
          ${markers.map((m) => `
            <button type="button"
              class="wave-pin ${this.audioFound.has(m.id) || done ? "found" : ""}"
              style="left:${m.pct}%"
              data-pin="${m.id}">
              ${m.time}
            </button>
          `).join("")}
        </div>
        <div class="audio-readouts">
          ${markers.map((m) => `
            <div class="audio-card ${this.audioFound.has(m.id) || done ? "revealed" : ""}">
              <strong>${m.time} · ${m.label}</strong>
              <p>${this.audioFound.has(m.id) || done ? m.clue : "[ Unfiltered static — click marker on waveform ]"}</p>
            </div>
          `).join("")}
        </div>
        ${done
          ? `<div class="sidney-success">TAPE DECODED: The call originated right beside Pike Place Market—and links directly to a waterfront cellar! Return to Roz and go ON AIR to spring their trap.</div>`
          : ""
        }
      </div>
    `;

    if (!done) {
      el.querySelectorAll(".wave-pin").forEach((pin) => {
        pin.addEventListener("click", () => {
          this.audioFound.add(pin.dataset.pin);
          this.game.audio.sfx("cork");
          if (this.audioFound.size >= 3) {
            this.game.completeSidneyPuzzle("audio");
          }
          this.render();
        });
      });
    }
  }

  _renderMap(el) {
    const st = this.game.state;
    const ready = !!st.flags.b9_viewer;
    const done = !!st.flags.sidney_map_done;

    if (!ready && !done) {
      el.innerHTML = `
        <div class="sidney-empty">
          <h3>Le Bouchon Rouge · Seattle Sightline Overlay</h3>
          <p>To triangulate the Cork Crew's Waterfront Hideout, first reach the <strong>Space Needle Observation Deck</strong> on Day 3 and inspect the waterfront through the <strong>Coin-Operated Viewer</strong>.</p>
        </div>
      `;
      return;
    }

    const pins = [
      { id: "eb", x: 64, y: 26, label: "Elliott Bay Towers", desc: "Origin of cork-dust caterer trail" },
      { id: "cigar", x: 74, y: 58, label: "Le Cigare Volant", desc: "1982 Cellar & Brie Invoice hub" },
      { id: "needle", x: 46, y: 22, label: "Space Needle (245° WSW)", desc: "Viewer bearing to the Cork Flag" },
    ];
    const all3 = done || this.mapPins.size >= 3;

    el.innerHTML = `
      <div class="map-lab">
        <div class="map-header">
          <h4>Le Bouchon Rouge · Seattle Geometry Overlay</h4>
          <p class="sidney-hint">
            ${done
              ? "Triangulation locked onto Pier 54! Speak with Martin on the Observation Deck."
              : all3
                ? "All three vectors intersect! Click the glowing <strong>PIER 54 CORK FLAG</strong> intersection on the waterfront."
                : "Click the <strong>3 landmark anchors</strong> (Elliott Bay, Le Cigare Volant, Space Needle) to cast geometric sightlines across Seattle:"
            }
          </p>
        </div>
        <div class="seattle-svg-wrap">
          <svg viewBox="0 0 100 72" class="seattle-svg" aria-label="Seattle Triangulation Map">
            <rect x="0" y="0" width="100" height="72" fill="#0d1b24" />
            <!-- Puget Sound Water -->
            <path d="M 0 0 L 34 0 L 28 24 L 32 48 L 26 72 L 0 72 Z" fill="#132c3d" />
            <text x="5" y="64" fill="#4f7c99" font-size="4.2" font-family="Georgia">PUGET SOUND</text>
            <!-- Waterfront Piers -->
            <line x1="27" y1="36" x2="21" y2="38" stroke="#4f7c99" stroke-width="0.9" />
            <line x1="29" y1="45" x2="21" y2="48" stroke="#7eaac4" stroke-width="1.2" />
            <line x1="30" y1="54" x2="22" y2="57" stroke="#4f7c99" stroke-width="0.9" />
            <!-- Street grid -->
            <g stroke="#1d3544" stroke-width="0.35">
              <line x1="34" y1="15" x2="96" y2="15" />
              <line x1="32" y1="30" x2="96" y2="30" />
              <line x1="30" y1="45" x2="96" y2="45" />
              <line x1="28" y1="60" x2="96" y2="60" />
              <line x1="48" y1="4" x2="48" y2="70" />
              <line x1="64" y1="4" x2="64" y2="70" />
              <line x1="80" y1="4" x2="80" y2="70" />
            </g>
            <!-- Sightlines when pinned -->
            ${(done || this.mapPins.has("eb")) ? `<line x1="64" y1="26" x2="24" y2="46" stroke="#e6c36a" stroke-width="0.8" stroke-dasharray="2 1" />` : ""}
            ${(done || this.mapPins.has("cigar")) ? `<line x1="74" y1="58" x2="24" y2="46" stroke="#e6c36a" stroke-width="0.8" stroke-dasharray="2 1" />` : ""}
            ${(done || this.mapPins.has("needle")) ? `<line x1="46" y1="22" x2="24" y2="46" stroke="#6ef2c8" stroke-width="1.0" stroke-dasharray="2 1" />` : ""}

            ${pins.map((p) => `
              <g class="map-node ${this.mapPins.has(p.id) || done ? "pinned" : ""}" data-mnode="${p.id}" style="cursor:pointer">
                <circle cx="${p.x}" cy="${p.y}" r="3.1" fill="${this.mapPins.has(p.id) || done ? "#e6c36a" : "#2e5469"}" stroke="#f5e6c4" stroke-width="0.7" />
                <text x="${p.x + 4.2}" y="${p.y + 1.2}" fill="#f0e3c6" font-size="3.6" font-family="Georgia">${p.label}</text>
              </g>
            `).join("")}

            ${all3 ? `
              <g id="pier54-target" style="cursor:pointer">
                <circle cx="24" cy="46" r="4.6" fill="rgba(220, 62, 62, 0.35)" stroke="#ff6b6b" stroke-width="0.9" />
                <circle cx="24" cy="46" r="1.8" fill="#ff6b6b" />
                <text x="5" y="42" fill="#ffd98a" font-size="3.9" font-weight="bold" font-family="Georgia">PIER 54</text>
                <text x="5" y="46.5" fill="#ff9e9e" font-size="3.1" font-family="Georgia">CORK FLAG</text>
              </g>
            ` : ""}
          </svg>
        </div>
        ${done ? `<div class="sidney-success">COORDINATES LOCKED: Pier 54 Waterfront Warehouse — flying a literal cork flag. Talk to Martin before taking the Space Needle elevator down!</div>` : ""}
      </div>
    `;

    if (!done) {
      el.querySelectorAll("[data-mnode]").forEach((node) => {
        node.addEventListener("click", () => {
          this.mapPins.add(node.getAttribute("data-mnode"));
          this.game.audio.sfx("sidney");
          this.render();
        });
      });
      const target = el.querySelector("#pier54-target");
      if (target) {
        target.addEventListener("click", () => {
          this.game.completeSidneyPuzzle("map");
          this.render();
        });
      }
    }
  }

  _renderDossiers(el) {
    const st = this.game.state;
    const cards = [
      {
        name: "Niles Crane ('The Fancy One')",
        status: st.flags.b10_niles ? "Rescued (Reluctantly)" : "Missing since Tuesday",
        notes: st.flags.n2_done
          ? "Scored the Cork Crew's ransom Merlot a 72 out loud. Captors weeping."
          : st.flags.n1_done
            ? "Unbothered by captivity; currently critiquing cellar storage humidity (74°F)."
            : "Abducted by wine thieves demanding eight cases of vintage Bordeaux.",
      },
      {
        name: "The Cork Crew",
        status: st.flags.b10_done ? "Surrendered in Tears" : "Active Syndicate",
        notes: "Theatrical wine thieves wearing cork hats, paying Brie invoices in corks, and flying a cork flag. Led by The Broker, Cork Captain, and Head Sommelier.",
      },
      {
        name: "The Crossed-Out Caterer",
        status: st.flags.sidney_handwriting_done ? "Identified as Scribe" : "Unverified Lead",
        notes: st.flags.sidney_handwriting_done
          ? "Crossed out in cork dust on Elliott Bay's directory; penned the piano note, elevator sign, and Café Nervosa napkin in the same 'lovely hand.'"
          : "Spotted crossed out in cork dust on the Elliott Bay lobby directory.",
      },
      {
        name: "Martin Crane & Eddie",
        status: st.hasEddie ? "Eddie Deployed" : "At Elliott Bay",
        notes: "Martin insists he is not giving advice. Maintains an open tab with the Doorman and a 'no questions' key arrangement with Eddie.",
      },
      {
        name: "Roz Doyle & Daphne Moon",
        status: st.flags.b6_bag ? "Full Tactical Support" : "Allies",
        notes: "Roz refuses to let Frasier bleed during a ratings period. Daphne contributed a suspiciously dense Pike Place Market bag.",
      },
      {
        name: "Ransom Wine Ledger",
        status: `${st.bottles} Bottles Recovered`,
        notes: "Collect 16+ bottles across Seattle (including Eddie's hidden sniffs) to unlock the legendary Master Vintage Ending at Pier 54.",
      },
    ];

    el.innerHTML = `
      <div class="dossier-grid">
        ${cards.map((c) => `
          <div class="dossier-card">
            <div class="dossier-head">
              <strong>${c.name}</strong>
              <span class="dossier-tag">${c.status}</span>
            </div>
            <p>${c.notes}</p>
          </div>
        `).join("")}
      </div>
    `;
  }
}
