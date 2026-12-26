#!/usr/bin/env python3
"""
Niles is Missing (1999 GK3 Edition) — Dynamic .STK Soundtrack Phrase Composer.
Generates humanized multi-track MIDI phrases (Frasier lounge jazz x Robert Holmes Gabriel Knight)
and renders them to studio-mastered 44.1kHz 192kbps CD-quality stereo MP3s in audio/phrases/.
"""
import os
import random
import struct
import subprocess

PPQ = 480
ROOT = os.path.dirname(os.path.abspath(__file__))
MIDI_DIR = os.path.join(ROOT, "midi")
PHRASE_DIR = os.path.join(ROOT, "phrases")
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
os.makedirs(MIDI_DIR, exist_ok=True)
os.makedirs(PHRASE_DIR, exist_ok=True)

NOTE_MAP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
RNG = random.Random(1999)


def n(name):
    letter = name[0].upper()
    rest = name[1:]
    acc = 0
    if rest and rest[0] in ("#", "b"):
        acc = 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return (int(rest) + 1) * 12 + NOTE_MAP[letter] + acc


def varlen(v):
    buf = [v & 0x7F]
    v >>= 7
    while v:
        buf.append((v & 0x7F) | 0x80)
        v >>= 7
    return bytes(reversed(buf))


def sw(beat_pos, ratio=0.63):
    whole = int(beat_pos)
    frac = beat_pos - whole
    if abs(frac - 0.5) < 0.01:
        return int((whole + ratio) * PPQ)
    return int(beat_pos * PPQ)


class MidiTrack:
    def __init__(self, name, channel, program=None, volume=100, pan=64, reverb=55, chorus=12):
        self.channel = channel
        self.events = []
        nb = name.encode("ascii", errors="ignore")
        self.events.append((0, 0, b"\xFF\x03" + varlen(len(nb)) + nb))
        if program is not None:
            self.events.append((0, 1, bytes([0xC0 | channel, program])))
        self.cc(0, 7, volume)
        self.cc(0, 10, pan)
        self.cc(0, 91, reverb)
        self.cc(0, 93, chorus)

    def cc(self, tick, ctrl, val):
        self.events.append((max(0, int(tick)), 2, bytes([0xB0 | self.channel, ctrl, max(0, min(127, int(val)))])))

    def note(self, start_tick, dur_tick, pitch, vel=80, humanize=True):
        jitter = RNG.randint(-9, 9) if humanize else 0
        v_jit = RNG.randint(-4, 4) if humanize else 0
        st = max(0, int(start_tick) + jitter)
        en = max(st + 14, st + int(dur_tick))
        v = max(1, min(127, int(vel) + v_jit))
        p = max(0, min(127, int(pitch)))
        self.events.append((st, 4, bytes([0x90 | self.channel, p, v])))
        self.events.append((en, 3, bytes([0x80 | self.channel, p, 0])))

    def chord(self, start_tick, dur_tick, pitches, vel=70, strum=16):
        for i, p in enumerate(pitches):
            self.note(start_tick + i * strum, max(24, dur_tick - i * strum), p, vel + (i % 2) * 3)

    def to_bytes(self):
        self.events.sort(key=lambda e: (e[0], e[1]))
        out = bytearray()
        last = 0
        for tick, _prio, raw in self.events:
            out.extend(varlen(max(0, tick - last)))
            out.extend(raw)
            last = tick
        out.extend(b"\x00\xFF\x2F\x00")
        return b"MTrk" + struct.pack(">I", len(out)) + bytes(out)


def write_and_render(stem_name, bpm, tracks, time_sig=(4, 4), eq_warm=True):
    mid_path = os.path.join(MIDI_DIR, f"{stem_name}.mid")
    wav_path = os.path.join(MIDI_DIR, f"{stem_name}.tmp.wav")
    mp3_path = os.path.join(PHRASE_DIR, f"{stem_name}.mp3")

    tempo_track = bytearray()
    us_per_beat = int(60_000_000 / bpm)
    num, den = time_sig
    den_pow = {1: 0, 2: 1, 4: 2, 8: 3}[den]
    tempo_track.extend(b"\x00\xFF\x58\x04" + bytes([num, den_pow, 24, 8]))
    tempo_track.extend(b"\x00\xFF\x51\x03" + us_per_beat.to_bytes(3, "big"))
    tempo_track.extend(b"\x00\xFF\x2F\x00")
    t0 = b"MTrk" + struct.pack(">I", len(tempo_track)) + bytes(tempo_track)
    header = b"MThd" + struct.pack(">IHHH", 6, 1, len(tracks) + 1, PPQ)
    with open(mid_path, "wb") as f:
        f.write(header)
        f.write(t0)
        for tr in tracks:
            f.write(tr.to_bytes())

    # Render through FluidR3_GM with rich hall reverb
    subprocess.run(
        ["fluidsynth", "-ni", "-g", "0.78", "-R", "1", "-C", "1", "-r", "44100", "-F", wav_path, SF2, mid_path],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    # 1999 CD-Quality Acoustic Studio Mastering Chain:
    # - Gentle warm bass shelf (+2.5dB @ 110Hz) for woody upright bass & cello
    # - Subtle de-harshing dip (-2.5dB @ 3.4kHz) to remove synthetic GM edge
    # - Warm silky top air (+1.5dB @ 9kHz) + subtle room warmth + smooth fade edges + -15 LUFS norm
    af = (
        "equalizer=f=110:t=h:w=120:g=2.5,"
        "equalizer=f=3400:t=q:w=1.4:g=-2.5,"
        "equalizer=f=9000:t=h:w=3000:g=1.5,"
        "aecho=0.88:0.86:38|64:0.16|0.10,"
        "loudnorm=I=-15.5:TP=-1.2:LRA=11"
    ) if eq_warm else "loudnorm=I=-16:TP=-1.5:LRA=11"

    subprocess.run(
        ["ffmpeg", "-y", "-i", wav_path, "-af", af, "-ar", "44100", "-b:a", "192k", mp3_path],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    os.remove(wav_path)
    sz = os.path.getsize(mp3_path) // 1024
    print(f"  [CD 192k] {stem_name}.mp3 ({sz} KB)")


def add_brushes(drums, bars, beats=4, ratio=0.63, intensity=0.9):
    for bar in range(bars):
        b0 = bar * beats
        if beats == 4:
            for off, note_id, v in [
                (0.0, 51, 64), (1.0, 51, 58), (1.5, 51, 48), (2.0, 51, 64), (3.0, 51, 58), (3.5, 51, 50),
                (1.0, 44, 54), (3.0, 44, 58), (0.0, 38, 34), (2.5, 38, 42), (0.0, 36, 52), (2.0, 36, 38),
            ]:
                drums.note(sw(b0 + off, ratio), 150, note_id, int(v * intensity))
        else:
            for off, note_id, v in [(0.0, 51, 46), (1.0, 44, 42), (2.0, 51, 44), (2.5, 38, 32), (0.0, 36, 40)]:
                drums.note(sw(b0 + off, ratio), 160, note_id, int(v * intensity))


# ---------------- 1. EXPLORE / MAIN THEME PHRASES ----------------
def make_explore_phrases():
    # Phrase A: Main "Crane & Cork" Leitmotif (Muted Trumpet + Piano + Upright Bass + Strings + Brushes)
    p = MidiTrack("Grand Piano", 0, 0, 96, 52, 60)
    b = MidiTrack("Upright Bass", 1, 32, 108, 64, 24)
    t = MidiTrack("Muted Trumpet", 2, 59, 92, 74, 68)
    s = MidiTrack("Chamber Strings", 3, 48, 66, 46, 84)
    d = MidiTrack("Brush Kit", 9, 40, 74, 64, 40)
    chords = [
        [n("C3"), n("Eb3"), n("G3"), n("Bb3"), n("D4")],
        [n("C3"), n("Eb3"), n("G3"), n("B3"), n("D4")],
        [n("F3"), n("Ab3"), n("C4"), n("Eb4"), n("G4")],
        [n("F3"), n("Ab3"), n("B3"), n("D4")],
    ]
    walk = [["C2", "Eb2", "G2", "B2"], ["C2", "G2", "Eb2", "E2"], ["F2", "Ab2", "C3", "B2"], ["G2", "F2", "D2", "B1"]]
    for bar in range(4):
        b0 = bar * 4
        p.chord(sw(b0), PPQ * 1.5, chords[bar], 68, 16)
        p.chord(sw(b0 + 1.5), PPQ * 0.9, chords[bar], 58, 12)
        p.chord(sw(b0 + 3.0), PPQ * 0.9, chords[bar], 60, 12)
        for i, bn in enumerate(walk[bar]):
            b.note(sw(b0 + i), int(PPQ * 0.92), n(bn), 92 - (i % 2) * 8)
        s.chord(sw(b0), PPQ * 3.9, [chords[bar][0] + 12, chords[bar][1] + 12, chords[bar][2] + 12], 54)
    # Final cadence resolution chord on bar 5 beat 1
    p.chord(sw(16), PPQ * 2.8, chords[0], 64, 20)
    b.note(sw(16), PPQ * 2.5, n("C2"), 86)
    s.chord(sw(16), PPQ * 2.8, [n("C4"), n("Eb4"), n("G4")], 48)
    for pos, dur, pit, vel in [
        (0.5, 0.5, "G4", 78), (1.0, 0.5, "Bb4", 82), (1.5, 1.4, "C5", 88), (3.0, 0.9, "D5", 84),
        (4.0, 1.5, "Eb5", 90), (5.5, 0.9, "D5", 82), (6.5, 1.3, "B4", 86),
        (8.0, 0.5, "C5", 82), (8.5, 0.5, "Eb5", 86), (9.0, 1.5, "G5", 92), (10.5, 1.2, "F5", 84),
        (12.0, 1.4, "Eb5", 86), (13.5, 0.9, "D5", 80), (14.5, 1.2, "B4", 82), (16.0, 2.4, "C5", 84),
    ]:
        t.note(sw(pos), int(dur * PPQ * 0.92), n(pit), vel)
    add_brushes(d, 4, 4, 0.63, 0.92)
    d.note(sw(16), 300, 51, 56)
    write_and_render("phr_crane_motif_a", 94, [p, b, t, s, d])

    # Phrase B: Reflective Piano & Cello Nocturnal Answer (no trumpet — GK3 quiet sleuthing feel!)
    p = MidiTrack("Grand Piano", 0, 0, 98, 56, 70)
    c = MidiTrack("Solo Cello", 1, 42, 86, 74, 78)
    b = MidiTrack("Upright Bass", 2, 32, 98, 60, 28)
    chords_b = [
        [n("Eb3"), n("G3"), n("Bb3"), n("D4"), n("F4")],
        [n("Ab3"), n("C4"), n("D4"), n("G4")],
        [n("D3"), n("F3"), n("Ab3"), n("C4")],
        [n("F3"), n("Ab3"), n("B3"), n("Eb4")],
    ]
    roots_b = ["Eb2", "Ab1", "D2", "G1"]
    for bar in range(4):
        b0 = bar * 4
        p.chord(sw(b0), PPQ * 2.2, chords_b[bar], 64, 24)
        p.chord(sw(b0 + 2.5), PPQ * 1.2, chords_b[bar], 54, 18)
        b.note(sw(b0), PPQ * 2.2, n(roots_b[bar]), 84)
        b.note(sw(b0 + 2.5), PPQ * 1.2, n(roots_b[bar]) + 7, 72)
    p.chord(sw(16), PPQ * 3.0, [n("C3"), n("Eb3"), n("G3"), n("D4")], 60, 28)
    b.note(sw(16), PPQ * 2.8, n("C2"), 80)
    for pos, dur, pit, vel in [
        (0.5, 2.0, "G3", 78), (2.5, 1.4, "Bb3", 82),
        (4.0, 2.0, "C4", 84), (6.0, 1.8, "G3", 76),
        (8.0, 1.8, "Ab3", 82), (10.0, 1.8, "F3", 76),
        (12.0, 2.0, "Eb3", 80), (14.0, 1.8, "D3", 78), (16.0, 2.8, "C3", 76),
    ]:
        c.note(sw(pos), int(dur * PPQ * 0.94), n(pit), vel)
    write_and_render("phr_crane_motif_b", 88, [p, c, b])

    # Phrase C: Cheeky Frasier Walking Bass & Rhodes Lounge Lick (short organic interlude!)
    r = MidiTrack("Rhodes EP", 0, 4, 96, 48, 50)
    b = MidiTrack("Upright Bass", 1, 32, 110, 64, 22)
    d = MidiTrack("Brush Kit", 9, 40, 82, 64, 34)
    walk_c = [["C2", "Eb2", "F2", "F#2"], ["G2", "Bb2", "A2", "Ab2"], ["G2", "F2", "Eb2", "D2"], ["C2", "G1", "C2", "C2"]]
    ch_c = [
        [n("C3"), n("Eb3"), n("G3"), n("Bb3")],
        [n("F3"), n("A3"), n("C4"), n("Eb4")],
        [n("F3"), n("Ab3"), n("B3"), n("D4")],
        [n("C3"), n("Eb3"), n("G3"), n("D4")],
    ]
    for bar in range(4):
        b0 = bar * 4
        for i, bn in enumerate(walk_c[bar]):
            if bar == 3 and i > 1:
                continue
            b.note(sw(b0 + i), int(PPQ * (1.8 if bar == 3 and i == 1 else 0.88)), n(bn), 96)
        r.chord(sw(b0 + 0.0), PPQ * 0.9, ch_c[bar], 72, 10)
        if bar < 3:
            r.chord(sw(b0 + 1.5), PPQ * 0.7, ch_c[bar], 64, 8)
            r.chord(sw(b0 + 3.0), PPQ * 0.7, ch_c[bar], 68, 8)
    add_brushes(d, 3, 4, 0.63, 0.95)
    d.note(sw(12), 260, 51, 66)
    write_and_render("phr_frasier_walk", 108, [r, b, d])

    # Phrase D: Robert Holmes Rainy Mystery Sigh (Solo Piano + Celesta + Soft Strings — very atmospheric!)
    p = MidiTrack("Solo Piano", 0, 0, 96, 58, 78)
    cel = MidiTrack("Celesta", 1, 8, 70, 38, 88)
    s = MidiTrack("Dark Strings", 2, 48, 60, 72, 88)
    s.chord(0, PPQ * 7.8, [n("C3"), n("G3"), n("B3")], 48)
    s.chord(PPQ * 8, PPQ * 7.5, [n("G2"), n("F3"), n("Ab3")], 50)
    for idx, pit in enumerate(["C3", "G3", "D4", "Eb4", "B4", "G4", "D4", "B3", "Ab3", "F3", "D3", "B2", "C3"]):
        p.note(int(idx * PPQ * 1.15), int(PPQ * 2.0), n(pit), 68 - (idx % 3) * 5)
    for idx, pit in enumerate(["G5", "B5", "D6", "Eb6"]):
        cel.note(int((2.5 + idx * 0.6) * PPQ), PPQ * 1.8, n(pit), 62 - idx * 5)
    for idx, pit in enumerate(["Ab5", "F5", "D5", "C5"]):
        cel.note(int((10.0 + idx * 0.6) * PPQ), PPQ * 2.0, n(pit), 60 - idx * 5)
    write_and_render("phr_holmes_sigh", 78, [p, cel, s])


# ---------------- 2. CAFÉ NERVOSA & PIKE PLACE PHRASES ----------------
def make_cafe_phrases():
    # Phrase A: Brisk Frasier Rhodes + Clarinet Swing
    r = MidiTrack("Rhodes EP", 0, 4, 96, 48, 48)
    cl = MidiTrack("Clarinet", 1, 71, 88, 70, 56)
    b = MidiTrack("Upright Bass", 2, 32, 108, 64, 22)
    d = MidiTrack("Brush Kit", 9, 40, 82, 64, 36)
    ch = [
        [n("F3"), n("A3"), n("C4"), n("E4"), n("G4")],
        [n("D3"), n("F3"), n("A3"), n("C4"), n("E4")],
        [n("G3"), n("Bb3"), n("D4"), n("F4"), n("A4")],
        [n("E3"), n("Bb3"), n("D4"), n("A4")],
    ]
    wk = [["F2", "A2", "C3", "E2"], ["D2", "F2", "A2", "Ab2"], ["G2", "Bb2", "D3", "Db3"], ["C2", "E2", "G2", "Bb2"]]
    for bar in range(4):
        b0 = bar * 4
        r.chord(sw(b0), PPQ * 1.2, ch[bar], 72, 10)
        r.chord(sw(b0 + 1.5), PPQ * 0.7, ch[bar], 64, 8)
        r.chord(sw(b0 + 2.5), PPQ * 1.1, ch[bar], 68, 10)
        for i, bn in enumerate(wk[bar]):
            b.note(sw(b0 + i), int(PPQ * 0.9), n(bn), 94 - (i % 2) * 8)
    r.chord(sw(16), PPQ * 2.6, ch[0], 70, 14)
    b.note(sw(16), PPQ * 2.4, n("F2"), 90)
    for pos, dur, pit, vel in [
        (0.0, 0.5, "A4", 82), (0.5, 0.5, "C5", 86), (1.0, 1.0, "E5", 88), (2.0, 0.5, "D5", 82), (2.5, 1.0, "C5", 84),
        (4.0, 0.5, "A4", 80), (4.5, 0.5, "G4", 78), (5.0, 1.2, "F4", 82), (6.5, 1.0, "E4", 78),
        (8.0, 0.5, "G4", 82), (8.5, 0.5, "Bb4", 86), (9.0, 1.0, "D5", 90), (10.5, 1.0, "C5", 84),
        (12.0, 0.5, "A4", 84), (12.5, 0.5, "G4", 80), (13.0, 1.8, "E4", 82), (16.0, 2.2, "F4", 84),
    ]:
        cl.note(sw(pos), int(dur * PPQ * 0.92), n(pit), vel)
    add_brushes(d, 4, 4, 0.63, 1.0)
    d.note(sw(16), 280, 51, 62)
    write_and_render("phr_cafe_swing_a", 112, [r, cl, b, d])

    # Phrase B: Warm Piano Trio Espresso Interlude (tritone sub + sly Holmes turnaround!)
    p = MidiTrack("Grand Piano", 0, 0, 98, 56, 54)
    b = MidiTrack("Upright Bass", 1, 32, 106, 64, 22)
    d = MidiTrack("Brush Kit", 9, 40, 76, 64, 34)
    ch2 = [
        [n("A3"), n("C4"), n("E4"), n("G4")],
        [n("Ab3"), n("C4"), n("Eb4"), n("Gb4")],
        [n("G3"), n("Bb3"), n("D4"), n("F4")],
        [n("E3"), n("Ab3"), n("Bb3"), n("Db4")],
    ]
    wk2 = [["A2", "G2", "E2", "Eb2"], ["Ab2", "Gb2", "Eb2", "D2"], ["G2", "A2", "Bb2", "B2"], ["C2", "G2", "E2", "Gb2"]]
    for bar in range(4):
        b0 = bar * 4
        p.chord(sw(b0), PPQ * 1.4, ch2[bar], 70, 14)
        p.chord(sw(b0 + 2.0), PPQ * 1.2, ch2[bar], 62, 12)
        for i, bn in enumerate(wk2[bar]):
            b.note(sw(b0 + i), int(PPQ * 0.9), n(bn), 92)
    p.chord(sw(16), PPQ * 2.8, [n("F3"), n("A3"), n("C4"), n("G4")], 68, 18)
    b.note(sw(16), PPQ * 2.6, n("F2"), 88)
    for pos, dur, pit, vel in [
        (0.5, 0.8, "C5", 82), (1.5, 1.2, "E5", 86), (4.0, 1.0, "Gb5", 84), (5.5, 1.4, "Eb5", 80),
        (8.0, 0.8, "D5", 82), (9.0, 1.0, "Bb4", 84), (12.0, 1.2, "Ab4", 84), (13.5, 1.2, "G4", 80), (16.0, 2.2, "A4", 82),
    ]:
        p.note(sw(pos), int(dur * PPQ * 0.9), n(pit), vel)
    add_brushes(d, 4, 4, 0.63, 0.88)
    d.note(sw(16), 260, 51, 56)
    write_and_render("phr_cafe_swing_b", 108, [p, b, d])


# ---------------- 3. NILES'S CELLAR & LE CIGARE VOLANT PHRASES (HOLMES GOTHIC) ----------------
def make_cellar_phrases():
    # Phrase A: Nylon Guitar & Grand Piano 3/4 Nocturnal Arpeggios
    p = MidiTrack("Solo Piano", 0, 0, 96, 58, 76)
    g = MidiTrack("Nylon Guitar", 1, 24, 90, 42, 72)
    s = MidiTrack("Dark Strings", 2, 48, 62, 70, 88)
    b = MidiTrack("Upright Bass", 3, 32, 86, 62, 40)
    arps = [
        ["A2", "E3", "B3", "C4", "E4", "B3"],
        ["A2", "E3", "G#3", "C4", "E4", "G#3"],
        ["F2", "C3", "A3", "B3", "E4", "A3"],
        ["E2", "B2", "F3", "G#3", "D4", "G#3"],
    ]
    for bar in range(4):
        b0 = bar * 3
        for step, pit in enumerate(arps[bar]):
            t = int((b0 + step * 0.5) * PPQ)
            p.note(t, int(PPQ * 1.2), n(pit), 68 + (6 if step == 0 else 0))
            if step % 2 == 0:
                g.note(t + 14, int(PPQ * 1.35), n(pit) + 12, 66)
        b.note(b0 * PPQ, int(PPQ * 2.5), n(arps[bar][0]), 82)
        s.chord(b0 * PPQ, int(PPQ * 2.95), [n(arps[bar][1]) + 12, n(arps[bar][2]) + 12, n(arps[bar][3]) + 12], 50)
    p.chord(12 * PPQ, PPQ * 3.0, [n("A2"), n("E3"), n("C4"), n("E4")], 64, 24)
    b.note(12 * PPQ, PPQ * 2.8, n("A2"), 78)
    write_and_render("phr_cellar_arp", 76, [p, g, s, b], time_sig=(3, 4))

    # Phrase B: Brooding Solo Cello + Celesta Lament (74°F Hospitality Merlot!)
    c = MidiTrack("Solo Cello", 0, 42, 94, 72, 82)
    p = MidiTrack("Grand Piano", 1, 0, 88, 52, 76)
    cel = MidiTrack("Celesta", 2, 8, 68, 38, 88)
    d = MidiTrack("Soft Brushes", 9, 40, 52, 64, 54)
    arps2 = [
        ["D2", "A2", "E3", "F3", "C4", "A3"],
        ["B1", "F2", "A2", "D3", "F3", "A2"],
        ["E2", "B2", "A3", "D4", "E4", "B3"],
        ["E2", "B2", "G#3", "F4", "D4", "B3"],
    ]
    for bar in range(4):
        b0 = bar * 3
        for step, pit in enumerate(arps2[bar]):
            p.note(int((b0 + step * 0.5) * PPQ), int(PPQ * 1.1), n(pit), 62)
    for pos, dur, pit, vel in [
        (0.0, 1.5, "E4", 86), (1.5, 1.5, "D4", 82), (3.0, 2.5, "C4", 84),
        (6.0, 1.5, "B3", 84), (7.5, 1.5, "D4", 88), (9.0, 2.8, "G#3", 90), (12.0, 2.8, "A3", 84),
    ]:
        c.note(int(pos * PPQ), int(dur * PPQ * 0.95), n(pit), vel)
    cel.note(int(3.0 * PPQ), PPQ * 2.0, n("F5"), 60)
    cel.note(int(9.0 * PPQ), PPQ * 2.2, n("G#5"), 64)
    cel.note(int(12.0 * PPQ), PPQ * 2.4, n("E5"), 58)
    add_brushes(d, 4, 3, 0.58, 0.65)
    write_and_render("phr_cellar_cello", 74, [c, p, cel, d], time_sig=(3, 4))


# ---------------- 4. SPACE NEEDLE & PIER 54 TENSION PHRASES ----------------
def make_tension_phrases():
    # Phrase A: Driving Noir Cello/Bass Ostinato + Brushed Pulse
    b = MidiTrack("Upright Bass", 0, 32, 110, 64, 28)
    c = MidiTrack("Cello Ostinato", 1, 42, 92, 52, 62)
    p = MidiTrack("Piano Stabs", 2, 0, 94, 72, 58)
    t = MidiTrack("Muted Trumpet", 3, 59, 92, 68, 66)
    d = MidiTrack("Brush Kit", 9, 40, 86, 64, 38)
    ost = ["C2", "C2", "Eb2", "G2", "C2", "C2", "F#2", "G2"] * 2
    for i, bn in enumerate(ost):
        b.note(sw(i), int(PPQ * 0.85), n(bn), 98)
        c.note(sw(i), int(PPQ * 0.7), n(bn) + 12, 82)
    for bar, ch in enumerate([
        [n("C3"), n("Eb3"), n("F#3"), n("A3")],
        [n("C3"), n("Eb3"), n("G3"), n("B3")],
        [n("Ab2"), n("C3"), n("Eb3"), n("G3")],
        [n("G2"), n("B2"), n("F3"), n("Ab3")],
    ]):
        p.chord(sw(bar * 4), PPQ * 1.4, ch, 78, 12)
        p.chord(sw(bar * 4 + 2.5), PPQ * 0.9, ch, 70, 10)
    for pos, dur, pit, vel in [
        (0.0, 0.5, "G4", 88), (0.5, 0.5, "F#4", 86), (1.0, 1.5, "G4", 94),
        (4.0, 1.0, "Bb4", 90), (5.5, 1.5, "G4", 88),
        (8.0, 1.2, "Eb5", 92), (9.5, 1.2, "D5", 88), (12.0, 2.2, "B4", 90),
    ]:
        t.note(sw(pos), int(dur * PPQ * 0.92), n(pit), vel)
    add_brushes(d, 4, 4, 0.62, 1.05)
    write_and_render("phr_tension_ostinato", 112, [b, c, p, t, d])


# ---------------- 5. EVENT STINGERS & ENDING ----------------
def make_stingers_and_ending():
    # Time Block Stinger: Cheeky Frasier jazz bumper -> Holmes Cm(maj7) celesta chime!
    p = MidiTrack("Grand Piano", 0, 0, 102, 56, 56)
    b = MidiTrack("Upright Bass", 1, 32, 110, 64, 24)
    t = MidiTrack("Muted Trumpet", 2, 59, 92, 74, 62)
    cel = MidiTrack("Celesta", 3, 8, 74, 42, 82)
    d = MidiTrack("Brush Kit", 9, 40, 84, 64, 38)
    for pos, dur, pit in [(0.0, 0.5, "G2"), (0.5, 0.5, "A2"), (1.0, 0.5, "B2"), (1.5, 0.5, "C3"),
                          (2.0, 0.5, "Eb3"), (2.5, 0.5, "D3"), (3.0, 0.5, "G2"), (4.0, 3.4, "C2")]:
        b.note(sw(pos), int(dur * PPQ * 0.9), n(pit), 102)
    p.chord(sw(0.0), PPQ * 0.45, [n("G3"), n("B3"), n("F4")], 84, 8)
    p.chord(sw(1.5), PPQ * 0.45, [n("C4"), n("Eb4"), n("G4"), n("Bb4")], 90, 8)
    p.chord(sw(2.5), PPQ * 0.45, [n("F3"), n("Ab3"), n("B3"), n("D4")], 86, 8)
    p.chord(sw(4.0), PPQ * 3.5, [n("C3"), n("Eb3"), n("G3"), n("B3"), n("D4")], 88, 22)
    for pos, dur, pit, vel in [(0.5, 0.45, "G4", 84), (1.0, 0.45, "Bb4", 88), (1.5, 0.8, "C5", 94),
                               (2.5, 0.45, "D5", 90), (3.0, 0.6, "Eb5", 92), (4.0, 2.6, "B4", 86)]:
        t.note(sw(pos), int(dur * PPQ), n(pit), vel)
    for i, pit in enumerate(["G5", "B5", "D6", "Eb6"]):
        cel.note(sw(4.25 + i * 0.35), PPQ * 1.4, n(pit), 70 - i * 6)
    for pos, nid, v in [(0.0, 38, 70), (1.5, 51, 82), (2.5, 38, 76), (4.0, 49, 72), (4.0, 36, 74)]:
        d.note(sw(pos), 220, nid, v)
    write_and_render("sting_timeblock", 122, [p, b, t, cel, d])

    # SIDNEY / Clue Discovery Stinger: Crisp Gabriel Knight celesta + warm piano harmonic resolution
    p = MidiTrack("Grand Piano", 0, 0, 96, 56, 76)
    cel = MidiTrack("Celesta", 1, 8, 86, 44, 88)
    s = MidiTrack("Strings", 2, 48, 68, 68, 86)
    p.chord(0, PPQ * 3.2, [n("C3"), n("G3"), n("D4"), n("Eb4"), n("B4")], 74, 24)
    s.chord(0, PPQ * 3.2, [n("C4"), n("G4"), n("B4")], 56)
    for i, pit in enumerate(["G5", "C6", "D6", "Eb6", "G6"]):
        cel.note(int(i * 0.24 * PPQ), PPQ * 1.6, n(pit), 76 - i * 4)
    write_and_render("sting_clue", 96, [p, cel, s])

    # Ending Triumph: Lush Eb Major Frasier Swing + Chamber Strings Finale!
    p = MidiTrack("Grand Piano", 0, 0, 100, 52, 62)
    b = MidiTrack("Upright Bass", 1, 32, 108, 64, 24)
    t = MidiTrack("Muted Trumpet", 2, 59, 92, 72, 64)
    s = MidiTrack("Warm Strings", 3, 48, 74, 48, 82)
    d = MidiTrack("Brush Kit", 9, 40, 82, 64, 38)
    ch_e = [
        [n("Eb3"), n("G3"), n("Bb3"), n("D4"), n("F4")],
        [n("C3"), n("Eb3"), n("G3"), n("Bb3"), n("D4")],
        [n("F3"), n("Ab3"), n("C4"), n("Eb4"), n("G4")],
        [n("D3"), n("Ab3"), n("C4"), n("G4")],
    ]
    wk_e = [["Eb2", "G2", "Bb2", "D2"], ["C2", "Eb2", "G2", "B1"], ["F2", "Ab2", "C3", "B2"], ["Bb1", "D2", "F2", "Ab2"]]
    for bar in range(4):
        b0 = bar * 4
        p.chord(sw(b0), PPQ * 1.4, ch_e[bar], 72, 14)
        p.chord(sw(b0 + 1.5), PPQ * 0.9, ch_e[bar], 64, 10)
        p.chord(sw(b0 + 3.0), PPQ * 0.9, ch_e[bar], 66, 12)
        for i, bn in enumerate(wk_e[bar]):
            b.note(sw(b0 + i), int(PPQ * 0.92), n(bn), 94)
        s.chord(sw(b0), PPQ * 3.9, [ch_e[bar][0] + 12, ch_e[bar][1] + 12, ch_e[bar][2] + 12], 58)
    p.chord(sw(16), PPQ * 3.5, ch_e[0], 76, 20)
    b.note(sw(16), PPQ * 3.2, n("Eb2"), 92)
    s.chord(sw(16), PPQ * 3.6, [n("Eb4"), n("G4"), n("Bb4"), n("D5")], 64)
    for pos, dur, pit, vel in [
        (0.5, 0.5, "Bb4", 84), (1.0, 0.5, "C5", 88), (1.5, 1.5, "Eb5", 94), (3.0, 0.9, "D5", 88),
        (4.0, 1.4, "C5", 88), (5.5, 0.9, "Bb4", 84), (6.5, 1.3, "G4", 86),
        (8.0, 0.5, "Ab4", 84), (8.5, 0.5, "Bb4", 88), (9.0, 1.5, "C5", 92), (10.5, 1.2, "Bb4", 86),
        (12.0, 1.4, "G4", 86), (13.5, 1.0, "F4", 84), (14.5, 1.2, "D4", 84), (16.0, 3.0, "Eb4", 90),
    ]:
        t.note(sw(pos), int(dur * PPQ * 0.92), n(pit), vel)
    add_brushes(d, 4, 4, 0.63, 0.95)
    d.note(sw(16), 360, 49, 70)
    write_and_render("phr_ending_triumph", 100, [p, b, t, s, d])


if __name__ == "__main__":
    print("Rendering GK3 .STK CD-Quality 192kbps Phrase Library...")
    make_explore_phrases()
    make_cafe_phrases()
    make_cellar_phrases()
    make_tension_phrases()
    make_stingers_and_ending()
    print("Done! All 11 mastered phrases written to", PHRASE_DIR)
