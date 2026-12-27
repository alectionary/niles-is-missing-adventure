# Niles is Missing — 1999 3D Mystery Adventure

*Frasier: Niles in Peril* — a spiritual successor to the Game Boy cartridge [`alectionary/niles-is-missing`](https://github.com/alectionary/niles-is-missing), reimagined with the same title, cast, Seattle landmarks, ransom plot, and Act 3 twist as a **1999 *Gabriel Knight 3*-style low-poly 3D time-block mystery adventure**.

Static files only (Three.js is vendored locally in `vendor/`). No build step, no backend, no CDN.

## Play Locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. ES modules require HTTP.

## Deploy on GitHub Pages

1. Open repository **Settings → Pages**.
2. Set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Controls

| Input | Action |
| --- | --- |
| **Left-click 3D object / NPC** | Open the radial **Context Verb Wheel** (Look, Talk, Take/Use, Use Item, Sniff/Taste, Bon Mot, Send Eddie) |
| **Left-click floor** | Walk Frasier (or Niles) to that spot |
| **Left-click drag** | **GK3 Glide Camera** — move left/right to turn, push up/down to glide forward/backward |
| **Right-click drag / Shift + drag** | Tilt camera pitch up/down and strafe left/right |
| **WASD / Arrow keys / Q & E / R & F** | Keyboard glide, turn, and elevation |
| **Scroll wheel / Z & X (`🔍+` / `🔍−`)** | Glide forward/backward and optically zoom camera lens (`24°–56°`) |
| **C** | Toggle Free Camera vs. Orbit Camera |
| **Space / Enter / Click** | Advance dialogue |
| **Esc** | Close Verb Wheel, Drawer, or SIDNEY Terminal |

## Features

* **3 Rainy Days · 10 Time Blocks:** Tuesday morning through Thursday afternoon across all 8 original Seattle locations (**Elliott Bay Apartment**, **Lobby & Loading Dock**, **Café Nervosa**, **KACL 780 AM**, **Pike Place Market**, **Le Cigare Volant + Hidden 1982 Cellar**, **Space Needle Observation Deck**, and **Pier 54 Waterfront Hideout**).
* **1999 *Gabriel Knight 3* Craft & Tactile Investigation:** Faceted low-poly sculpted characters and props (curved S-body Steinway Grand Piano with harp & pedals, rolled-arm sofa, fluted Corinthian columns, iron-hooped oak barrels, ornate chandelier), solid **3D obstacle collision & local steering** for actors and camera, automatic **inspection camera zoom** + optical `🔍+`/`🔍−` zoom controls, hover rim highlights, and an interactive **🔎 Close-Up Forensic Clue Loupe** on signature physical evidence.
* **Playable Niles Interludes:** Step into Niles's wingtips on Tuesday & Wednesday nights inside the holding cell to critique the captors' 74°F cellar and score their ransom Merlot a **72 out loud**.
* **KACL-780 SIDNEY Workstation:** Interactive 1999 desktop suite featuring the **Handwriting Lab**, **On-Air Audio Scrubber**, **Le Bouchon Rouge Seattle Map Triangulation**, and live **Suspect & Vintage Dossiers**.
* **GK3 Disguise Workbench:** Assemble a shameless **Cork-Sommelier Disguise** from Eddie's fur, triple-crème Brie wax, the piano cork, and a service apron to bluff past Le Cigare Volant's Maître d'.
* **Bulldog's *Gonzo Sports Show* Clue Line (`📞 Bulldog`):** Stuck on a puzzle? Mortify Frasier (or Niles) by calling Bob "Bulldog" Briscoe live on KACL 780 AM under increasingly paper-thin fake aliases (*"François from Queen Anne"*, *"Reginald from Mercer Island"*). Bulldog immediately blows your cover with an airhorn (`HOOONK!`), delivers a context-aware sports-metaphor nudge, offers a full spoiler at a tiny `-2` Palate dignity cost, and tracks your public humiliation in the End-of-Case Report.
* **Authentic *Gabriel Knight 3* `.STK` Dynamic Soundtrack (`audio/stk/*.stk`):** Inspired by Sierra's original INI-format `.STK` music architecture, `src/audio.js` parses real `.STK` scripts (`EXPLORE.STK`, `CAFE.STK`, `CELLAR.STK`, `TENSION.STK`, `TITLE.STK`, `ENDING.STK`) that dynamically sequence studio-mastered 192 kbps CD-quality MP3 phrases (`audio/phrases/`) with organic randomized rainy-Seattle pauses and event stingers—fusing *Frasier* lounge swing with Robert Holmes's *Gabriel Knight* chamber noir. Source `.mid` scores live in `audio/midi/` so any phrase can be swapped with live DAW recordings.
* **Skippable 3-Page Painted *Gabriel Knight 3* Graphic Novel Prologue (`🎬 Watch Prologue`):** Nine custom-painted gouache/watercolor panels arranged across three warm vintage comic-paper pages with clean gutters, delicate oval speech bubbles, manual page turns (`←`/`→`/`Space` or on-screen controls), and synced `.STK` noir rain ambience—depicting Niles's rainy abduction outside Le Cigare Volant, the midnight Steinway break-in, Eddie guarding the spare keys, and Niles critiquing his warm Merlot in the cellar (skippable anytime via `Esc` or `Skip Prologue`).
* **Bulletproof Deep-Link URL Saving (`💾`):** Every save persists to `localStorage` AND encodes your full case state into a shareable `#save=...` deep-link URL—bookmark, copy, paste, or AirDrop directly between Mac, PC, and iPhone to resume at the exact same moment.
* **Dual Endings:** Recover **16+ Ransom Bottles** (using Eddie's hidden sniffs across Seattle) to unlock the Master Vintage Ending where The Cork Crew pays Frasier to remove Niles *in quiet*.
