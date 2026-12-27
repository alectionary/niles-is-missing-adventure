// Gabriel Knight 3-style Diegetic Close-Up Forensic Clue Inspection Loupe.
// Lets players zoom right into 6 signature physical clues and click forensic
// hotspots on the evidence itself before cross-referencing in KACL-780 SIDNEY.

export const CLUE_LOUPES = {
  apt_piano: {
    id: "apt_piano",
    title: "Steinway Harp — Ransom Note & Jammed Cork",
    subtitle: "Click forensic details on the evidence to examine under Frasier's magnifying loupe.",
    visualStyle: "parchment",
    excerpt: "“TO PROMPTLY RETURN THE FANCY ONE: LEAVE EIGHT CASES OF GRAND CRU. — THE CORK CREW”",
    points: [
      {
        id: "split_inf",
        label: "Split Infinitive ('To Promptly Return')",
        x: 24,
        y: 34,
        note: "Ransom Note Forensics: Split infinitive + heavy downward pen pressure suggests an agitated, poorly educated oenophile.",
        comment: "FRASIER: 'To promptly return'! Dear God—not only have they abducted my brother, they've assaulted Strunk & White!",
      },
      {
        id: "merlot_ring",
        label: "Purple Wine Ring Stain",
        x: 76,
        y: 62,
        note: "Ransom Note Forensics: Cheap bulk Merlot blotch matching the café napkin and elevator sign.",
        comment: "FRASIER: An aggressively tannic, over-oaked domestic Merlot ring—no civilized Sommelier would pour this without gloves.",
      },
      {
        id: "cheap_cork",
        label: "Agglomerated Piano Cork",
        x: 54,
        y: 78,
        note: "Ransom Note Forensics: Composite cork stamped with a faint crescent waterfront mark.",
        comment: "FRASIER: Glued cork crumbs wedged directly into my middle C string! Wait—there's a faint red crescent embossed on the crown.",
      },
    ],
  },
  lob_elev: {
    id: "lob_elev",
    title: "Forged 'OUT OF ORDER' Elevator Sign",
    subtitle: "Examine the taped cardboard placard blocking Elliott Bay Towers' elevator.",
    visualStyle: "cardboard",
    excerpt: "“OUT OF ORDER — USE STAIRS (DEFINITELY NOT A HEIST)”",
    points: [
      {
        id: "cork_doodles",
        label: "Marginalia Cork Doodles",
        x: 28,
        y: 66,
        note: "Elevator Sign Forensics: Identical cork-shaped margin doodles as the Steinway ransom note.",
        comment: "FRASIER: Tiny wine-cork doodles in the corner—the exact same idiosyncratic hand that vandalized my Steinway!",
      },
      {
        id: "tape_smudge",
        label: "Greasy Cheese-Rind Thumbprint",
        x: 74,
        y: 30,
        note: "Elevator Sign Forensics: Faint triple-crème Brie smudge on the masking tape edge.",
        comment: "FRASIER: Good Lord—that's triple-crème Brie grease on the masking tape. They stopped at Pike Place before coming here!",
      },
    ],
  },
  cafe_corner: {
    id: "cafe_corner",
    title: "Café Nervosa — Corner Table Napkin & Tab",
    subtitle: "Inspect the abandoned cocktail napkin tucked beneath the sugar caddy.",
    visualStyle: "napkin",
    excerpt: "“LE BOUCHON ROUGE · 2x ESPRESSO · DELIVER TO CELLAR DOOR '82”",
    points: [
      {
        id: "bouchon_mark",
        label: "'Le Bouchon Rouge' Sketch",
        x: 32,
        y: 38,
        note: "Café Napkin Forensics: 'Le Bouchon Rouge' (The Red Cork) sketched next to a Seattle skyline triangle.",
        comment: "FRASIER: 'Le Bouchon Rouge'—The Red Cork! This matches the handwriting we need to scan into KACL-780 SIDNEY.",
      },
      {
        id: "cellar_82",
        label: "Circled '82' Wine Vintage Note",
        x: 72,
        y: 64,
        note: "Café Napkin Forensics: '82' circled three times—pointing straight to a 1982 Bordeaux rack.",
        comment: "FRASIER: '82 circled thrice… Le Cigare Volant's prized 1982 Bordeaux vault!",
      },
    ],
  },
  niles_thermo: {
    id: "niles_thermo",
    title: "Cellar Wall Thermometer (74°F!)",
    subtitle: "Niles inspects the abominable storage conditions of his captors' holding cellar.",
    visualStyle: "brass",
    excerpt: "“74° FAHRENHEIT · HUMIDITY 38% · WATERFRONT PIER”",
    points: [
      {
        id: "temp_74",
        label: "74°F Mercury Column",
        x: 42,
        y: 32,
        note: "Niles Cellar Forensics: Cellar is 19 degrees too warm (74°F)—ruining the captors' ransom Merlot.",
        comment: "NILES: Seventy-four degrees! Why not just store their Bordeaux on top of a radiator and call it mulled cider?!",
      },
      {
        id: "salt_rust",
        label: "Brackish Salt-Air Corrosion",
        x: 68,
        y: 72,
        note: "Niles Cellar Forensics: Heavy Puget Sound salt-air rust on the brass bezel confirms a waterfront pier.",
        comment: "NILES: Salt-air pitting along the brass rim… and I hear ferry horns every quarter hour. We are right on Elliott Bay.",
      },
    ],
  },
  cel_rack82: {
    id: "cel_rack82",
    title: "1982 Bordeaux Rack — Concealed Mechanism",
    subtitle: "Inspect the mahogany joinery behind the dusty Grand Cru bottles.",
    visualStyle: "mahogany",
    excerpt: "“CHÂTEAU MARGAUX 1982 · [CARVED: 'DOOR']”",
    points: [
      {
        id: "carved_door",
        label: "Carved 'DOOR' Latch Label",
        x: 36,
        y: 44,
        note: "1982 Cellar Forensics: A concealed spring-latch bottle sits right beside the carved word 'DOOR'.",
        comment: "FRASIER: Subtlety was never their forte—someone literally carved 'DOOR' next to the third bottle on the left.",
      },
      {
        id: "floor_scuff",
        label: "Curved Pivot Scuff Arc",
        x: 66,
        y: 76,
        note: "1982 Cellar Forensics: Fresh semicircular scrape on the stone floor proves the rack swings inward.",
        comment: "FRASIER: Fresh boot and caster arcs in the cellar dust—this entire rack pivots open into a hidden passage!",
      },
    ],
  },
  ndl_viewer: {
    id: "ndl_viewer",
    title: "Space Needle Skyline Viewer — Pier 54 Sightline",
    subtitle: "Peer through the coin-operated binoculars across rainy Elliott Bay.",
    visualStyle: "optics",
    excerpt: "“BEARING 245° WSW · PIER 54 WAREHOUSE ROOF”",
    points: [
      {
        id: "bearing_245",
        label: "245° WSW Azimuth Ring",
        x: 30,
        y: 36,
        note: "Skyline Viewer Forensics: Bearing 245° WSW locks directly onto Seattle's Pier 54 waterfront.",
        comment: "FRASIER: Two hundred forty-five degrees west-southwest—feed this bearing into SIDNEY's Seattle Map!",
      },
      {
        id: "cork_flag",
        label: "Giant Cork Pennant on Roof",
        x: 70,
        y: 56,
        note: "Skyline Viewer Forensics: A crimson banner bearing a giant wine cork flaps above Pier 54.",
        comment: "FRASIER: Good heavens, they've hoisted a crimson cork pennant on the warehouse roof like theatrical pirates!",
      },
    ],
  },
};

export function hasClueLoupe(hotspotId) {
  return Object.prototype.hasOwnProperty.call(CLUE_LOUPES, hotspotId);
}
