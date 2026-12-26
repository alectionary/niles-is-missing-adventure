// Bob "Bulldog" Briscoe's KACL 780 AM "Gonzo Sports Show" — Context-Aware Comedic Clue System!
import { DISGUISE_PARTS, ITEMS, getBlock } from "./state.js";

const L = (speaker, text) => ({ speaker, text });

const FRASIER_ALIASES = [
  { alias: "François from Queen Anne", roast: "FRANÇOIS?! HOOONK!! HEY SEATTLE, IT'S DOC CRANE DOING HIS PHONY FRENCH VOICE AGAIN!!" },
  { alias: "Reginald from Mercer Island", roast: "REGINALD?! WOOF-WOOF!! EVERYBODY TURN UP 780 AM—FRASIER'S STUCK ON A PUZZLE AGAIN!!" },
  { alias: "Sigmund from Capitol Hill", roast: "SIGMUND?! HOOONK!! DON'T TOUCH THAT DIAL, FOLKS—MY LEAD-IN HOST IS CALLING A SPORTS SHOW FOR LIFE ADVICE!!" },
  { alias: "A Concerned Vinophile Who Definitely Doesn't Own a Steinway", roast: "HAHAHAHA!! DOC, YOU LITERALLY JUST SAID 'VINOPHILE' ON THE GONZO SPORTS SHOW!! CALLER ONE, YOU'RE BUSTED!!" },
  { alias: "Fred from Belltown", roast: "FRED?! DOC, EVEN ROZ IS LAUGHING THROUGH THE GLASS RIGHT NOW!! WHAT'S GOT YOUR LOAFERS IN A KNOT THIS TIME?!" },
];

const NILES_ALIASES = [
  { alias: "Nigel—calling from a horribly warm cellar", roast: "NIGEL?! HOOONK!! WAIT A SECOND—IS THAT FRASIER'S FANCY LITTLE BROTHER CALLING FROM A KIDNAPPER'S BASEMENT?!" },
  { alias: "An Anonymous Oenophile in Captivity", roast: "WOOF!! SEATTLE, THE HOSTAGE HIMSELF IS ON LINE TWO COMPLAINING ABOUT MERLOT!! THIS IS RADIO GOLD!!" },
];

function getCurrentClue(state) {
  const b = getBlock(state);
  const f = state.flags;

  // DAY 1 · BLOCK 1: APARTMENT
  if (b.id === "d1_b1") {
    if (!f.b1_piano) {
      return {
        nudge: "Look, Doc, stop pacing the paint and check your giant shiny piano! Somebody jammed a flag on the play right inside the strings!",
        spoiler: "Click the Steinway Grand Piano in the living room and choose Look or Take / Use to recover the Piano Cork and Ransom Note.",
      };
    }
    if (!f.b1_martin) {
      return {
        nudge: "You're locked in your own end zone, Doc! Quit sulking and huddle up with your old man in the plaid recliner—ex-cops always keep a spare playbook!",
        spoiler: "Click Martin Crane in his green-plaid recliner and select Talk. He'll admit where the spare key is hidden.",
      };
    }
    if (!f.b1_key) {
      return {
        nudge: "THIS STINKS! THIS IS TOTAL BS! Oh—wait, Martin literally told you the dog's sitting on the ball! Go press the terrier!",
        spoiler: "Click Eddie beside Martin's chair and choose Take / Use so he sneezes up the Damp Spare Key and joins your party.",
      };
    }
    return {
      nudge: "You got the key, Doc—stop admiring your mahogany! Hit the deadbolted front door and come out swinging with a Bon Mot!",
      spoiler: "Use camera preset '3. Martin & Door', click the Deadbolted Front Door, choose Take / Use, and pick the Bon Mot + Eddie option.",
    };
  }

  // DAY 1 · BLOCK 2: LOBBY
  if (b.id === "d1_b2") {
    if (!f.b2_sign) {
      return {
        nudge: "First rule of scouting: read the scoreboard! Check out that phony 'Out of Order' sign on the brass elevator—and peek at the lobby directory while you're at it!",
        spoiler: "Click the Forged 'Out of Order' Elevator (center back wall) and choose Look to scan the cork-doodle handwriting into SIDNEY.",
      };
    }
    if (!f.b2_pass) {
      return {
        nudge: "The Doorman's playing zone defense, Doc! Talk to him behind the concierge desk and square up your dad's legendary open tab!",
        spoiler: "Click The Doorman at the desk, choose Talk, and settle Martin's open tab (checkbook or Bon Mot) to get the Loading Dock Pass.",
      };
    }
    return {
      nudge: "Pass in hand—sprint for the Loading Dock Door on the right wall and tackle that cork-popping sommelier!",
      spoiler: "Use camera preset '3. Doorman & Dock', click the Loading Dock Door, and choose Take / Use to confront the Sommelier.",
    };
  }

  // DAY 1 · BLOCK 3: CAFÉ NERVOSA
  if (b.id === "d1_b3") {
    if (!f.b3_napkin) {
      return {
        nudge: "Quit staring out at the rain, Doc! Walk up to the Barista behind the espresso counter—he's holding a hot tip on a cocktail napkin!",
        spoiler: "Click The Barista & Espresso Bar and choose Talk to get the Threat Napkin. (Bonus: grab the Spare Service Apron on the right back wall too!)",
      };
    }
    if (!f.sidney_handwriting_done) {
      return {
        nudge: "Time for film study! Pop open that fancy SIDNEY computer button up top and match the handwriting traits on all three Cork Crew notes!",
        spoiler: "Click '🖥️ SIDNEY' in the top bar → Handwriting Lab. Select the 3 handwritten/stained traits (cork doodles, Merlot blotch, cursive split infinitive)—NOT the IBM typewriter—and click Run.",
      };
    }
    if (!f.b3_roz_ok) {
      return {
        nudge: "You nailed the tape review—now check in with Roz at her café table before you hit the sidewalk!",
        spoiler: "Click Roz Doyle at her table and choose Talk to confirm the KACL broadcast plan.",
      };
    }
    return {
      nudge: "Roz cleared you for kickoff! Head out the Sidewalk Exit on the right wall!",
      spoiler: "Click the Sidewalk Exit door on the right wall of Café Nervosa and choose Take / Use.",
    };
  }

  // DAY 1 NIGHT: NILES INTERLUDE I
  if (b.id === "d1_niles") {
    if (!f.n1_tasted) {
      return {
        nudge: "Hey Fancy! Quit whining about the bars and actually taste that junk wine on the stool so you got ammo to trash-talk the guard!",
        spoiler: "Click the Hospitality Merlot on the wooden tasting table inside the cell and choose Sniff / Taste.",
      };
    }
    if (!f.n1_temp) {
      return {
        nudge: "Scout the stadium conditions, Niles! Check that big brass thermometer bolted to the left brick wall—74 degrees?!",
        spoiler: "Click the Cellar Thermometer (74°F!) on the left wall and choose Look.",
      };
    }
    return {
      nudge: "Now go full trash-talk on that pacing Cork Crew Guard through the bars! Hit him with the temperature, the Merlot, AND the grammar!",
      spoiler: "Click the Cork Crew Guard pacing outside the bars, choose Talk, and select the oenological critique choice.",
    };
  }

  // DAY 2 · BLOCK 5: KACL 780 AM
  if (b.id === "d2_b1") {
    if (!f.b5_letter) {
      return {
        nudge: "Hey, you're in MY station—don't touch my airhorn! Go check the Listener Mail Copy Cart in the back-left corner for a ransom letter!",
        spoiler: "Click the Listener Letter Copy Cart (back-left of the studio) and choose Take / Use to read the 'Bring Brie' letter.",
      };
    }
    if (!f.sidney_audio_done) {
      return {
        nudge: "We got a weird caller tape queued up on SIDNEY! Click the SIDNEY computer desk (or top bar) and tap all three audio spikes on the waveform!",
        spoiler: "Open '🖥️ SIDNEY' → On-Air Audio Lab and click all three red timestamp markers (00:08, 00:19, 00:31) to decode the tape.",
      };
    }
    return {
      nudge: "Red light's hot, Doc! Talk to Roz in the booth or step up to the On-Air Console and roast those wine thieves live on 780 AM!",
      spoiler: "Click Roz Doyle or the On-Air Broadcast Console, choose Talk, and deliver the live 'your palate is a cry for help' taunt.",
    };
  }

  // DAY 2 · BLOCK 6: PIKE PLACE MARKET
  if (b.id === "d2_b2") {
    if (!f.b6_invoice) {
      return {
        nudge: "Duck the flying salmon and hustle over to the Artisan Brie Stall right in the center! There's a paper trail buried under the cheese!",
        spoiler: "Click the Artisan Brie Stall in the center of the market and choose Take / Use to get the Wheel of Brie and Cork-Paid Invoice.",
      };
    }
    if (!f.b6_bag) {
      return {
        nudge: "Now pass the rock to Daphne on the right! She's carrying a canvas tote heavy enough to bench-press!",
        spoiler: "Click Daphne Moon and choose Talk to show her the invoice and receive Daphne's Market Bag.",
      };
    }
    return {
      nudge: "You're armed with British root vegetables, Doc! Charge straight out the Market Arcade Exit on the far right!",
      spoiler: "Click the Market Arcade Exit door on the far right and choose Take / Use.",
    };
  }

  // DAY 2 · BLOCK 7: LE CIGARE VOLANT & CELLAR
  if (b.id === "d2_b3") {
    if (state.scene === "dining") {
      if (!f.b7_maitre) {
        return {
          nudge: "Walk up to that snooty tuxedo guy at the podium first—he'll spill the beans about 'another cellar!'",
          spoiler: "Click the Maître d' at the podium and choose Talk.",
        };
      }
      if (!f.b7_disguise) {
        const missing = DISGUISE_PARTS.filter((p) => !state.inventory.includes(p)).map((p) => ITEMS[p].name);
        if (missing.length) {
          return {
            nudge: `Time for a trick play, Doc! You need a fake Cork-Sommelier disguise to fool the Maître d'—you're still missing: ${missing.join(", ")}! (Hint: click Take on Eddie himself for fur, and check the left wall here for a spare apron!)`,
            spoiler: `Collect the missing disguise parts (${missing.join(", ")}), then open '🧰 Attaché' and click 'Assemble Disguise'. Click Take/Use on Eddie for fur, and grab the Service Apron on the left wall of Le Cigare Volant.`,
          };
        }
        return {
          nudge: "You got all four crazy disguise parts in your briefcase! Pop open your Attaché and hit 'Assemble Disguise'—I gotta see this on TV!",
          spoiler: "Click '🧰 Attaché' in the top bar and press 'Assemble Disguise' to craft and wear the Cork-Sommelier Disguise.",
        };
      }
      if (!state.wearingDisguise) {
        return {
          nudge: "Put your ridiculous goatee BACK ON in the Attaché before you walk past the Maître d'!",
          spoiler: "Open '🧰 Attaché' and click 'Wear Disguise'.",
        };
      }
      if (!f.b7_list) {
        return {
          nudge: "Now strut over to the Grand Cru Wine List lectern in your fake beard and look for the secret vintage!",
          spoiler: "Click the Grand Cru Wine List lectern (center-right) and choose Look to discover '1982 — DOOR'.",
        };
      }
      return {
        nudge: "You cracked the Wine List—head straight through the Private Wine Cellar Door on the right wall!",
        spoiler: "Click the Private Wine Cellar Door on the right wall and choose Take / Use to descend.",
      };
    } else {
      // Inside cellar
      if (!f.b7_rack_open) {
        return {
          nudge: "Remember the Wine List, Doc! Ignore the Shiraz and pull on that giant '1982' Bordeaux Rack on the right!",
          spoiler: "Click the 1982 Bordeaux Rack ('DOOR') on the far right of the cellar and choose Take / Use to swing it open.",
        };
      }
      return {
        nudge: "Head Sommelier's waving a crowbar! Click him, block with Daphne's heavy Market Bag, then let Eddie untie his apron!",
        spoiler: "Click Head Sommelier, choose Bon Mot or Talk, parry with Daphne's Market Bag, then send Eddie to untie his apron.",
      };
    }
  }

  // DAY 2 NIGHT: NILES INTERLUDE II
  if (b.id === "d2_niles") {
    if (!f.n2_tasted) {
      return {
        nudge: "Round two, Fancy! Take a whiff of that Second Pour on the table so you can drop the hammer!",
        spoiler: "Click the Second Pour Ransom Wine on the tasting table and choose Sniff / Taste.",
      };
    }
    return {
      nudge: "Finish him, Niles! Talk to the sweating Guard and give his precious ransom Merlot the brutal score it deserves—OUT LOUD!",
      spoiler: "Click the Visibly Sweating Kidnapper, choose Talk, and pick the 'Seventy-Two out of a Hundred' verdict.",
    };
  }

  // DAY 3 · BLOCK 9: SPACE NEEDLE
  if (b.id === "d3_b1") {
    if (!f.b9_viewer) {
      return {
        nudge: "You're 600 feet up in the rain, Doc—walk over to the brass Coin-Operated Skyline Viewer on the left rail and spot their flag!",
        spoiler: "Click the Coin-Operated Skyline Viewer on the left deck rail and choose Look or Take / Use.",
      };
    }
    if (!f.sidney_map_done) {
      return {
        nudge: "Now run the replay on SIDNEY's Seattle Map Overlay! Click all three landmark pins, then tap the red Pier 54 bullseye!",
        spoiler: "Open '🖥️ SIDNEY' → Seattle Map Overlay, click Elliott Bay Towers, Le Cigare Volant, and Space Needle (245° WSW), then click the glowing PIER 54 target.",
      };
    }
    if (!f.b9_martin) {
      return {
        nudge: "Go huddle with Martin by the rail—he's got a classic defensive drill before you ride the elevator down!",
        spoiler: "Click Martin Crane on the Observation Deck and choose Talk to hear his advice and trigger Cork Captain.",
      };
    }
    return {
      nudge: "Cork Captain's charging down the lane! Listen to Martin: STEP ASIDE first, then hit him with a downwind Bon Mot!",
      spoiler: "Click Cork Captain near the elevator, choose Bon Mot or Talk, pick 'Step aside out of the lane', then finish with the downwind Bon Mot.",
    };
  }

  // DAY 3 · BLOCK 10: WATERFRONT HIDEOUT
  if (b.id === "d3_b2") {
    if (!f.b10_key) {
      return {
        nudge: "Fourth quarter, Doc! Grab that Flung Cell Key right off the wooden table on the left—the kidnappers are literally too scared to touch it!",
        spoiler: "Click the Table (Flung Cell Key) on the left and choose Take / Use.",
      };
    }
    if (!f.b10_niles) {
      return {
        nudge: "Go spring your brother out of the iron cell—before he grades their drywall too!",
        spoiler: "Click Niles Crane inside the cell and choose Talk to unlock the cell and team up.",
      };
    }
    return {
      nudge: "Championship drive! Walk over to the velvet curtains on the right, confront The Broker, present your SIDNEY forensics, and tag in Niles!",
      spoiler: "Click The Broker in the back room, present your SIDNEY evidence, then tag in Niles for the final takedown.",
    };
  }

  return {
    nudge: "You've practically won the whole pennant, Doc! Roam Seattle or check your Notebook!",
    spoiler: "Check the Notebook for any remaining objectives.",
  };
}

function getBottleTip(state) {
  const f = state.flags;
  const tips = [
    [!f.opt_bottle_shelf, "Elliott Bay Apartment: Send Eddie to sniff the First-Edition Bookshelf."],
    [!f.opt_bottle_ficus, "Elliott Bay Lobby: Send Eddie to sniff the Innocent Potted Ficus."],
    [!f.opt_bottle_crates, "Elliott Bay Lobby: Inspect the Cork Crew Wine Crates near the dock."],
    [!f.opt_bottle_cafe, "Café Nervosa: Send Eddie to sniff the Suspicious Corner Table."],
    [!f.opt_bottle_kacl, "KACL 780 AM: Inspect Frasier's Autographed Poster on the left wall."],
    [!f.opt_bottle_fish, "Pike Place Market: Deliver a cultured Bon Mot to the Fishmonger."],
    [!f.opt_bottle_brie, "Pike Place Market: Send Eddie to sniff behind the Artisan Brie Stall."],
    [!f.opt_bottle_shiraz, "Le Cigare Private Cellar: Take a bottle from the Ambitious Shiraz Rack."],
    [!f.opt_bottle_corked, "Le Cigare Private Cellar: Send Eddie to sniff the Suspiciously Corked Rack."],
    [!f.opt_bottle_needle, "Space Needle Deck: Check the Forgotten Cork Crew Cooler behind the viewer."],
    [!f.opt_bottle_stash, "Pier 54 Hideout: Inspect the stacked Ransom Wine Stash on the back-left."],
  ];
  const remaining = tips.filter(([missing]) => missing).map(([, text]) => text);
  if (!remaining.length) {
    return "WOOF!! You already cleaned out every single hidden bottle in Seattle, Doc! That's a clean sweep!";
  }
  const sample = remaining.slice(0, 2).join(" OR ");
  return `You got ${state.bottles} bottles so far (need 16 for the Big Payday Ending!). Here's where my listeners spotted stashes: ${sample}`;
}

export function triggerBulldogCall(game) {
  const st = game.state;
  const block = getBlock(st);
  const isNiles = block.protagonist === "niles";

  st.bulldogCalls = (st.bulldogCalls || 0) + 1;
  const pool = isNiles ? NILES_ALIASES : FRASIER_ALIASES;
  const pick = pool[(st.bulldogCalls - 1) % pool.length];
  const clue = getCurrentClue(st);

  game.audio.sfx("airhorn");

  const opener = isNiles
    ? [
        L("niles", `(Whispering urgently into a damp cellar phone) Ah… yes, hello Bulldog. This is "${pick.alias}." I have a strictly hypothetical inquiry…`),
        L("bulldog", `${pick.roast}`),
        L("bulldog", `Alright, alright, don't hang up—I got eyes all over Seattle! Listen up: ${clue.nudge}`),
      ]
    : [
        L("frasier", `(Pinching his nose in mortal embarrassment) Hello, Bob… yes, this is "${pick.alias}"—a first-time caller, definitely NOT a fellow KACL host…`),
        L("bulldog", `${pick.roast}`),
        L("frasier", "Good Lord, lower your voice—we are on a fifty-thousand-watt clear-channel signal!"),
        L("bulldog", `Relax, Doc! Here's your Gonzo Sports Scouting Report: ${clue.nudge}`),
      ];

  const choices = [
    {
      label: "😳 'Thank you, Bob. I shall hang up immediately and never speak of this.'",
      onSelect: () => {
        game.say([
          L("bulldog", "HOOONK!! ANYTIME, 'FRANÇOIS'! NEXT UP ON THE GONZO SPORTS SHOW: MARINERS PITCHING ROTATION!"),
        ]);
      },
    },
    {
      label: "🙈 Swallow all remaining pride & beg for the exact step-by-step spoiler (-2 Palate)",
      onSelect: () => {
        game.adjustPalate(-2);
        game.audio.sfx("airhorn");
        game.say([
          L("bulldog", "THIS STINKS!! THIS IS TOTAL BS!! Oh—wait, here's the exact play drawn in crayon so even a Harvard guy can read it:"),
          L("bulldog", `${clue.spoiler}`),
          L(isNiles ? "niles" : "frasier", "I will never live this down at the wine club."),
        ]);
      },
    },
  ];

  if (!isNiles) {
    choices.push({
      label: "🍾 Ask Bulldog's listeners where hidden Ransom Bottles are stashed",
      onSelect: () => {
        game.say([
          L("bulldog", getBottleTip(st)),
          L("frasier", "Disturbingly helpful. Goodbye, Bob!"),
        ]);
      },
    });
  }

  game.say(opener, null, choices);
  game.saveNow();
}

export function getBulldogEndingBlurb(calls) {
  if (!calls) {
    return "Public Dignity Intact: Frasier never once called Bulldog's Gonzo Sports Show, forcing Bob to talk about actual Mariners spring training.";
  }
  if (calls <= 2) {
    return `KACL Gossip: Ratings spiked 14% after "${FRASIER_ALIASES[0].alias}" called Bulldog's sports show ${calls} time${calls > 1 ? "s" : ""} for rescue advice.`;
  }
  return `KACL Infamy: Bulldog won a local broadcasting award for his recurring segment "Doc Crane's Panic Line" (${calls} humiliating live call-ins).`;
}
