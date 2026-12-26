// Core game state, time blocks, inventory catalog, and localStorage persistence.

export const SAVE_KEY = "niles-missing-gk3-v1";

export const TIME_BLOCKS = [
  {
    id: "d1_b1",
    day: 1,
    dayLabel: "DAY 1 · TUESDAY",
    clock: "10:00 AM – 12:00 PM",
    title: "The Bolted Apartment",
    subtitle: "Elliott Bay Towers, Unit 1901",
    protagonist: "frasier",
    scene: "apartment",
    music: "explore",
    objectives: [
      { id: "piano", label: "Inspect the Steinway Grand Piano", flag: "b1_piano" },
      { id: "martin", label: "Consult Martin about the deadbolt", flag: "b1_martin" },
      { id: "eddie", label: "Retrieve the spare key from Eddie", flag: "b1_key" },
      { id: "door", label: "Unlock the apartment door and confront the hall", flag: "b1_done" },
    ],
  },
  {
    id: "d1_b2",
    day: 1,
    dayLabel: "DAY 1 · TUESDAY",
    clock: "12:00 PM – 2:00 PM",
    title: "Marble & Cork Dust",
    subtitle: "Elliott Bay Towers Lobby & Loading Dock",
    protagonist: "frasier",
    scene: "lobby",
    music: "explore",
    objectives: [
      { id: "sign", label: "Inspect the Directory and forged Elevator sign", flag: "b2_sign" },
      { id: "doorman", label: "Question the Doorman & settle Martin's open tab", flag: "b2_pass" },
      { id: "dock", label: "Unlock the Loading Dock and intercept the Sommelier", flag: "b2_done" },
    ],
  },
  {
    id: "d1_b3",
    day: 1,
    dayLabel: "DAY 1 · TUESDAY",
    clock: "2:00 PM – 4:00 PM",
    title: "A Lovely Hand",
    subtitle: "Café Nervosa",
    protagonist: "frasier",
    scene: "cafe",
    music: "cafe",
    objectives: [
      { id: "napkin", label: "Obtain the threat napkin from the Barista", flag: "b3_napkin" },
      { id: "sidney", label: "Match the handwriting in KACL-780 SIDNEY", flag: "sidney_handwriting_done" },
      { id: "roz", label: "Confirm the KACL broadcast plan with Roz & exit", flag: "b3_done" },
    ],
  },
  {
    id: "d1_niles",
    day: 1,
    dayLabel: "DAY 1 · TUESDAY NIGHT",
    clock: "9:00 PM – 10:00 PM",
    title: "Interlude I: Hospitality Merlot",
    subtitle: "An Undisclosed Waterfront Cellar",
    protagonist: "niles",
    scene: "niles_cell",
    music: "cellar",
    objectives: [
      { id: "taste", label: "Sniff & taste the captors' Hospitality Merlot", flag: "n1_tasted" },
      { id: "thermo", label: "Inspect the cellar thermometer & cork crate", flag: "n1_temp" },
      { id: "lecture", label: "Begin the corrective lecture with the Guard", flag: "n1_done" },
    ],
  },
  {
    id: "d2_b1",
    day: 2,
    dayLabel: "DAY 2 · WEDNESDAY",
    clock: "10:00 AM – 12:00 PM",
    title: "On Air Without Copy",
    subtitle: "KACL 780 AM Broadcast Booth",
    protagonist: "frasier",
    scene: "kacl",
    music: "explore",
    objectives: [
      { id: "cart", label: "Read the Listener Letter on the copy cart", flag: "b5_letter" },
      { id: "audio", label: "Scrub the Cork Crew call-in tape in SIDNEY", flag: "sidney_audio_done" },
      { id: "broadcast", label: "Deliver the live On-Air Taunt with Roz", flag: "b5_done" },
    ],
  },
  {
    id: "d2_b2",
    day: 2,
    dayLabel: "DAY 2 · WEDNESDAY",
    clock: "12:00 PM – 2:00 PM",
    title: "Bring Brie, Not the Police",
    subtitle: "Pike Place Market Arcade",
    protagonist: "frasier",
    scene: "pike",
    music: "cafe",
    objectives: [
      { id: "brie", label: "Inspect the Brie Stall & recover the cork-paid invoice", flag: "b6_invoice" },
      { id: "daphne", label: "Consult Daphne & accept her Market Bag", flag: "b6_bag" },
      { id: "arcade", label: "Clear the Arcade exit toward Le Cigare Volant", flag: "b6_done" },
    ],
  },
  {
    id: "d2_b3",
    day: 2,
    dayLabel: "DAY 2 · WEDNESDAY",
    clock: "2:00 PM – 5:00 PM",
    title: "Niles Is in Another Cellar",
    subtitle: "Le Cigare Volant & Private Cellar",
    protagonist: "frasier",
    scene: "dining",
    music: "cellar",
    objectives: [
      { id: "maitre", label: "Speak with the Maître d' at the podium", flag: "b7_maitre" },
      { id: "disguise", label: "Craft the Cork-Sommelier Disguise in Inventory", flag: "b7_disguise" },
      { id: "list", label: "Inspect the Wine List in disguise & enter the Cellar", flag: "b7_cellar_open" },
      { id: "rack82", label: "Open the 1982 Bordeaux Rack & defeat Head Sommelier", flag: "b7_done" },
    ],
  },
  {
    id: "d2_niles",
    day: 2,
    dayLabel: "DAY 2 · WEDNESDAY NIGHT",
    clock: "9:30 PM – 11:00 PM",
    title: "Interlude II: The Second Pour",
    subtitle: "Waterfront Cellar — Holding Cell",
    protagonist: "niles",
    scene: "niles_cell",
    music: "cellar",
    objectives: [
      { id: "pour2", label: "Sample the Second Pour of the ransom wine", flag: "n2_tasted" },
      { id: "score72", label: "Deliver the formal 72-out-of-100 verdict out loud", flag: "n2_done" },
    ],
  },
  {
    id: "d3_b1",
    day: 3,
    dayLabel: "DAY 3 · THURSDAY",
    clock: "10:00 AM – 12:00 PM",
    title: "Committed to the Bit",
    subtitle: "The Space Needle Observation Deck",
    protagonist: "frasier",
    scene: "needle",
    music: "tension",
    objectives: [
      { id: "viewer", label: "Use the Coin Viewer to spot the Cork Flag", flag: "b9_viewer" },
      { id: "map", label: "Triangulate the hideout in SIDNEY Map Overlay", flag: "sidney_map_done" },
      { id: "martin7", label: "Hear Martin's reluctant tactical advice", flag: "b9_martin" },
      { id: "captain", label: "Outmaneuver Cork Captain on the windy deck", flag: "b9_done" },
    ],
  },
  {
    id: "d3_b2",
    day: 3,
    dayLabel: "DAY 3 · THURSDAY",
    clock: "12:00 PM – 2:00 PM",
    title: "They Were in Peril",
    subtitle: "Pier 54 — The Waterfront Hideout",
    protagonist: "frasier",
    scene: "hideout",
    music: "tension",
    objectives: [
      { id: "key", label: "Retrieve the flung Cell Key from the table", flag: "b10_key" },
      { id: "niles", label: "Unlock the cell and convince Niles to leave", flag: "b10_niles" },
      { id: "broker", label: "Confront The Broker in the back room", flag: "b10_done" },
    ],
  },
];

export const ITEMS = {
  piano_cork: {
    id: "piano_cork",
    name: "Piano Cork",
    icon: "🍾",
    desc: "A cheap agglomerated wine cork jammed into Frasier's Steinway strings. Distinctively theatrical.",
    craftPart: true,
  },
  ransom_note: {
    id: "ransom_note",
    name: "Ransom Note",
    icon: "📜",
    desc: "'Eight cases, or the fancy one gets it. — The Cork Crew.' Split infinitive and a Bordeaux stain.",
  },
  spare_key: {
    id: "spare_key",
    name: "Damp Spare Key",
    icon: "🗝️",
    desc: "Martin's apartment spare key, sneezed up by Eddie. Smells faintly of saltines.",
  },
  gold_card: {
    id: "gold_card",
    name: "Crane Checkbook",
    icon: "💳",
    desc: "Frasier's embossed personal checkbook. Useful for civic diplomacy and Martin's lingering tabs.",
  },
  dock_pass: {
    id: "dock_pass",
    name: "Loading Dock Pass",
    icon: "🪪",
    desc: "The Doorman's brass magnetic keycard for Elliott Bay Towers' service dock.",
  },
  threat_napkin: {
    id: "threat_napkin",
    name: "Threat Napkin",
    icon: "🧻",
    desc: "Café Nervosa cocktail napkin: 'KACL, top of the hour.' Written in an unsettlingly lovely hand.",
  },
  apron: {
    id: "apron",
    name: "Sommelier Apron",
    icon: "🧥",
    desc: "A crisp burgundy-and-black service apron. Smells of espresso and understated superiority.",
    craftPart: true,
  },
  listener_letter: {
    id: "listener_letter",
    name: "Listener Letter",
    icon: "✉️",
    desc: "'The fancy one is at Pike Place. Bring Brie, not the police.' Clearly personal.",
  },
  brie_wheel: {
    id: "brie_wheel",
    name: "Wheel of Brie",
    icon: "🧀",
    desc: "Triple-crème French Brie wrapped in red rind wax. Soft, pungent, and suspiciously malleable.",
    craftPart: true,
  },
  cigar_invoice: {
    id: "cigar_invoice",
    name: "Cork-Paid Invoice",
    icon: "🧾",
    desc: "Pike Place Cheese Stall invoice: 'Bill to: Le Cigare Volant. Paid in corks.'",
  },
  market_bag: {
    id: "market_bag",
    name: "Daphne's Market Bag",
    icon: "👜",
    desc: "Heavy canvas tote filled with turnips and cast-iron intent. 'If you swing it, I saw nothing.'",
  },
  eddie_fur: {
    id: "eddie_fur",
    name: "Tuft of Eddie's Fur",
    icon: "🐾",
    desc: "A surprisingly dignified tuft of Jack Russell fur. In a pinch, indistinguishable from a goatee.",
    craftPart: true,
  },
  sommelier_disguise: {
    id: "sommelier_disguise",
    name: "Cork-Sommelier Disguise",
    icon: "🥸",
    desc: "Eddie's fur affixed with Brie wax, Piano Cork lapel crest, and stolen apron. Peak 1999 desperation.",
  },
  needle_token: {
    id: "needle_token",
    name: "Needle Lift Token",
    icon: "🪙",
    desc: "Stamped brass observation deck pass dropped by the defeated Head Sommelier.",
  },
  cell_key: {
    id: "cell_key",
    name: "Flung Cell Key",
    icon: "🔑",
    desc: "Thrown violently against the brick wall by a weeping kidnapper who then apologized to it.",
  },
};

export const DISGUISE_PARTS = ["piano_cork", "brie_wheel", "eddie_fur", "apron"];

export const INITIAL_NOTES = [
  "Tuesday, 10:00 AM: Niles is missing, and my apartment door has been bolted from the hall.",
];

export function createInitialState() {
  return {
    blockIndex: 0,
    scene: "apartment",
    score: 0,
    maxScore: 500,
    palate: 100,
    bottles: 0,
    bulldogCalls: 0,
    hasEddie: false,
    witUpgraded: false,
    wearingDisguise: false,
    selectedItem: null,
    inventory: ["gold_card"],
    flags: {},
    notes: [...INITIAL_NOTES],
    unlockedScenes: ["apartment"],
    sidneyUnlocked: false,
    sidneyClues: {
      ransom_note: false,
      elevator_sign: false,
      threat_napkin: false,
      listener_letter: false,
      cigar_invoice: false,
      cork_flag: false,
    },
    startedAt: Date.now(),
    elapsedMs: 0,
    completed: false,
  };
}

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.blockIndex !== "number") return null;
    return { ...createInitialState(), ...parsed };
  } catch {
    return null;
  }
}

export function saveGameState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getBlock(state) {
  return TIME_BLOCKS[Math.min(state.blockIndex, TIME_BLOCKS.length - 1)];
}

export function isBlockReadyToAdvance(state) {
  const b = getBlock(state);
  return b.objectives.every((o) => !!state.flags[o.flag]);
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// ============================================================================
// Bulletproof Deep-Link URL Save Codec (#save=<base64url>)
// ============================================================================
function bytesToBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(str) {
  const padLen = (4 - (str.length % 4)) % 4;
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeStateToToken(state) {
  const payload = {
    v: 1,
    b: state.blockIndex ?? 0,
    sc: state.scene || "apartment",
    s: state.score ?? 0,
    p: state.palate ?? 100,
    bt: state.bottles ?? 0,
    bc: state.bulldogCalls ?? 0,
    ed: state.hasEddie ? 1 : 0,
    wu: state.witUpgraded ? 1 : 0,
    wd: state.wearingDisguise ? 1 : 0,
    sel: state.selectedItem || null,
    inv: Array.isArray(state.inventory) ? state.inventory : ["gold_card"],
    fl: state.flags || {},
    nt: Array.isArray(state.notes) ? state.notes : [],
    un: Array.isArray(state.unlockedScenes) ? state.unlockedScenes : ["apartment"],
    su: state.sidneyUnlocked ? 1 : 0,
    scl: state.sidneyClues || {},
    el: state.elapsedMs || Math.max(0, Date.now() - (state.startedAt || Date.now())),
    cp: state.completed ? 1 : 0,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return bytesToBase64Url(bytes);
}

export function extractSaveToken(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  const hashMatch = trimmed.match(/[#?&]save=([A-Za-z0-9_-]+)/);
  if (hashMatch) return hashMatch[1];
  if (/^save=([A-Za-z0-9_-]+)$/.test(trimmed)) return trimmed.slice(5);
  if (/^[A-Za-z0-9_-]{16,}$/.test(trimmed)) return trimmed;
  return null;
}

export function decodeStateFromToken(tokenOrUrl) {
  try {
    const token = extractSaveToken(tokenOrUrl);
    if (!token) return null;
    const json = new TextDecoder().decode(base64UrlToBytes(token));
    const d = JSON.parse(json);
    if (!d || d.v !== 1 || typeof d.b !== "number") return null;

    const base = createInitialState();
    const blockIndex = Math.max(0, Math.min(TIME_BLOCKS.length - 1, Math.floor(d.b)));
    return {
      ...base,
      blockIndex,
      scene: typeof d.sc === "string" ? d.sc : TIME_BLOCKS[blockIndex].scene,
      score: Math.max(0, Math.min(base.maxScore, Number(d.s) || 0)),
      palate: Math.max(0, Math.min(100, typeof d.p === "number" ? d.p : 100)),
      bottles: Math.max(0, Number(d.bt) || 0),
      bulldogCalls: Math.max(0, Number(d.bc) || 0),
      hasEddie: !!d.ed,
      witUpgraded: !!d.wu,
      wearingDisguise: !!d.wd,
      selectedItem: typeof d.sel === "string" && ITEMS[d.sel] ? d.sel : null,
      inventory: Array.isArray(d.inv) ? d.inv.filter((id) => !!ITEMS[id]) : base.inventory,
      flags: d.fl && typeof d.fl === "object" ? { ...d.fl } : {},
      notes: Array.isArray(d.nt) && d.nt.length ? d.nt.map(String) : base.notes,
      unlockedScenes: Array.isArray(d.un) && d.un.length ? d.un.map(String) : base.unlockedScenes,
      sidneyUnlocked: !!d.su,
      sidneyClues: { ...base.sidneyClues, ...(d.scl && typeof d.scl === "object" ? d.scl : {}) },
      elapsedMs: Math.max(0, Number(d.el) || 0),
      startedAt: Date.now() - Math.max(0, Number(d.el) || 0),
      completed: !!d.cp,
    };
  } catch {
    return null;
  }
}

export function buildSaveUrl(state, currentHref = "") {
  const token = encodeStateToToken(state);
  const cleanBase = String(currentHref || "").split("#")[0].split("?")[0];
  return `${cleanBase}#save=${token}`;
}
