// Complete 3-Day Gabriel Knight 3-style interactive script for Niles is Missing.
// Preserves every character, landmark, clue, boss, joke, and the iconic Act 3 reversal.

const L = (speaker, text, name) => ({ speaker, text, name });

export function getBlockIntroLines(blockId) {
  switch (blockId) {
    case "d1_b1":
      return [
        L("frasier", "This is dreadful—I must find Niles!"),
        L("frasier", "Someone has bolted my apartment door from the hallway. Clearly they wanted a psychiatrist to sit still."),
        L("narrator", "Tip: Click any object or person in 3D to open the Context Verb Wheel. Use WASD or right-drag to glide the free camera around Seattle."),
      ];
    case "d1_b2":
      return [
        L("frasier", "The Elliott Bay Towers lobby. Eddie is tracking a cheap Merlot stain—and, alarmingly, a stray bran muffin."),
      ];
    case "d1_b3":
      return [
        L("frasier", "Café Nervosa. If Niles had been brought here, he would have already sent the coffee back twice."),
      ];
    case "d1_niles":
      return [
        L("narrator", "Meanwhile, Tuesday night—in an undisclosed brick cellar near the Seattle waterfront…"),
        L("niles", "Honestly, if one is going to abduct a Crane brother, the least one can do is decant the ransom wine properly."),
        L("guard", "Hey—quit tapping the bars! Drink your hospitality Merlot and stay quiet!"),
      ];
    case "d2_b1":
      return [
        L("roz", "Frasier, you've got thirty seconds, zero copy, and a producer losing her patience. Try not to psychoanalyze the kidnappers on my air."),
      ];
    case "d2_b2":
      return [
        L("frasier", "Pike Place Market. Something fishy is going on—and for once, I am speaking entirely literally."),
      ];
    case "d2_b3":
      return [
        L("frasier", "Le Cigare Volant. They once ejected me simply for sending back an obviously compromised cork."),
        L("maitre", "Ah, Dr. Crane. Save yourself the drama—Niles is in another cellar!"),
        L("frasier", "You cannot possibly mean that literally."),
        L("maitre", "I can and I do. The other one. Behind the 1982. Members and kidnappers only."),
      ];
    case "d2_niles":
      return [
        L("narrator", "Wednesday night. The cellar guard has made the catastrophic mistake of offering Niles a Second Pour."),
        L("guard", "Please, Doc… just take a sip and stop talking about sulfites. My ears are ringing."),
        L("niles", "Nonsense. A proper tasting flight requires rigor, accountability, and a crisp numeric score."),
      ];
    case "d3_b1":
      return [
        L("martin", "You're late, Fraiz. I took a cab. The cabbie knows more about this wine gang than you do."),
        L("frasier", "Dad, how on earth did you beat me to the top of the Space Needle?"),
        L("martin", "I didn't stop to narrate the lobby. Go look through the viewer."),
      ];
    case "d3_b2":
      return [
        L("thief", "Oh thank God! You're the brother! Please—take him back!"),
        L("niles", "Frasier, not now. I am mid-flight on their hospitality Merlot."),
        L("frasier", "Niles, you are a hostage!"),
        L("niles", "I am a corrective influence. They wept during the second pour."),
      ];
    default:
      return [];
  }
}

export function handleInteraction(game, hotspot, verb) {
  const st = game.state;
  const id = hotspot.id;

  // Companion Eddie direct click (used for petting & collecting Eddie's Fur for the GK3 Disguise!)
  if (id === "eddie_companion") {
    if (verb === "take") {
      if (!st.inventory.includes("eddie_fur") && !st.flags.b7_disguise) {
        game.addItem("eddie_fur");
        game.addPoints(15, "eddie_fur_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Smug snort. Sheds a remarkably dignified tuft of Jack Russell fur straight onto Frasier's cuff.)"),
          L("frasier", "Good heavens—with a dab of Brie wax, this tuft could pass for a continental sommelier's goatee. Remind me never to tell Daphne."),
        ]);
      } else {
        game.say([L("eddie", "(Stares unblinkingly. He has already donated enough hair to Seattle theatre.)")]);
      }
      return;
    }
    if (verb === "talk") {
      game.audio.sfx("bark");
      game.say([
        L("eddie", "(Tail thump. Sniffs meaningfully toward the nearest hidden bottle of vintage wine.)"),
        L("frasier", "Use 'Send Eddie' on suspicious props, shelves, and potted plants—he tracks corks with uncanny vulgarity."),
      ]);
      return;
    }
    if (verb === "bonmot") {
      game.say([
        L("frasier", "You are an inscrutable little id on four legs, Eddie."),
        L("eddie", "(Blinks once. Wins the argument.)"),
      ]);
      return;
    }
    game.say([L("frasier", "Eddie, tracking cork dust and stray pastries across Seattle. Try 'Take / Use' on him if you ever need a pinch of fur.")]);
    return;
  }

  // ===================== BLOCK 1: APARTMENT =====================
  if (id === "apt_shelf") {
    if (verb === "eddie") {
      if (!st.flags.opt_bottle_shelf) {
        st.flags.opt_bottle_shelf = true;
        game.addBottles(1);
        game.addPoints(15, "opt_shelf_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Scratches furiously behind Freud's 'Interpretation of Dreams' and nudges out a dusty bottle of Château Margaux!)"),
          L("frasier", "My emergency symposium Bordeaux! Well spotted, Eddie. +1 Ransom Bottle."),
        ]);
      } else {
        game.say([L("eddie", "(Sniffs Freud. Unimpressed. No more bottles here.)")]);
      }
      return;
    }
    game.say([L("frasier", "First editions. Jung, Freud, Dickens—none of them remotely helpful in a kidnapping. Typical.")]);
    return;
  }

  if (id === "apt_piano") {
    if (verb === "look" || verb === "take" || verb === "sniff") {
      if (!st.flags.b1_piano) {
        st.flags.b1_piano = true;
        st.sidneyClues.ransom_note = true;
        game.addItem("piano_cork");
        game.addItem("ransom_note");
        game.addPoints(20, "b1_piano_pts");
        game.addNote("Found a cork jammed in my Steinway strings and a ransom note from 'The Cork Crew': Eight cases, or the fancy one gets it.");
        game.audio.sfx("cork");
        game.say([
          L("frasier", "A cheap wine cork jammed right into my Steinway strings—and a ransom note!"),
          L("frasier", "'Eight cases, or the fancy one gets it. — The Cork Crew.'"),
          L("frasier", "Written in cheap fountain pen—and an oxidized Bordeaux ring right across my satin mahogany! Niles will be incandescent!"),
        ]);
      } else {
        game.say([L("frasier", "My Steinway still smells faintly of cork dust and cheap Merlot. I already pocketed the cork and ransom note.")]);
      }
      return;
    }
    game.say([L("frasier", "Even a masterwork of German acoustics cannot soothe a sibling abduction.")]);
    return;
  }

  if (id === "apt_martin") {
    if (verb === "talk" || verb === "bonmot") {
      if (!st.flags.b1_piano) {
        game.say([
          L("martin", "Check the piano first, Fraiz. Me and the dog have an arrangement, and I'm not spoiling it early."),
        ]);
        return;
      }
      if (!st.flags.b1_martin) {
        st.flags.b1_martin = true;
        game.addPoints(15, "b1_martin_pts");
        game.addNote("Martin admitted the spare key is hidden under Eddie—who thinks it is a cracker.");
        game.say([
          L("martin", "Alright, alright—the spare key is under Eddie. He thinks it's a cracker."),
          L("frasier", "You hid our only emergency key beneath the dog?!"),
          L("martin", "He offered. I said no questions. Take him with you—the little guy tracks corks better than Seattle PD."),
        ]);
      } else if (!st.flags.b1_key) {
        game.say([L("martin", "Go pry the spare key off Eddie. Just tell him it's not a saltine.")]);
      } else {
        game.say([L("martin", "You've got the key and the dog. Try not to narrate the elevator on your way down.")]);
      }
      return;
    }
    game.say([L("frasier", "Dad, ensconced in that tragic plaid monument to mid-century upholstery.")]);
    return;
  }

  if (id === "apt_eddie") {
    if (!st.flags.b1_martin) {
      game.say([L("eddie", "(Tail thump.) He is sitting on something shiny and extraordinarily smug. Better ask Martin first.")]);
      return;
    }
    if (!st.flags.b1_key) {
      st.flags.b1_key = true;
      st.hasEddie = true;
      game.addItem("spare_key");
      game.addPoints(20, "b1_key_pts");
      game.addNote("Eddie sneezed up the damp spare key and joined the investigation. ('Send Eddie' verb unlocked!)");
      game.audio.sfx("bark");
      game.say([
        L("eddie", "(SNEEZE!) Out pops a tiny brass spare key, slightly damp."),
        L("frasier", "Eddie, you are coming along. This is a new low, and I am in a hurry."),
        L("narrator", "Eddie joined your party! Use the 'Send Eddie' verb on shelves, plants, and crates to sniff out hidden ransom wine bottles."),
      ], () => game.reloadCurrentScene());
    }
    return;
  }

  if (id === "apt_door") {
    if (!st.flags.b1_key) {
      game.say([L("frasier", "Locked from the outside. A Harvard-educated psychiatrist, outwitted by a brass deadbolt.")]);
      return;
    }
    if (verb === "use" && st.selectedItem !== "spare_key") {
      game.say([L("frasier", "That won't turn a deadbolt. Select Martin's Damp Spare Key—or just click Take / Use.")]);
      return;
    }
    if (st.flags.b1_done) {
      game.say([L("frasier", "The hall is already clear. Use the Travel Map to move between Seattle locations.")]);
      return;
    }
    game.audio.sfx("door");
    game.stageEncounter?.({
      doorHotspot: hotspot,
      actors: [{ id: "thief", kind: "thug", pos: [5.12, 0, -0.24], rotY: -Math.PI / 2 }],
      protagonistPos: [3.7, -0.4],
      protagonistRot: Math.PI / 2,
      camPos: [1.8, 2.15, 2.05],
      camLook: [4.55, 1.32, -0.4],
    });
    game.say(
      [
        L("frasier", "Martin's damp key turns and the door swings wide—blocking the hallway threshold is a Cork Crew thug reeking of cheap Merlot!"),
        L("thief", "Hey! The Broker said keep the radio doctor indoors! Drop your briefcase, pal!"),
      ],
      null,
      [
        {
          label: "✒️ Deliver a blistering Bon Mot & send Eddie at his ankles",
          onSelect: () => {
            st.flags.b1_done = true;
            st.selectedItem = null;
            game.addBottles(1);
            game.addPoints(25, "b1_done_pts");
            game.audio.sfx("bonmot");
            game.say([
              L("frasier", "Wearing a cork hat in a mahogany corridor? Your projection of oral fixation is practically textbook! Eddie—sick him!"),
              L("thief", "Ow! My shin! And my fragile self-esteem! Forget this—take the bottle!"),
              L("narrator", "Recovered +1 Ransom Bottle! Day 1 · Block 1 complete."),
            ], () => game.advanceBlock());
          },
        },
        {
          label: "🗣️ Politely ask him to hold the elevator",
          onSelect: () => {
            game.adjustPalate(-5);
            game.say([
              L("thief", "Nice try, Doc! Nobody's leaving until you show a little spine—try a proper Bon Mot!"),
            ]);
          },
        },
      ]
    );
    return;
  }

  // ===================== BLOCK 2: LOBBY & LOADING DOCK =====================
  if (id === "lob_dir") {
    st.flags.b2_dir = true;
    game.addPoints(10, "b2_dir_pts");
    game.addNote("Lobby Directory: Crane, Crane, and a local caterer violently crossed out in cork dust.");
    game.say([
      L("frasier", "The Elliott Bay directory. Crane, Crane… and a caterer's nameplate violently crossed out in cork dust. Curious."),
    ]);
    return;
  }

  if (id === "lob_ficus") {
    if (verb === "eddie") {
      if (!st.flags.opt_bottle_ficus) {
        st.flags.opt_bottle_ficus = true;
        game.addBottles(1);
        game.addPoints(15, "opt_ficus_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Digs politely around the terracotta pot and unearths a dropped bottle of Côtes du Rhône!)"),
          L("frasier", "I owe that ficus an apology. +1 Ransom Bottle."),
        ]);
      } else {
        game.say([L("frasier", "Nothing left in the planter save innocent potting soil.")]);
      }
      return;
    }
    game.say([L("frasier", "A ficus. Innocent, which is more than I can say for the elevator—though Eddie seems intrigued by its planter.")]);
    return;
  }

  if (id === "lob_elev") {
    if (!st.flags.b2_sign) {
      st.flags.b2_sign = true;
      st.sidneyClues.elevator_sign = true;
      game.addPoints(15, "b2_sign_pts");
      game.addNote("Photographed the forged 'Out of Order' elevator sign—complete with little cork doodles.");
      game.audio.sfx("sidney");
      game.say([
        L("frasier", "'Out of Order.' And the handwriting draws little corks above the vowels. Dreadful."),
        L("doorman", "I didn't write it, Dr. Crane!"),
        L("narrator", "Elevator sign scanned into KACL-780 SIDNEY for calligraphic comparison."),
      ]);
    } else {
      game.say([L("frasier", "Forged signage with cork flourishes. Already logged into SIDNEY.")]);
    }
    return;
  }

  if (id === "lob_doorman") {
    if (!st.flags.b2_sign) {
      game.say([L("doorman", "Elevator's 'Out of Order,' Doc. I didn't write it. Go read the sign yourself first.")]);
      return;
    }
    if (!st.flags.b2_pass) {
      if (verb === "use" && st.selectedItem === "gold_card") {
        st.flags.b2_pass = true;
        st.selectedItem = null;
        game.addItem("dock_pass");
        game.addPoints(25, "b2_pass_pts");
        game.addNote("Settled Martin's open lobby tab with the Doorman and acquired the Loading Dock Pass.");
        game.say([
          L("frasier", "Allow me to square my father's mysterious open tab, and we shall consider this civic diplomacy."),
          L("doorman", "Much obliged, Doc! Saw guys in cork hats loading a van out back on the dock. Take my Loading Dock Pass."),
        ]);
        return;
      }
      game.say(
        [
          L("doorman", "Yeah, I saw cork hats and a white van by the loading dock. I'll lend you my pass—soon as somebody mentions your dad's open tab."),
        ],
        null,
        [
          {
            label: "💳 Write a check from the Crane Checkbook to cover Martin's tab",
            onSelect: () => {
              st.flags.b2_pass = true;
              game.addItem("dock_pass");
              game.addPoints(25, "b2_pass_pts");
              game.addNote("Covered Martin's open tab with the Doorman and obtained the Loading Dock Pass.");
              game.say([
                L("frasier", "Consider Martin's tab settled—and please, do not tell me what it was for."),
                L("doorman", "Pleasure doing business, Doc. Here's the Loading Dock Pass. Careful—one of 'em had a corkscrew."),
              ]);
            },
          },
          {
            label: "✒️ Deliver a Bon Mot promising Martin will pay in 'cop gratitude'",
            onSelect: () => {
              st.flags.b2_pass = true;
              game.addItem("dock_pass");
              game.addPoints(20, "b2_pass_pts");
              game.audio.sfx("bonmot");
              game.say([
                L("frasier", "My father's moral credit is backed by thirty years on the force—and my brother's abduction is a matter of urgent civic taste!"),
                L("doorman", "Fine, fine—take the Loading Dock Pass before you give a speech. Tell your dad the tab's still open."),
              ]);
            },
          },
        ]
      );
      return;
    }
    game.say([L("doorman", "Loading dock door's right over there, Doc. Tell Martin his tab's still famous.")]);
    return;
  }

  if (id === "lob_crates") {
    if (!st.flags.opt_bottle_crates) {
      st.flags.opt_bottle_crates = true;
      game.addBottles(1);
      game.addPoints(15, "opt_crates_pts");
      game.say([
        L("frasier", "A stray bottle of St.-Émilion tucked behind the service crates! They're sloppier than their grammar. +1 Ransom Bottle."),
      ]);
    } else {
      game.say([L("frasier", "Empty wooden crates stamped with tiny cork icons.")]);
    }
    return;
  }

  if (id === "lob_dock") {
    if (!st.flags.b2_pass) {
      game.say([L("frasier", "The loading dock door wants a pass. The Doorman wants to be asked nicely—and reminded about Dad's tab.")]);
      return;
    }
    if (st.flags.b2_done) {
      game.say([L("frasier", "The van already sped off toward Café Nervosa.")]);
      return;
    }
    game.audio.sfx("door");
    game.stageEncounter?.({
      doorHotspot: hotspot,
      actors: [{ id: "sommelier", kind: "head_sommelier", pos: [5.45, 0, 0.96], rotY: -Math.PI / 2 }],
      protagonistPos: [4.0, 0.8],
      protagonistRot: Math.PI / 2,
      camPos: [1.9, 2.15, 2.85],
      camLook: [4.75, 1.32, 0.8],
    });
    game.say(
      [
        L("frasier", "The pass beeps and the heavy dock door swings open—a rogue sommelier steps straight into the doorway!"),
        L("sommelier", "Step back, Dr. Crane! I've got a pressurized Pinot Grigio cork aimed right at your bespoke lapels!"),
      ],
      null,
      [
        {
          label: "🐾 Send Eddie to flush him out while Frasier counters with a Bon Mot",
          onSelect: () => {
            st.flags.b2_done = true;
            st.selectedItem = null;
            game.addBottles(2);
            game.addPoints(25, "b2_done_pts");
            game.audio.sfx("cork");
            game.say([
              L("frasier", "Weaponizing a chilled Pinot Grigio in broad daylight? How pedestrian! Eddie—get the cuff!"),
              L("sommelier", "Agh! Dog! Fine—the van's already headed past Café Nervosa anyway!"),
              L("narrator", "Recovered +2 Ransom Bottles and a dropped Café Nervosa receipt! Advancing to 2:00 PM."),
            ], () => game.advanceBlock());
          },
        },
        {
          label: "🍷 Lecture him on the proper serving temperature of Pinot Grigio",
          onSelect: () => {
            st.flags.b2_done = true;
            st.selectedItem = null;
            game.addBottles(2);
            game.addPoints(25, "b2_done_pts");
            game.audio.sfx("bonmot");
            game.say([
              L("frasier", "You're holding that bottle by the body, warming it above 48 degrees! Are we barbarians?!"),
              L("sommelier", "Wait—seriously?! Oh no, the Broker's gonna kill me!"),
              L("narrator", "He drops two bottles and flees toward Café Nervosa! (+2 Ransom Bottles)."),
            ], () => game.advanceBlock());
          },
        },
      ]
    );
    return;
  }

  // ===================== BLOCK 3: CAFÉ NERVOSA =====================
  if (id === "cafe_window") {
    game.say([L("frasier", "Seattle, doing its finest impression of a damp gray suit. Still no sign of Niles.")]);
    return;
  }

  if (id === "cafe_apron") {
    if (!st.inventory.includes("apron") && !st.flags.b7_disguise) {
      game.addItem("apron");
      game.addPoints(15, "apron_pts");
      game.say([L("frasier", "A spare dark service apron. One never knows when stealth—or an espresso mishap—might demand attire.")]);
      game.reloadCurrentScene();
    }
    return;
  }

  if (id === "cafe_corner") {
    if (verb === "eddie" || verb === "sniff") {
      if (!st.flags.opt_bottle_cafe) {
        st.flags.opt_bottle_cafe = true;
        game.addBottles(1);
        game.addPoints(15, "opt_cafe_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Noses a brown paper bag hidden beneath the bistro chair—a corked bottle of Châteauneuf-du-Pape!)"),
          L("frasier", "Their drop-off table! +1 Ransom Bottle."),
        ]);
      } else {
        game.say([L("frasier", "Only damp espresso rings left on the wood.")]);
      }
      return;
    }
    game.say([L("frasier", "A dim corner booth. Eddie's nose is twitching toward the floor beneath the table.")]);
    return;
  }

  if (id === "cafe_barista") {
    if (!st.flags.b3_napkin) {
      st.flags.b3_napkin = true;
      st.sidneyUnlocked = true;
      st.sidneyClues.threat_napkin = true;
      game.addItem("threat_napkin");
      game.addPoints(20, "b3_napkin_pts");
      game.addNote("Café Nervosa Barista handed over a threat napkin ('KACL, top of the hour') in a 'lovely hand.' Time to compare all 3 samples in SIDNEY!");
      game.say([
        L("barista", "Guy in a weird cork hat left this napkin. Says 'KACL, top of the hour'—and a threat—in a really lovely hand."),
        L("barista", "Also: tell the redhead I am not a drop box."),
        L("narrator", "Open the KACL-780 SIDNEY Terminal (top bar) and run the Handwriting Lab to match the ransom note, elevator sign, and napkin!"),
      ]);
    } else {
      game.say([L("barista", "Look, I gave you the napkin. Want a double short nonfat latte or are we just brooding?")]);
    }
    return;
  }

  if (id === "cafe_roz") {
    if (!st.flags.b3_napkin) {
      game.say([L("roz", "Get the napkin from the Barista first, Frasier. I am not touching that espresso.")]);
      return;
    }
    if (!st.flags.sidney_handwriting_done) {
      game.say([
        L("roz", "Wait—that handwriting matches the elevator sign and the piano note? Pop open my portable KACL-780 SIDNEY terminal and verify the match before we go on air!"),
      ], () => game.sidney.open("handwriting"));
      return;
    }
    if (!st.flags.b3_roz_ok) {
      st.flags.b3_roz_ok = true;
      game.addPoints(15, "b3_roz_pts");
      game.addNote("Roz confirmed the KACL top-of-the-hour broadcast cue. Cork Crew is waiting on the sidewalk.");
      game.say([
        L("roz", "KACL, top of the hour. They actually think you're going to apologize on my air."),
        L("frasier", "I do not apologize to kidnappers, Roz. I diagnose them."),
        L("roz", "Save it for the mic, Doctor. I'll cue you—oh, and there's a cork hat lurking outside the door. Try not to bleed during a ratings period."),
      ]);
    } else {
      game.say([L("roz", "Head out the Sidewalk Exit when you're ready. Meet you at the KACL booth!")]);
    }
    return;
  }

  if (id === "cafe_door") {
    if (!st.flags.b3_roz_ok) {
      game.say([L("frasier", "I am not leaving without Roz's blessing—and a SIDNEY verification. This is new and unwelcome.")]);
      return;
    }
    if (st.flags.b3_done) {
      game.say([L("frasier", "Sidewalk's clear. Off to KACL!")]);
      return;
    }
    st.flags.b3_done = true;
    game.addBottles(1);
    game.addPoints(20, "b3_done_pts");
    game.audio.sfx("door");
    game.stageEncounter?.({
      doorHotspot: hotspot,
      actors: [{ id: "thief", kind: "thug", pos: [5.1, 0, 1.16], rotY: -Math.PI / 2 }],
      protagonistPos: [3.7, 1.0],
      protagonistRot: Math.PI / 2,
      camPos: [1.85, 2.1, 2.95],
      camLook: [4.5, 1.3, 1.0],
    });
    game.audio.sfx("bonmot");
    game.say([
      L("thief", "Hey! No live radio diagnoses, Doc!"),
      L("frasier", "Your entire criminal persona is an unexamined midlife crisis in millinery form!"),
      L("narrator", "Stunned by Frasier's unsolicited psychotherapy in the open café doorway, the thug drops a vintage bottle and bolts! (+1 Ransom Bottle)."),
    ], () => game.advanceBlock());
    return;
  }

  // ===================== BLOCK 4 & 8: NILES INTERLUDES =====================
  if (id === "niles_merlot") {
    const isNight2 = st.blockIndex >= 7;
    if (!isNight2) {
      if (!st.flags.n1_tasted) {
        st.flags.n1_tasted = true;
        game.addPoints(15, "n1_taste_pts");
        game.audio.sfx("cork");
        game.say([
          L("niles", "(Swirls, sniffs, visibly recoils.) Good Lord. Notes of damp cedar, aggressive oak chips, and quiet suburban despair."),
          L("niles", "This 'hospitality Merlot' is a crime far gravier than kidnapping."),
        ]);
      } else {
        game.say([L("niles", "I refuse to subject my palate to another sip until I check the cellar temperature.")]);
      }
      return;
    } else {
      if (!st.flags.n2_tasted) {
        st.flags.n2_tasted = true;
        game.addPoints(15, "n2_taste_pts");
        game.audio.sfx("cork");
        game.say([
          L("niles", "(Takes a measured, surgical sip of the Second Pour.) Ah. Yes. Even worse than Tuesday."),
          L("niles", "It tastes as though the grapes were harvested out of spite. Time to deliver my formal score to the Guard—out loud."),
        ]);
      } else {
        game.say([L("niles", "Speak to the trembling Guard to deliver the definitive numeric score.")]);
      }
      return;
    }
  }

  if (id === "niles_thermo" || id === "niles_racks") {
    if (!st.flags.n1_temp) {
      st.flags.n1_temp = true;
      game.addPoints(15, "n1_temp_pts");
      game.say([
        L("niles", "Seventy-four degrees Fahrenheit?! They are literally poaching their own ransom Bordeaux!"),
        L("niles", "Wait until I explain thermal expansion and ullage to that poor guard."),
      ]);
    } else {
      game.say([L("niles", "Seventy-four degrees. Honestly, it's practically a sauna for tannins.")]);
    }
    return;
  }

  if (id === "niles_guard") {
    const isNight2 = st.blockIndex >= 7;
    if (!isNight2) {
      if (!st.flags.n1_tasted || !st.flags.n1_temp) {
        game.say([
          L("niles", "Before I dismantle his worldview, I must first taste the Hospitality Merlot AND verify that appalling cellar thermometer."),
        ]);
        return;
      }
      game.say(
        [
          L("guard", "Look, Mr. Fancy, we're professionals! We know wine!"),
          L("niles", "Do you? Let us review your three most glaring oenological atrocities…"),
        ],
        null,
        [
          {
            label: "🍷 Critique the 74°F cellar heat, oxidized Merlot & split infinitive",
            onSelect: () => {
              st.flags.n1_done = true;
              game.addPoints(25, "n1_done_pts");
              game.addNote("Tuesday Night (Niles): Began lecturing the Cork Crew guard on cellar temperature and oxidized Merlot. Guard visibly shaken.");
              game.audio.sfx("bonmot");
              game.say([
                L("niles", "Seventy-four degrees ruins the esters, your Merlot has the finish of a wet shoe, and your ransom note splits an infinitive!"),
                L("guard", "W-wait… is it really oxidized?! The Broker swore this was top-shelf! I need to sit down…"),
                L("narrator", "Interlude I Complete! Dawn breaks over rainy Seattle — Day 2 (Wednesday)."),
              ], () => game.advanceBlock());
            },
          },
          {
            label: "🙏 Beg to be released immediately",
            onSelect: () => {
              game.adjustPalate(-5);
              game.say([
                L("niles", "Beg? A Crane does not beg—especially not in the presence of a corked 1994 Merlot. Deliver the proper lecture!"),
              ]);
            },
          },
        ]
      );
      return;
    } else {
      // NIGHT 2: THE SECOND POUR — SCORE IT A 72 OUT LOUD!
      if (!st.flags.n2_tasted) {
        game.say([L("niles", "First I must sample the Second Pour—a scientist never scores without empirical torment.")]);
        return;
      }
      game.say(
        [
          L("guard", "(Sniffling) Please, Doc… just tell me the Broker's ransom Merlot is at least an 88. Tell me it's drinkable!"),
          L("niles", "Prepare yourself, my good man. I am about to announce my formal rating—out loud."),
        ],
        null,
        [
          {
            label: "🍷 'Seventy-Two out of a Hundred. And I am being charitable.'",
            onSelect: () => {
              st.flags.n2_done = true;
              game.addPoints(30, "n2_done_pts");
              game.addNote("Wednesday Night (Niles): Scored the Cork Crew's ransom wine a 72 out loud. Guard wept and flung the cell key at the wall.");
              game.audio.sfx("bonmot");
              game.say([
                L("niles", "On a hundred-point scale, your ransom Merlot earns a generous… SEVENTY-TWO."),
                L("guard", "(Bursting into tears!) A SEVENTY-TWO?! OUT LOUD?! I can't take this anymore!"),
                L("narrator", "Sobbing uncontrollably, the kidnapper flings the Cell Key against the brick wall, apologizes to the key, and refuses to ever enter the cell again!"),
                L("narrator", "Interlude II Complete! Advancing to Day 3 (Thursday) — The Final Day."),
              ], () => game.advanceBlock());
            },
          },
          {
            label: "🙂 'Oh, it's a lovely little ninety-one!'",
            onSelect: () => {
              game.adjustPalate(-10);
              game.say([
                L("niles", "My integrity simply will not permit such perjury! Score it accurately!"),
              ]);
            },
          },
        ]
      );
      return;
    }
  }

  // ===================== BLOCK 5: KACL 780 AM =====================
  if (id === "kacl_poster") {
    if (!st.flags.opt_bottle_kacl) {
      st.flags.opt_bottle_kacl = true;
      game.addBottles(1);
      game.addPoints(15, "opt_kacl_pts");
      game.say([
        L("frasier", "A poster of me. The autograph is a cry for help—and tucked behind its frame is my emergency ratings-week sherry! +1 Ransom Bottle."),
      ]);
    } else {
      game.say([L("frasier", "A poster of me. Still hauntingly photogenic.")]);
    }
    return;
  }

  if (id === "kacl_cart") {
    if (!st.flags.b5_letter) {
      st.flags.b5_letter = true;
      st.sidneyClues.listener_letter = true;
      game.addItem("listener_letter");
      game.addPoints(20, "b5_letter_pts");
      game.addNote("KACL Listener Letter: 'The fancy one is at Pike Place. Bring Brie, not the police.' Anonymous call-in tape loaded into SIDNEY Audio Lab.");
      game.say([
        L("frasier", "A listener letter! 'The fancy one is at Pike Place. Bring Brie, not the police.'"),
        L("frasier", "They have specified a cheese. Now this is personal."),
        L("narrator", "An anonymous Cork Crew call-in tape has been loaded into KACL-780 SIDNEY → On-Air Audio Lab!"),
      ]);
    } else {
      game.say([L("frasier", "Already pulled the Brie ransom letter from the copy cart.")]);
    }
    return;
  }

  if (id === "kacl_sidney") {
    game.sidney.open("audio");
    return;
  }

  if (id === "kacl_roz" || id === "kacl_mic") {
    if (!st.flags.b5_letter) {
      game.say([L("roz", "You have zero copy, genius! Read the Listener Cart first!")]);
      return;
    }
    if (!st.flags.sidney_audio_done) {
      game.say([
        L("roz", "Before I pot your mic up, scrub their weird call-in tape on the SIDNEY terminal so we know where they're calling from!"),
      ], () => game.sidney.open("audio"));
      return;
    }
    if (!st.flags.b5_done) {
      game.say(
        [
          L("roz", "Three, two, one—you're ON AIR! Say the line like it isn't a ransom!"),
        ],
        null,
        [
          {
            label: "🎙️ 'If you are holding my brother, your palate is a cry for help!'",
            onSelect: () => {
              st.flags.b5_done = true;
              game.addBottles(2);
              game.addPoints(30, "b5_done_pts");
              game.addNote("Baited the Cork Crew live on KACL 780 AM! They smashed through the glass—Roz blasted feedback and we headed for Pike Place Market.");
              game.audio.sfx("bonmot");
              game.stageEncounter?.({
                actors: [
                  { id: "thief", kind: "thug", pos: [0.95, 0, 1.45], rotY: -Math.PI / 2 },
                  { id: "thug_2", kind: "thug", pos: [1.15, 0, 2.35], rotY: -Math.PI / 2 },
                ],
                protagonistPos: [-0.85, 0.55],
                protagonistRot: Math.PI / 2,
                camPos: [-3.1, 2.25, 3.1],
                camLook: [0.55, 1.3, 1.1],
              });
              game.say([
                L("frasier", "Seattle, I'm listening—and if you are holding my brother, your palate is an unmistakable cry for help!"),
                L("roz", "That'll do! Because two cork hats just came straight through the studio glass!"),
                L("roz", "(Slams the mixing board to maximum feedback!) Nobody ruins my Arbitron sweep!"),
                L("narrator", "Disoriented by audio feedback and Eddie's furious barking, the Cork Crew retreats toward Pike Place, leaving +2 Ransom Bottles!"),
              ], () => game.advanceBlock());
            },
          },
        ]
      );
    } else {
      game.say([L("roz", "You're off air—get down to Pike Place Market!")]);
    }
    return;
  }

  if (id === "kacl_door") {
    if (!st.flags.b5_done) {
      game.say([L("frasier", "I can't leave mid-break! Roz would immediately use my chair.")]);
    } else {
      game.say([L("frasier", "The ON AIR sign flickers. Use the Travel Map if you're revisiting.")]);
    }
    return;
  }

  // ===================== BLOCK 6: PIKE PLACE MARKET =====================
  if (id === "pike_fish") {
    if (verb === "bonmot") {
      if (!st.flags.opt_bottle_fish) {
        st.flags.opt_bottle_fish = true;
        game.addBottles(1);
        game.addPoints(15, "opt_fish_pts");
        game.audio.sfx("bonmot");
        game.say([
          L("frasier", "That flying Coho salmon deserves a crisp white Burgundy—not a theatrical concussion!"),
          L("monger", "Haha! Alright, Doc—found this fancy Chablis a cork-hat guy dropped by my ice bin. Catch!"),
          L("narrator", "Frasier awkwardly catches +1 Ransom Bottle!"),
        ]);
      } else {
        game.say([L("monger", "Fish for the doctor! Duck faster next time, Doc!")]);
      }
      return;
    }
    game.say([
      L("monger", "FISH FOR THE DOCTOR! (A glistening salmon arcs inches past Frasier's hair.)"),
      L("frasier", "I was not warned! I shall be writing a blistering column about this! (Maybe try a cultured Bon Mot on him.)"),
    ]);
    return;
  }

  if (id === "pike_brie") {
    if (verb === "eddie") {
      if (!st.flags.opt_bottle_brie) {
        st.flags.opt_bottle_brie = true;
        game.addBottles(1);
        game.addPoints(15, "opt_brie_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Sniffs behind the cheese crate and drags out a bottle of Sancerre!)"),
          L("frasier", "Excellent pairing with triple-crème Brie, Eddie. +1 Ransom Bottle."),
        ]);
      } else {
        game.say([L("eddie", "(Licks a stray crumb of Brie contentedly.)")]);
      }
      return;
    }
    if (!st.flags.b6_invoice) {
      st.flags.b6_invoice = true;
      st.sidneyClues.cigar_invoice = true;
      game.addItem("brie_wheel");
      game.addItem("cigar_invoice");
      game.addPoints(20, "b6_inv_pts");
      game.addNote("Found a Wheel of Brie (with malleable red rind wax!) and an invoice under the cheese: 'Bill to: Le Cigare Volant. Paid in corks.'");
      game.say([
        L("frasier", "An invoice tucked right under the triple-crème Brie! 'Bill to: Le Cigare Volant. Paid in corks.'"),
        L("frasier", "I'll take a wheel of this Brie as well—the red rind wax is remarkably pliable. Better show Daphne!"),
      ]);
    } else {
      game.say([L("frasier", "Finest fromage in Seattle—and already gave up the Le Cigare Volant invoice.")]);
    }
    return;
  }

  if (id === "pike_daphne") {
    if (!st.flags.b6_invoice) {
      game.say([L("daphne", "The cheese man saw cork hats snooping around, Dr. Crane. Go be polite at the Brie Stall!")]);
      return;
    }
    if (!st.flags.b6_bag) {
      st.flags.b6_bag = true;
      st.witUpgraded = true;
      game.addItem("market_bag");
      game.addPoints(25, "b6_bag_pts");
      game.addNote("Daphne gave Frasier her suspiciously heavy Market Bag ('If you swing it, I saw nothing'). Wit & melee boosted!");
      game.say([
        L("daphne", "Le Cigare Volant? Honestly, I'd have chosen a place with a proper stew."),
        L("daphne", "Here—take my Market Bag. For carrying. If you happen to swing it at a wine thief, I saw nothing."),
        L("frasier", "Daphne, you are alarmingly good at this."),
      ]);
    } else {
      game.say([L("daphne", "They're lurking by the Market Arcade exit, Dr. Crane. Mind the fish—and your nose!")]);
    }
    return;
  }

  if (id === "pike_exit") {
    if (!st.flags.b6_bag) {
      game.say([L("frasier", "I still shouldn't leave until I check the Brie Stall and consult Daphne—she is shopping with intent.")]);
      return;
    }
    if (st.flags.b6_done) {
      game.say([L("frasier", "The arcade is clear.")]);
      return;
    }
    st.flags.b6_done = true;
    game.addBottles(1);
    game.addPoints(20, "b6_done_pts");
    game.audio.sfx("door");
    game.stageEncounter?.({
      doorHotspot: hotspot,
      actors: [{ id: "thief", kind: "thug", pos: [5.65, 0, 0.96], rotY: -Math.PI / 2 }],
      protagonistPos: [4.25, 0.8],
      protagonistRot: Math.PI / 2,
      camPos: [2.1, 2.25, 3.0],
      camLook: [4.95, 1.3, 0.8],
    });
    game.audio.sfx("cork");
    game.say([
      L("thief", "Whoa—what's in that canvas bag, Doc?! Bricklayer's rutabagas?!"),
      L("frasier", "Just sensible English produce, you uncultured brigand!"),
      L("narrator", "One thunderous swing of Daphne's Market Bag clears the Pike Place Arcade! (+1 Ransom Bottle). Next stop: Le Cigare Volant!"),
    ], () => game.advanceBlock());
    return;
  }

  // ===================== BLOCK 7: LE CIGARE VOLANT & 1982 CELLAR =====================
  if (id === "din_apron") {
    if (!st.inventory.includes("apron") && !st.flags.b7_disguise) {
      game.addItem("apron");
      game.addPoints(15, "apron_pts");
      game.say([L("frasier", "A crisp sommelier service apron—hanging unattended! Essential for covert cellar infiltration.")]);
      game.reloadCurrentScene();
    }
    return;
  }

  if (id === "din_maitre") {
    st.flags.b7_maitre = true;
    if (st.wearingDisguise) {
      game.say([
        L("maitre", "(Squints through his spectacles at Frasier's Eddie-fur goatee and cork pin.) Ah! A visiting provincial sommelier from the Cork Crew!"),
        L("maitre", "Do consult the Wine List lectern—the 1982 awaits, Monsieur… ah, slightly damp."),
      ]);
    } else {
      game.addNote("Le Cigare Volant Maître d' says 'Niles is in another cellar!' Need a Cork-Sommelier Disguise (Inventory Workbench: Piano Cork + Brie Wheel + Eddie's Fur + Apron).");
      game.say([
        L("maitre", "Niles is in another cellar! I have said this, and I shall keep saying it. Members and Cork Crew sommeliers only!"),
        L("frasier", "Blast it! He recognizes me immediately. I'll need a disguise worthy of a 1999 European adventure game…"),
        L("narrator", "GK3 Disguise Puzzle: Collect Eddie's Fur (click Take on Eddie), Piano Cork, Wheel of Brie, and a Service Apron (here or Café Nervosa), then click 'Assemble Disguise' inside Inventory!"),
      ]);
    }
    return;
  }

  if (id === "din_list") {
    if (!st.wearingDisguise) {
      game.say([
        L("maitre", "Hands off the Grand Cru Wine List, Dr. Crane! Members and accredited cork-hatted kidnappers only!"),
      ]);
      return;
    }
    if (!st.flags.b7_list) {
      st.flags.b7_list = true;
      game.addPoints(20, "b7_list_pts");
      game.addNote("In disguise, inspected Le Cigare Volant's Wine List: the 1982 Bordeaux is explicitly marked 'DOOR.'");
      game.say([
        L("frasier", "(Adopting a terrible French accent) Ah, oui! Look at the Wine List—beside the 1982 Bordeaux, someone has penciled 'DOOR.'"),
        L("frasier", "Of course it is. Now to descend through the Private Wine Cellar Door!"),
      ]);
    } else {
      game.say([L("frasier", "The 1982 is marked 'DOOR.' Head right through the Cellar Door.")]);
    }
    return;
  }

  if (id === "din_cellar") {
    if (!st.flags.b7_list) {
      game.say([L("maitre", "Members and kidnappers only! Consult the Wine List in proper sommelier attire first.")]);
      return;
    }
    st.flags.b7_cellar_open = true;
    game.say([
      L("frasier", "The cellar stairs smell like a doctoral thesis on tannins. Niles has definitely been near here."),
    ], () => game.travelToScene("cellar"));
    return;
  }

  // ROOM 7B: PRIVATE CELLAR
  if (id === "cel_back") {
    game.say([L("frasier", "Back up to the dining room. I am not finished being judged.")], () => game.travelToScene("dining"));
    return;
  }

  if (id === "cel_rack1") {
    if (!st.flags.opt_bottle_shiraz) {
      st.flags.opt_bottle_shiraz = true;
      game.addBottles(1);
      game.addPoints(15, "opt_shiraz_pts");
      game.say([
        L("frasier", "A Shiraz with entirely too much ambition. Niles would riot. This rack doesn't budge—though I'll confiscate one decent bottle for the ransom! (+1 Bottle)"),
      ]);
    } else {
      game.say([L("frasier", "Ambitious Shiraz. Immovable.")]);
    }
    return;
  }

  if (id === "cel_rack2") {
    if (verb === "eddie") {
      if (!st.flags.opt_bottle_corked) {
        st.flags.opt_bottle_corked = true;
        game.addBottles(1);
        game.addPoints(15, "opt_corked_pts");
        game.audio.sfx("bark");
        game.say([
          L("eddie", "(Ignores the corked bottles and paws a pristine Pomerol tucked at the bottom!)"),
          L("frasier", "A discerning hound! +1 Ransom Bottle."),
        ]);
      } else {
        game.say([L("frasier", "Corked—and not in the fun, kidnapper-coded way.")]);
      }
      return;
    }
    game.say([L("frasier", "Corked! And not in the fun, kidnapper-coded way. Maybe Eddie smells one survivor down low.")]);
    return;
  }

  if (id === "cel_rack82") {
    if (!st.flags.b7_rack_open) {
      st.flags.b7_rack_open = true;
      game.audio.sfx("cork");
      game.reloadCurrentScene();
      game.stageEncounter?.({
        camPos: [0.2, 2.15, 0.4],
        camLook: [2.9, 1.32, -2.5],
      });
      game.say([
        L("frasier", "The 1982 Bordeaux rack swings open with a dignified groan!"),
        L("head_sommelier", "(Bows deeply, adjusts his cork crown, and draws a gleaming red crowbar.) Welcome to the private cellar, Dr. Crane!"),
      ]);
      return;
    }
    game.say([L("frasier", "The 1982 rack is already swung wide open. Deal with the Head Sommelier!")]);
    return;
  }

  if (id === "cel_boss") {
    // BOSS 1 DUEL: HEAD SOMMELIER
    game.say(
      [
        L("head_sommelier", "A crowbar and a 1982 Pomerol—the finest pairing in Seattle! Prepare to be decanted!"),
      ],
      null,
      [
        {
          label: "👜 Parry the crowbar with Daphne's Market Bag & critique his pour!",
          onSelect: () => {
            game.audio.sfx("bonmot");
            game.say(
              [
                L("frasier", "Clang! Daphne's turnips hold firm! And furthermore, waving a vintage Bordeaux like a bludgeon agitates the sediment!"),
                L("head_sommelier", "Gasp—the sediment! My decanting certification! Wait—I still have my cork barrage!"),
              ],
              null,
              [
                {
                  label: "🐾 Send Eddie to untie his apron + deliver the coup de grâce Bon Mot!",
                  onSelect: () => {
                    st.flags.b7_done = true;
                    st.wearingDisguise = false;
                    game.addItem("needle_token");
                    game.addBottles(3);
                    game.addPoints(40, "b7_done_pts");
                    game.addNote("Defeated Head Sommelier in Le Cigare Volant's hidden 1982 cellar! Recovered 3 bottles and a Space Needle Lift Token.");
                    game.audio.sfx("points");
                    game.say([
                      L("eddie", "(Snaps the apron string cleanly! The Head Sommelier trips straight into an empty barrel!)"),
                      L("head_sommelier", "Ugh! Fine! Niles isn't even here—look from the Space Needle if you want our waterfront flag!"),
                      L("narrator", "BOSS 1 DEFEATED! Recovered +3 Ransom Bottles & the Space Needle Lift Token! Advancing to Wednesday Night."),
                    ], () => game.advanceBlock());
                  },
                },
              ]
            );
          },
        },
        {
          label: "🥸 Insist you are a fellow Cork Crew member in your Eddie-fur goatee",
          onSelect: () => {
            game.adjustPalate(-5);
            game.say([
              L("head_sommelier", "Your goatee smells of Brie and terrier! En garde—try Daphne's heavy bag instead!"),
            ]);
          },
        },
      ]
    );
    return;
  }

  // ===================== BLOCK 9: THE SPACE NEEDLE =====================
  if (id === "ndl_cooler") {
    if (!st.flags.opt_bottle_needle) {
      st.flags.opt_bottle_needle = true;
      game.addBottles(1);
      game.addPoints(15, "opt_needle_pts");
      game.say([
        L("frasier", "A Cork Crew lookout cooler left behind the pedestal—containing a chilled bottle of Champagne! +1 Ransom Bottle."),
      ]);
    } else {
      game.say([L("frasier", "Just melting ice and soggy cocktail napkins.")]);
    }
    return;
  }

  if (id === "ndl_viewer") {
    if (!st.flags.b9_viewer) {
      st.flags.b9_viewer = true;
      st.sidneyClues.cork_flag = true;
      game.addPoints(20, "b9_viewer_pts");
      game.addNote("Spotted a waterfront warehouse at bearing 245° WSW flying a literal Cork Flag! Time to triangulate in SIDNEY Map Overlay.");
      game.say([
        L("frasier", "Good heavens! Through the viewer—a waterfront warehouse at 245° West-Southwest, flying a literal CORK FLAG!"),
        L("frasier", "Of course the hideout has a flag. They are utterly committed to the bit."),
        L("narrator", "Open KACL-780 SIDNEY → Seattle Map Overlay to triangulate the exact Pier coordinates!"),
      ], () => game.sidney.open("map"));
    } else {
      game.say([L("frasier", "Still fluttering proudly on the waterfront: a giant cork flag at 245° WSW.")]);
    }
    return;
  }

  if (id === "ndl_martin") {
    if (!st.flags.b9_viewer) {
      game.say([L("martin", "Look in the viewer first, Fraiz. I'm not your scout and I'm not leaning over that rail.")]);
      return;
    }
    if (!st.flags.sidney_map_done) {
      game.say([L("martin", "Plug that bearing into Roz's SIDNEY map computer so we actually know which pier it is!")], () => game.sidney.open("map"));
      return;
    }
    if (!st.flags.b9_martin) {
      st.flags.b9_martin = true;
      game.addPoints(20, "b9_martin_pts");
      game.addNote("Martin gave reluctant tactical coaching ('When the big one flashes, step aside!'). Cork Captain ambushed the elevator!");
      game.say([
        L("martin", "Pier 54, huh? Listen—I'm not giving advice, but when the big guy in the admiral cork hat telegraphs a charge, don't stand there correcting his grammar. Step aside!"),
        L("martin", "Use your Bon Mot when the wind's at your back. And quit calling me from every floor."),
        L("frasier", "Thank you, Dad. That is the least humiliating advice I've received all week."),
      ], () => {
        game.reloadCurrentScene();
        game.audio.sfx("door");
        game.stageEncounter?.({
          camPos: [-1.4, 2.2, 3.5],
          camLook: [1.4, 1.35, 1.8],
        });
        game.say([
          L("cork_captain", "(Steps out of the elevator into the howling Seattle rain!) Going down, Dr. Crane?! Not on my deck!"),
        ]);
      });
    } else {
      game.say([L("martin", "Handle Cork Captain by the elevator! I'll keep the view—somebody should.")]);
    }
    return;
  }

  if (id === "ndl_elev") {
    if (!st.flags.b9_martin) {
      game.say([L("frasier", "I am not riding down until Dad has said his piece. He clearly has a piece.")]);
      return;
    }
    if (!st.flags.b9_done) {
      game.say([L("frasier", "Cork Captain is blocking the Space Needle elevator! Confront him directly.")]);
      return;
    }
    game.say([L("frasier", "Elevator's clear—Pier 54 awaits!")]);
    return;
  }

  if (id === "ndl_captain") {
    // BOSS 2 DUEL: CORK CAPTAIN (WINDY OBSERVATION DECK)
    game.say(
      [
        L("cork_captain", "Ahoy, radio shrink! Feel the Puget Sound gale—I'm charging straight down your lane!"),
      ],
      null,
      [
        {
          label: "💨 Follow Martin's advice: Step aside out of the lane as he flashes!",
          onSelect: () => {
            game.audio.sfx("cork");
            game.say(
              [
                L("frasier", "(Sidesteps cleanly!) Martin was right—moving laterally is remarkably effective!"),
                L("cork_captain", "Whoa—my giant cork admiral hat caught the crosswind! Hold still while I recalibrate!"),
              ],
              null,
              [
                {
                  label: "✒️ Fire a downwind Bon Mot + Eddie ankle-lunge to topple his cork hat!",
                  onSelect: () => {
                    st.flags.b9_done = true;
                    game.addBottles(3);
                    game.addPoints(40, "b9_done_pts");
                    game.addNote("Defeated Cork Captain on the Space Needle Observation Deck! Heading to Pier 54 Waterfront Hideout.");
                    game.audio.sfx("points");
                    game.say([
                      L("frasier", "A nautical theme for a subterranean wine cartel?! Your branding is derivative and structurally unsound!"),
                      L("cork_captain", "My hat! My majestic cork hat is blowing toward Bainbridge Island! Forget it—Pier 54's all yours!"),
                      L("martin", "Elevator's yours, Fraiz. Go get your brother!"),
                      L("narrator", "BOSS 2 DEFEATED! Recovered +3 Ransom Bottles! Descending to Pier 54 — The Waterfront Hideout!"),
                    ], () => game.advanceBlock());
                  },
                },
              ]
            );
          },
        },
        {
          label: "🗣️ Stand your ground and correct his nautical terminology",
          onSelect: () => {
            game.adjustPalate(-5);
            game.say([
              L("martin", "Fraiz!! What did I JUST say?! Don't stand there correcting him—step aside!"),
            ]);
          },
        },
      ]
    );
    return;
  }

  // ===================== BLOCK 10: WATERFRONT HIDEOUT (FINALE) =====================
  if (id === "hid_stash") {
    if (!st.flags.opt_bottle_stash) {
      st.flags.opt_bottle_stash = true;
      game.addBottles(1);
      game.addPoints(15, "opt_stash_pts");
      game.say([
        L("frasier", "Cases upon cases of ransom wine. I'll salvage one untouched 1985 Pauillac before this place collapses into tearful chaos. (+1 Ransom Bottle)"),
      ]);
    } else {
      game.say([L("frasier", "Stacks of trembling ransom bottles. Some of them are innocent.")]);
    }
    return;
  }

  if (id === "hid_table") {
    if (!st.flags.b10_key) {
      st.flags.b10_key = true;
      game.addItem("cell_key");
      game.addPoints(20, "b10_key_pts");
      game.say([
        L("frasier", "The Cell Key—flung violently against the brick wall. They refuse to go back in there."),
        L("thief", "(Sobbing) He scored our ransom wine a SEVENTY-TWO. Out loud!"),
      ], () => game.reloadCurrentScene());
    } else {
      game.say([L("frasier", "An empty wooden table stained with kidnapper tears.")]);
    }
    return;
  }

  if (id === "hid_thief") {
    game.say([
      L("thief", "Please, Dr. Crane—unlock the cell and talk to him! He won't stop talking about malolactic fermentation, and even the door is afraid!"),
    ]);
    return;
  }

  if (id === "hid_niles") {
    if (!st.flags.b10_key) {
      game.say([L("niles", "The cell key is over on the table, Frasier. They threw it and then apologized to it.")]);
      return;
    }
    if (!st.flags.b10_niles) {
      st.flags.b10_niles = true;
      st.selectedItem = null;
      game.addPoints(25, "b10_niles_pts");
      game.audio.sfx("chime");
      game.say([
        L("frasier", "Niles! You're free! Come on!"),
        L("niles", "Oh, very well—I suppose I can leave. They have learned virtually nothing about tannins."),
        L("niles", "Do handle The Broker in the back room before we go. He still thinks Merlot is a personality."),
        L("frasier", "Only you could annoy a ransom into unconditional surrender. I am almost proud."),
      ], () => game.reloadCurrentScene());
    } else {
      game.say([L("niles", "The Broker awaits behind the velvet curtains. Do try not to scuff the innocent bottles.")]);
    }
    return;
  }

  if (id === "hid_broker") {
    if (!st.flags.b10_niles) {
      game.say([L("thief", "Please unlock your brother's cell first! Win or lose against The Broker, just promise you'll take Niles!")]);
      return;
    }
    // FINAL BOSS DUEL: THE BROKER (FRASIER + NILES DUAL SHOWDOWN!)
    game.say(
      [
        L("broker", "So! Dr. Frasier Crane finally arrives at Pier 54. Your brother has been… an educational experience. Now hand over my eight cases!"),
      ],
      null,
      [
        {
          label: "🗂️ Present SIDNEY Evidence: Unmask the crossed-out caterer & forged 1982!",
          onSelect: () => {
            game.audio.sfx("bonmot");
            game.say(
              [
                L("frasier", "Your entire syndicate is a fraudulent farce! Our SIDNEY forensics linked your caterer's 'lovely hand' from Elliott Bay to Café Nervosa, Pike Place Brie invoices, and a bogus 1982 cellar!"),
                L("broker", "N-no! My curated criminal mystique! At least I still have my signature house Merlot!"),
              ],
              null,
              [
                {
                  label: "🍷 Tag in Niles for the Final Dual-Brother Oenological Takedown!",
                  onSelect: () => {
                    st.flags.b10_done = true;
                    st.completed = true;
                    st.elapsedMs = Date.now() - st.startedAt;
                    game.addPoints(50, "b10_done_pts");
                    game.audio.playTrack("ending");
                    game.audio.sfx("points");
                    const rich = st.bottles >= 16;
                    game.say([
                      L("niles", "Your 'signature Merlot' is a 72-point tragedy served at 74 degrees—and frankly, your cork-hatted minions are weeping in the corridor."),
                      L("broker", "STOP! WE SURRENDER! He has been lecturing since Tuesday!!"),
                      L("niles", "I told them a ransom in Merlot was gouging. They broke on the second pour."),
                      L("thief", rich
                        ? "Keep all the bottles! Keep the whole cellar! We will PAY you to remove him—in quiet!"
                        : "We don't even want the rest of the wine! Please, just take him home!"),
                      L("frasier", "Niles, you have weaponized a palate. I am impressed—and deeply, profoundly tired."),
                      L("niles", "I was never in peril, Frasier. They were."),
                      L("martin", "(Calling from the cab outside) Can we go home now?! Eddie misses the chair, and I miss not being in this!"),
                    ], () => game.showEnding());
                  },
                },
              ]
            );
          },
        },
      ]
    );
    return;
  }

  // Fallback
  game.say([L("frasier", `A thoroughly unremarkable ${hotspot.label.toLowerCase()}.`)]);
}
