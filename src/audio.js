// Gabriel Knight 3-style Dynamic .STK Soundtrack Engine + Rain Ambience + WebAudio SFX.
// Parses INI-format .STK soundtrack scripts and dynamically sequences studio-mastered
// 192kbps CD-quality MP3 musical phrases with randomized organic pauses & event stingers.

export const STK_PATHS = {
  title: "audio/stk/TITLE.STK",
  explore: "audio/stk/EXPLORE.STK",
  cafe: "audio/stk/CAFE.STK",
  cellar: "audio/stk/CELLAR.STK",
  tension: "audio/stk/TENSION.STK",
  ending: "audio/stk/ENDING.STK",
};

export const STINGER_PATHS = {
  timeblock: "audio/phrases/sting_timeblock.mp3",
  clue: "audio/phrases/sting_clue.mp3",
};

// Tiny 1-sample silent WAV data URI used once on user gesture so iOS Safari switches
// its hardware audio session to Media Playback (audible even if the ringer switch is muted).
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export function parseStkIni(text) {
  const cfg = {
    name: "UNKNOWN",
    waitMinMs: 2000,
    waitMaxMs: 5000,
    noImmediateRepeat: true,
    volume: 0.78,
    nodes: [],
  };
  let section = null;
  let curNode = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith(";") || line.startsWith("#")) continue;
    if (line.startsWith("[") && line.endsWith("]")) {
      section = line.slice(1, -1).trim().toUpperCase();
      if (section.startsWith("NODE_")) {
        curNode = { id: section, type: "Play", clip: "", weight: 1, fadeInMs: 300 };
        cfg.nodes.push(curNode);
      } else {
        curNode = null;
      }
      continue;
    }
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim().toLowerCase();
    const val = line.slice(eq + 1).trim();

    if (section === "SOUNDTRACK") {
      if (key === "name") cfg.name = val;
      else if (key === "waitminms") cfg.waitMinMs = Number(val) || 2000;
      else if (key === "waitmaxms") cfg.waitMaxMs = Number(val) || 5000;
      else if (key === "noimmediaterepeat") cfg.noImmediateRepeat = val.toLowerCase() !== "false";
      else if (key === "volume") cfg.volume = Number(val) || 0.78;
    } else if (curNode) {
      if (key === "type") curNode.type = val;
      else if (key === "clip") curNode.clip = val;
      else if (key === "weight") curNode.weight = Math.max(1, Number(val) || 1);
      else if (key === "fadeinms") curNode.fadeInMs = Number(val) || 300;
    }
  }
  return cfg;
}

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.rainGain = null;
    this.muted = false;
    this.iosSessionPrimed = false;

    this.currentTrack = null;
    this.stkCache = new Map();
    this.rawCache = new Map();
    this.bufCache = new Map();
    this.activeSource = null;
    this.activeGain = null;
    this.nextTimer = null;
    this.lastClip = null;
    this.sessionToken = 0;
  }

  _primeIosPlaybackSession() {
    if (this.iosSessionPrimed) return;
    this.iosSessionPrimed = true;
    try {
      if (typeof navigator !== "undefined" && navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
    } catch {
      // ignore unsupported browsers
    }
    try {
      if (typeof Audio !== "undefined") {
        const silent = new Audio(SILENT_WAV_DATA_URI);
        silent.setAttribute?.("playsinline", "");
        silent.volume = 0.01;
        silent.play?.()?.catch?.(() => {});
      }
    } catch {
      // ignore headless/non-DOM environments
    }
  }

  _playSilentWebAudioPulse() {
    if (!this.ctx) return;
    try {
      const buf = this.ctx.createBuffer(1, 1, this.ctx.sampleRate || 44100);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }

  unlock() {
    this._primeIosPlaybackSession();

    if (this.ctx) {
      if (this.ctx.state !== "running") {
        this.ctx.resume().catch(() => {});
        this._playSilentWebAudioPulse();
      }
      if (this.currentTrack && !this.activeSource && !this.nextTimer) {
        const t = this.currentTrack;
        this.currentTrack = null;
        this.playTrack(t);
      }
      return;
    }

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
    }
    this._playSilentWebAudioPulse();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.88;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.85;
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.9;
    this.sfxGain.connect(this.master);

    this._initRain();

    if (this.currentTrack) {
      const t = this.currentTrack;
      this.currentTrack = null;
      this.playTrack(t);
    }
  }

  _initRain() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.042 * (Math.random() * 2 - 1)) / 1.042;
      data[i] = last * 1.65;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 980;
    filter.Q.value = 0.7;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.06;

    src.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    src.start();
  }

  setRainLevel(level) {
    if (!this.rainGain || !this.ctx) return;
    this.rainGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.35);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.unlock();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.06);
    }
    return this.muted;
  }

  async _loadStk(trackName) {
    const key = String(trackName || "explore").toLowerCase();
    if (this.stkCache.has(key)) return this.stkCache.get(key);
    const url = STK_PATHS[key] || STK_PATHS.explore;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Failed loading ${url}`);
    const parsed = parseStkIni(await resp.text());
    this.stkCache.set(key, parsed);
    return parsed;
  }

  async _fetchClipBytes(url) {
    if (this.rawCache.has(url)) return this.rawCache.get(url);
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Failed loading audio clip ${url}`);
    const arr = await resp.arrayBuffer();
    this.rawCache.set(url, arr);
    return arr;
  }

  async preloadTrack(trackName) {
    if (typeof fetch !== "function") return;
    try {
      const stk = await this._loadStk(trackName);
      const firstClip = stk.nodes[0]?.clip;
      if (firstClip) await this._fetchClipBytes(firstClip);
    } catch {
      // best-effort background warmup
    }
  }

  async _loadClipBuffer(url) {
    if (this.bufCache.has(url)) return this.bufCache.get(url);
    const arr = await this._fetchClipBytes(url);
    // Slice before decodeAudioData because WebAudio detaches the passed ArrayBuffer
    const decoded = await this.ctx.decodeAudioData(arr.slice(0));
    this.bufCache.set(url, decoded);
    return decoded;
  }

  _fadeOutActive(fadeSec = 0.65) {
    if (this.nextTimer) {
      clearTimeout(this.nextTimer);
      this.nextTimer = null;
    }
    if (this.activeSource && this.activeGain && this.ctx) {
      const oldSrc = this.activeSource;
      const oldGain = this.activeGain;
      const now = this.ctx.currentTime;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
        oldGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
        oldSrc.stop(now + fadeSec + 0.05);
      } catch {
        // already stopped
      }
    }
    this.activeSource = null;
    this.activeGain = null;
  }

  async playTrack(name) {
    const key = String(name || "explore").toLowerCase();
    if (this.currentTrack === key && (this.activeSource || this.nextTimer)) return;
    this.currentTrack = key;
    this.sessionToken += 1;
    const token = this.sessionToken;

    if (!this.ctx) return;
    if (this.ctx.state !== "running") {
      try {
        await this.ctx.resume();
      } catch {
        // will resume on next user gesture
      }
    }
    this._fadeOutActive(0.55);

    try {
      const stk = await this._loadStk(key);
      if (token !== this.sessionToken || !stk.nodes.length) return;
      this.musicGain.gain.setTargetAtTime(Math.min(1, (stk.volume ?? 0.78) * 1.1), this.ctx.currentTime, 0.2);
      this._scheduleNextPhrase(stk, token, 0);
    } catch {
      // Silently ignore if browser blocks offline fetch
    }
  }

  _pickNode(stk) {
    let pool = stk.nodes;
    if (stk.noImmediateRepeat && pool.length > 1 && this.lastClip) {
      const filtered = pool.filter((n) => n.clip !== this.lastClip);
      if (filtered.length) pool = filtered;
    }
    const totalW = pool.reduce((sum, n) => sum + (n.weight || 1), 0);
    let r = Math.random() * totalW;
    for (const node of pool) {
      r -= node.weight || 1;
      if (r <= 0) return node;
    }
    return pool[0];
  }

  _scheduleNextPhrase(stk, token, delayMs, retryCount = 0) {
    if (token !== this.sessionToken) return;
    if (this.nextTimer) clearTimeout(this.nextTimer);

    const startPhrase = async () => {
      this.nextTimer = null;
      if (token !== this.sessionToken || !this.ctx) return;
      if (this.ctx.state !== "running") {
        try {
          await this.ctx.resume();
        } catch {
          // ignore
        }
      }
      const node = this._pickNode(stk);
      if (!node || !node.clip) return;
      this.lastClip = node.clip;

      try {
        const buffer = await this._loadClipBuffer(node.clip);
        if (token !== this.sessionToken || !this.ctx) return;

        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const g = this.ctx.createGain();
        const now = this.ctx.currentTime;
        const fadeIn = Math.max(0.05, (node.fadeInMs || 300) / 1000);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(1.0, now + fadeIn);

        src.connect(g);
        g.connect(this.musicGain);
        src.start(now);

        this.activeSource = src;
        this.activeGain = g;

        src.onended = () => {
          if (token !== this.sessionToken) return;
          if (this.activeSource === src) {
            this.activeSource = null;
            this.activeGain = null;
          }
          const span = Math.max(0, stk.waitMaxMs - stk.waitMinMs);
          const wait = stk.waitMinMs + Math.random() * span;
          this._scheduleNextPhrase(stk, token, wait, 0);
        };
      } catch {
        if (token !== this.sessionToken || retryCount >= 2) return;
        this._scheduleNextPhrase(stk, token, 3000, retryCount + 1);
      }
    };

    if (delayMs <= 0) {
      startPhrase();
    } else {
      this.nextTimer = setTimeout(startPhrase, Math.max(50, delayMs));
    }
  }

  async playStinger(kind) {
    const url = STINGER_PATHS[kind];
    if (!url || !this.ctx || this.muted) return;
    try {
      const buffer = await this._loadClipBuffer(url);
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const g = this.ctx.createGain();
      g.gain.value = 0.9;
      src.connect(g);
      g.connect(this.master);
      src.start(this.ctx.currentTime);
    } catch {
      this.sfx("chime");
    }
  }

  _tone(freq, start, dur, type, vol, dest) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  sfx(kind) {
    if (!this.ctx || this.muted) return;
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
    }
    if (kind === "timeblock" || kind === "clue") {
      this.playStinger(kind);
      return;
    }
    const t = this.ctx.currentTime;
    if (kind === "click") {
      this._tone(520, t, 0.05, "triangle", 0.14, this.sfxGain);
    } else if (kind === "wheel") {
      this._tone(420, t, 0.05, "sine", 0.12, this.sfxGain);
      this._tone(640, t + 0.03, 0.06, "sine", 0.11, this.sfxGain);
    } else if (kind === "cork") {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.07);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.1);
    } else if (kind === "door") {
      // Heavy mahogany apartment door shut + brass deadbolt clack
      this._tone(110, t, 0.14, "triangle", 0.26, this.sfxGain);
      this._tone(78, t + 0.03, 0.18, "sine", 0.24, this.sfxGain);
      this._tone(680, t + 0.18, 0.05, "square", 0.11, this.sfxGain);
      this._tone(420, t + 0.24, 0.07, "triangle", 0.14, this.sfxGain);
    } else if (kind === "thunder") {
      // Rolling rainy Seattle thunderclap
      const len = Math.floor((this.ctx.sampleRate || 44100) * 1.4);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate || 44100);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 1.7);
        last = (last + 0.08 * (Math.random() * 2 - 1)) / 1.08;
        data[i] = last * env * 2.4;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 180;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
    } else if (kind === "bottle") {
      this._tone(1180, t, 0.12, "sine", 0.16, this.sfxGain);
      this._tone(1560, t + 0.07, 0.18, "sine", 0.14, this.sfxGain);
    } else if (kind === "points") {
      [523, 659, 784, 1046].forEach((f, i) => {
        this._tone(f, t + i * 0.06, 0.18, "triangle", 0.13, this.sfxGain);
      });
    } else if (kind === "bonmot") {
      [440, 554, 659, 880].forEach((f, i) => {
        this._tone(f, t + i * 0.045, 0.22, "sawtooth", 0.07, this.sfxGain);
      });
    } else if (kind === "bark") {
      this._tone(340, t, 0.07, "sawtooth", 0.16, this.sfxGain);
      this._tone(490, t + 0.08, 0.09, "sawtooth", 0.14, this.sfxGain);
    } else if (kind === "chime") {
      [392, 494, 587, 784].forEach((f, i) => {
        this._tone(f, t + i * 0.11, 0.45, "sine", 0.14, this.sfxGain);
      });
    } else if (kind === "error") {
      this._tone(185, t, 0.16, "sawtooth", 0.14, this.sfxGain);
      this._tone(145, t + 0.12, 0.22, "sawtooth", 0.12, this.sfxGain);
    } else if (kind === "sidney") {
      this._tone(880, t, 0.04, "square", 0.06, this.sfxGain);
      this._tone(1174, t + 0.04, 0.05, "square", 0.06, this.sfxGain);
    } else if (kind === "airhorn") {
      // Classic KACL Gonzo Sports Show Bulldog airhorn blast: HOOONK-HONK-HOOONK!
      const blasts = [[0, 0.14], [0.17, 0.11], [0.31, 0.28]];
      for (const [off, dur] of blasts) {
        this._tone(370, t + off, dur, "sawtooth", 0.12, this.sfxGain);
        this._tone(466, t + off, dur, "sawtooth", 0.1, this.sfxGain);
        this._tone(554, t + off, dur, "sawtooth", 0.08, this.sfxGain);
      }
    }
  }
}
