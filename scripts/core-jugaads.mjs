/**
 * The 28 originals. These are the only jugaads with hand-drawn artwork
 * (`art: true` -> scripts/motifs.mjs). Everything here is the source of truth
 * for both supabase/seed.sql and src/lib/demo-data.ts.
 */
export const CORE_JUGAADS = [
  {
    "title": "Table fan + gili chaddar = poor man's AC",
    "description": "Hang a wet bedsheet or khus mat right in front of the table fan and point it at the bed. Air comes through the wet cloth and drops the room temperature by a few degrees. Re-wet it once at 2am. Works best in dry heat — in humid coastal cities it just makes the room sticky.",
    "category": "mausam",
    "problem_tags": [
      "garmi",
      "no ac",
      "summer",
      "power bill"
    ],
    "upvotes": 412,
    "tried_count": 188,
    "art": true
  },
  {
    "title": "Newspaper on the west-facing window",
    "description": "Tape a double layer of newspaper on the outside of whichever window catches the 3pm sun. The room stays noticeably cooler till evening and it costs nothing. Comes off in two seconds when the season changes.",
    "category": "mausam",
    "problem_tags": [
      "garmi",
      "heat",
      "summer",
      "curtain"
    ],
    "upvotes": 233,
    "tried_count": 96,
    "art": true
  },
  {
    "title": "Matka water beats the fridge",
    "description": "A clay matka keeps water at exactly the temperature your throat actually wants. Rinse it every third day, keep it on a wet cloth, and change the water daily. Zero electricity, and nobody gets a sore throat in May.",
    "category": "rasoi",
    "problem_tags": [
      "cold water",
      "summer",
      "no fridge",
      "electricity"
    ],
    "upvotes": 356,
    "tried_count": 140,
    "art": true
  },
  {
    "title": "Cooler pump dead? Bucket and a mug",
    "description": "When the submersible pump in the desert cooler burns out, pour half a bucket of water directly over the khus pads every hour. Not elegant, but it gets you through the night until the electrician comes on Monday.",
    "category": "mausam",
    "problem_tags": [
      "cooler",
      "pump",
      "garmi",
      "repair"
    ],
    "upvotes": 141,
    "tried_count": 73,
    "art": true
  },
  {
    "title": "Phone torch + water bottle = room lantern",
    "description": "Stand your phone torch-up under a transparent bottle full of water. The water scatters the beam into soft light that fills the whole room instead of one harsh spot. The classic power-cut move, and it still works better than most emergency lights.",
    "category": "bijli",
    "problem_tags": [
      "power cut",
      "light",
      "load shedding",
      "emergency"
    ],
    "upvotes": 528,
    "tried_count": 261,
    "art": true
  },
  {
    "title": "Rubber band on a stripped screw",
    "description": "Screw head gone round and the screwdriver just spins? Lay a wide rubber band flat over the head, press the screwdriver into it hard, and turn slowly. The rubber fills the chewed grooves and gives the bit something to bite.",
    "category": "ghar",
    "problem_tags": [
      "screw",
      "repair",
      "tools",
      "stripped"
    ],
    "upvotes": 389,
    "tried_count": 174,
    "art": true
  },
  {
    "title": "Steel plate as a TV antenna booster",
    "description": "For an old set-top or FM antenna, clip a steel plate or a piece of foil behind the wire as a reflector and angle it towards the tower. Signal jumps a bar or two. Half of small-town India watched cricket like this.",
    "category": "bijli",
    "problem_tags": [
      "tv",
      "signal",
      "antenna",
      "cable"
    ],
    "upvotes": 174,
    "tried_count": 61,
    "art": true
  },
  {
    "title": "Router on top of the almirah",
    "description": "Wi-Fi weak in the back room? Move the router high and central instead of behind the TV. Height beats everything — no new hardware, no plan upgrade. Keep it away from the microwave and the fish tank.",
    "category": "bijli",
    "problem_tags": [
      "wifi",
      "internet",
      "slow",
      "router"
    ],
    "upvotes": 267,
    "tried_count": 129,
    "art": true
  },
  {
    "title": "Roll the remote batteries before replacing them",
    "description": "Before you run to the shop, pop the batteries out, roll each one between your fingers, and put them back. Redistributing the paste inside buys you another week or two. Works about half the time, which is a great return on ten seconds.",
    "category": "bijli",
    "problem_tags": [
      "remote",
      "battery",
      "tv",
      "not working"
    ],
    "upvotes": 298,
    "tried_count": 203,
    "art": true
  },
  {
    "title": "Steel plate on the pressure cooker",
    "description": "Put a heavy steel plate on top of the cooker lid while the dal cooks. Pressure holds steadier, the whistle stops spitting starch over the whole platform, and the dal is done faster.",
    "category": "rasoi",
    "problem_tags": [
      "cooker",
      "dal",
      "kitchen",
      "cleaning"
    ],
    "upvotes": 187,
    "tried_count": 82,
    "art": true
  },
  {
    "title": "Milk packet as an icing bag",
    "description": "Wash an empty milk pouch, fill it with cream or batter, snip one corner. Instant piping bag for birthday cake letters. Snip small — you can always cut bigger, you cannot cut smaller.",
    "category": "rasoi",
    "problem_tags": [
      "cake",
      "baking",
      "icing",
      "birthday"
    ],
    "upvotes": 221,
    "tried_count": 118,
    "art": true
  },
  {
    "title": "Wet cloth trick to read a gas cylinder",
    "description": "Wipe a wet cloth down the side of the cylinder. The part still holding gas stays wet longer and dries darker — that line is your fuel gauge. Now you know whether to book the refill today or next week.",
    "category": "rasoi",
    "problem_tags": [
      "gas",
      "cylinder",
      "lpg",
      "refill"
    ],
    "upvotes": 604,
    "tried_count": 312,
    "art": true
  },
  {
    "title": "Cotton cloth as a tea strainer",
    "description": "Strainer missing or clogged? A clean thin cotton cloth stretched over the cup and held with one hand does the job, and it catches the fine adrak bits that a steel strainer lets through.",
    "category": "rasoi",
    "problem_tags": [
      "chai",
      "tea",
      "strainer",
      "kitchen"
    ],
    "upvotes": 132,
    "tried_count": 64,
    "art": true
  },
  {
    "title": "Coconut shell scrubber",
    "description": "Half a dried coconut shell, sanded flat on the rim, scrubs burnt kadhai bottoms better than steel wool and never rusts in the sink. Free with every coconut.",
    "category": "rasoi",
    "problem_tags": [
      "cleaning",
      "burnt",
      "utensils",
      "scrub"
    ],
    "upvotes": 118,
    "tried_count": 41,
    "art": true
  },
  {
    "title": "Cycle tube rubber as a tap washer",
    "description": "A dripping tap is almost always a dead washer. Cut a small circle out of an old cycle tube, put it where the rubber washer was, tighten. Stops the drip for months and costs zero.",
    "category": "paani",
    "problem_tags": [
      "leaking tap",
      "drip",
      "plumbing",
      "repair"
    ],
    "upvotes": 246,
    "tried_count": 91,
    "art": true
  },
  {
    "title": "Whistle in the overhead tank pipe",
    "description": "Fit a cheap plastic whistle into the tank's overflow pipe. The moment the tank fills, the escaping water blows the whistle and you hear it from inside the house. Saves hundreds of litres a month and no motor gets burnt.",
    "category": "paani",
    "problem_tags": [
      "water tank",
      "overflow",
      "motor",
      "wastage"
    ],
    "upvotes": 331,
    "tried_count": 87,
    "art": true
  },
  {
    "title": "Cold drink bottle drip irrigation",
    "description": "Pierce four pinholes in a 2-litre bottle, bury it neck-down beside the tulsi or tomato plant, fill it. The plant drinks slowly for four or five days. Perfect before you leave for a wedding.",
    "category": "paani",
    "problem_tags": [
      "plants",
      "watering",
      "holiday",
      "garden"
    ],
    "upvotes": 209,
    "tried_count": 112,
    "art": true
  },
  {
    "title": "Bucket bath beats the shower",
    "description": "One bucket and a mug uses roughly 15–20 litres. A ten-minute shower uses closer to 100. Same bath, one-fifth the water, and the geyser runs half as long.",
    "category": "paani",
    "problem_tags": [
      "water saving",
      "bath",
      "bill",
      "geyser"
    ],
    "upvotes": 163,
    "tried_count": 205,
    "art": true
  },
  {
    "title": "Chappal under the wobbly table leg",
    "description": "Fold a rubber slipper, cut it to thickness, wedge it under the short leg. It grips the floor better than folded paper and does not compress over time. The most-deployed jugaad in India.",
    "category": "ghar",
    "problem_tags": [
      "wobbly",
      "furniture",
      "table",
      "fix"
    ],
    "upvotes": 274,
    "tried_count": 231,
    "art": true
  },
  {
    "title": "Candle wax on a sticky drawer",
    "description": "Rub a plain candle along the wooden runners of a jammed drawer or window. The wax fills the rough grain and the drawer glides. Better than oil, which just collects dust and turns into paste.",
    "category": "ghar",
    "problem_tags": [
      "drawer",
      "stuck",
      "wood",
      "sliding"
    ],
    "upvotes": 195,
    "tried_count": 88,
    "art": true
  },
  {
    "title": "Toothpaste over a nail hole",
    "description": "Moving out and the wall has picture nails all over it? White toothpaste, pressed in with a finger and wiped flat, fills small holes convincingly on white walls. Let it dry fully before the landlord walks in.",
    "category": "ghar",
    "problem_tags": [
      "deposit",
      "wall",
      "rented house",
      "moving"
    ],
    "upvotes": 342,
    "tried_count": 156,
    "art": true
  },
  {
    "title": "Balcony rope pulley for deliveries",
    "description": "A rope and a cloth bag lowered from the third-floor balcony collects milk, vegetables and post without four flights of stairs. Standard equipment in Kolkata and Mumbai chawls for decades.",
    "category": "ghar",
    "problem_tags": [
      "delivery",
      "stairs",
      "balcony",
      "lift"
    ],
    "upvotes": 288,
    "tried_count": 74,
    "art": true
  },
  {
    "title": "Tilt the scooter when petrol runs out",
    "description": "Fuel light on and the pump is 2km away? Lean the scooter hard to the left for a few seconds, then start. It pushes the last bit of petrol in the tank towards the outlet. Enough for a kilometre or two.",
    "category": "gaadi",
    "problem_tags": [
      "petrol",
      "scooter",
      "fuel",
      "stranded"
    ],
    "upvotes": 457,
    "tried_count": 216,
    "art": true
  },
  {
    "title": "Sunglasses as a phone stand",
    "description": "Open the arms, lay them flat, rest the phone in the fold. Instant hands-free stand for maps or a video call. Every long-distance driver has done this at a dhaba.",
    "category": "rozmarra",
    "problem_tags": [
      "phone stand",
      "travel",
      "video",
      "hands free"
    ],
    "upvotes": 176,
    "tried_count": 143,
    "art": true
  },
  {
    "title": "Neem leaf smoke for mosquitoes",
    "description": "Dry neem leaves smouldered in a steel plate for five minutes clear a room of mosquitoes without a coil. Do it with the windows open and step out while it burns — smoke in a shut room is not the goal.",
    "category": "safety",
    "problem_tags": [
      "mosquito",
      "dengue",
      "coil",
      "natural"
    ],
    "upvotes": 214,
    "tried_count": 97,
    "art": true
  },
  {
    "title": "Newspaper inside wet shoes",
    "description": "Stuff crumpled newspaper into soaked shoes and change it after two hours. Dries them by morning and kills the smell, and unlike a heater it will not warp the sole.",
    "category": "mausam",
    "problem_tags": [
      "monsoon",
      "wet shoes",
      "rain",
      "smell"
    ],
    "upvotes": 251,
    "tried_count": 168,
    "art": true
  },
  {
    "title": "Safety pin for a broken chappal",
    "description": "Strap popped out of the sole mid-market? Push a safety pin through the strap and the base and clip it underneath. Gets you home, and honestly some people never fix it properly after that.",
    "category": "paisa",
    "problem_tags": [
      "chappal",
      "broken",
      "shoes",
      "quick fix"
    ],
    "upvotes": 302,
    "tried_count": 254,
    "art": true
  },
  {
    "title": "Thread wrap on broken spectacle arms",
    "description": "When the hinge screw disappears, line up the holes and wrap thick thread tightly through and around them, then dab a drop of glue. Holds for weeks and looks deliberate if you use black thread.",
    "category": "paisa",
    "problem_tags": [
      "spectacles",
      "glasses",
      "broken",
      "repair"
    ],
    "upvotes": 158,
    "tried_count": 79,
    "art": true
  }
];
