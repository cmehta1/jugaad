import type { Jugaad } from "@/lib/types";

/**
 * Offline fallback so `npm run dev` shows a full site before Supabase is wired up.
 * The same rows live in supabase/seed.sql — that file is the source of truth in production.
 */
export const DEMO_JUGAADS: Jugaad[] = [
  {
    "id": "4e622e3d-c8de-fc37-f514-d5a2779b4508",
    "title": "Table fan + gili chaddar = poor man's AC",
    "description": "Hang a wet bedsheet or khus mat right in front of the table fan and point it at the bed. Air comes through the wet cloth and drops the room temperature by a few degrees. Re-wet it once at 2am. Works best in dry heat — in humid coastal cities it just makes the room sticky.",
    "image_url": null,
    "video_url": null,
    "category": "mausam",
    "problem_tags": [
      "garmi",
      "no ac",
      "summer",
      "power bill"
    ],
    "upvotes": 412,
    "tried_count": 188,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-18T10:00:00Z"
  },
  {
    "id": "76d22bc3-d513-01b5-b39e-0f83a7863c3d",
    "title": "Newspaper on the west-facing window",
    "description": "Tape a double layer of newspaper on the outside of whichever window catches the 3pm sun. The room stays noticeably cooler till evening and it costs nothing. Comes off in two seconds when the season changes.",
    "image_url": null,
    "video_url": null,
    "category": "mausam",
    "problem_tags": [
      "garmi",
      "heat",
      "summer",
      "curtain"
    ],
    "upvotes": 233,
    "tried_count": 96,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-15T09:00:00Z"
  },
  {
    "id": "c1866b05-ad50-c09f-6ad4-93101e1ddc5b",
    "title": "Matka water beats the fridge",
    "description": "A clay matka keeps water at exactly the temperature your throat actually wants. Rinse it every third day, keep it on a wet cloth, and change the water daily. Zero electricity, and nobody gets a sore throat in May.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "cold water",
      "summer",
      "no fridge",
      "electricity"
    ],
    "upvotes": 356,
    "tried_count": 140,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-12T08:00:00Z"
  },
  {
    "id": "955ea1d1-80a7-7318-85be-fb05d79d3807",
    "title": "Cooler pump dead? Bucket and a mug",
    "description": "When the submersible pump in the desert cooler burns out, pour half a bucket of water directly over the khus pads every hour. Not elegant, but it gets you through the night until the electrician comes on Monday.",
    "image_url": null,
    "video_url": null,
    "category": "mausam",
    "problem_tags": [
      "cooler",
      "pump",
      "garmi",
      "repair"
    ],
    "upvotes": 141,
    "tried_count": 73,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-09T07:00:00Z"
  },
  {
    "id": "f80e5bd6-342d-a72a-b287-2d3710bd1a38",
    "title": "Phone torch + water bottle = room lantern",
    "description": "Stand your phone torch-up under a transparent bottle full of water. The water scatters the beam into soft light that fills the whole room instead of one harsh spot. The classic power-cut move, and it still works better than most emergency lights.",
    "image_url": null,
    "video_url": null,
    "category": "bijli",
    "problem_tags": [
      "power cut",
      "light",
      "load shedding",
      "emergency"
    ],
    "upvotes": 528,
    "tried_count": 261,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-06T06:00:00Z"
  },
  {
    "id": "b73acbd7-0ba4-8a7b-620d-b17e7a3331f5",
    "title": "Rubber band on a stripped screw",
    "description": "Screw head gone round and the screwdriver just spins? Lay a wide rubber band flat over the head, press the screwdriver into it hard, and turn slowly. The rubber fills the chewed grooves and gives the bit something to bite.",
    "image_url": null,
    "video_url": null,
    "category": "ghar",
    "problem_tags": [
      "screw",
      "repair",
      "tools",
      "stripped"
    ],
    "upvotes": 389,
    "tried_count": 174,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-08-03T05:00:00Z"
  },
  {
    "id": "2eef9aee-bebb-3c82-efd4-7a71a7b726f3",
    "title": "Steel plate as a TV antenna booster",
    "description": "For an old set-top or FM antenna, clip a steel plate or a piece of foil behind the wire as a reflector and angle it towards the tower. Signal jumps a bar or two. Half of small-town India watched cricket like this.",
    "image_url": null,
    "video_url": null,
    "category": "bijli",
    "problem_tags": [
      "tv",
      "signal",
      "antenna",
      "cable"
    ],
    "upvotes": 174,
    "tried_count": 61,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-31T04:00:00Z"
  },
  {
    "id": "eb484a1a-a87f-fb8f-d8dc-c79dbc29eb32",
    "title": "Router on top of the almirah",
    "description": "Wi-Fi weak in the back room? Move the router high and central instead of behind the TV. Height beats everything — no new hardware, no plan upgrade. Keep it away from the microwave and the fish tank.",
    "image_url": null,
    "video_url": null,
    "category": "bijli",
    "problem_tags": [
      "wifi",
      "internet",
      "slow",
      "router"
    ],
    "upvotes": 267,
    "tried_count": 129,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-28T03:00:00Z"
  },
  {
    "id": "3050be21-74ff-49ce-1255-735321b2c36b",
    "title": "Roll the remote batteries before replacing them",
    "description": "Before you run to the shop, pop the batteries out, roll each one between your fingers, and put them back. Redistributing the paste inside buys you another week or two. Works about half the time, which is a great return on ten seconds.",
    "image_url": null,
    "video_url": null,
    "category": "bijli",
    "problem_tags": [
      "remote",
      "battery",
      "tv",
      "not working"
    ],
    "upvotes": 298,
    "tried_count": 203,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-25T02:00:00Z"
  },
  {
    "id": "5096ba20-e72b-5a11-3e87-106e2f37afc5",
    "title": "Steel plate on the pressure cooker",
    "description": "Put a heavy steel plate on top of the cooker lid while the dal cooks. Pressure holds steadier, the whistle stops spitting starch over the whole platform, and the dal is done faster.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "cooker",
      "dal",
      "kitchen",
      "cleaning"
    ],
    "upvotes": 187,
    "tried_count": 82,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-22T01:00:00Z"
  },
  {
    "id": "8a48b62d-eb2d-7e55-6ec9-2b35bfd8afe7",
    "title": "Milk packet as an icing bag",
    "description": "Wash an empty milk pouch, fill it with cream or batter, snip one corner. Instant piping bag for birthday cake letters. Snip small — you can always cut bigger, you cannot cut smaller.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "cake",
      "baking",
      "icing",
      "birthday"
    ],
    "upvotes": 221,
    "tried_count": 118,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-19T00:00:00Z"
  },
  {
    "id": "8c2fff99-93fb-d49b-efa7-c529db07d53f",
    "title": "Wet cloth trick to read a gas cylinder",
    "description": "Wipe a wet cloth down the side of the cylinder. The part still holding gas stays wet longer and dries darker — that line is your fuel gauge. Now you know whether to book the refill today or next week.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "gas",
      "cylinder",
      "lpg",
      "refill"
    ],
    "upvotes": 604,
    "tried_count": 312,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-15T23:00:00Z"
  },
  {
    "id": "4b8b9121-4f4a-be73-a3c6-19212ee80310",
    "title": "Cotton cloth as a tea strainer",
    "description": "Strainer missing or clogged? A clean thin cotton cloth stretched over the cup and held with one hand does the job, and it catches the fine adrak bits that a steel strainer lets through.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "chai",
      "tea",
      "strainer",
      "kitchen"
    ],
    "upvotes": 132,
    "tried_count": 64,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-12T22:00:00Z"
  },
  {
    "id": "154ee946-afdc-dfa8-ae61-d8fd29c91a91",
    "title": "Coconut shell scrubber",
    "description": "Half a dried coconut shell, sanded flat on the rim, scrubs burnt kadhai bottoms better than steel wool and never rusts in the sink. Free with every coconut.",
    "image_url": null,
    "video_url": null,
    "category": "rasoi",
    "problem_tags": [
      "cleaning",
      "burnt",
      "utensils",
      "scrub"
    ],
    "upvotes": 118,
    "tried_count": 41,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-09T21:00:00Z"
  },
  {
    "id": "481309d0-c2c4-713f-d15e-39b615971bc7",
    "title": "Cycle tube rubber as a tap washer",
    "description": "A dripping tap is almost always a dead washer. Cut a small circle out of an old cycle tube, put it where the rubber washer was, tighten. Stops the drip for months and costs zero.",
    "image_url": null,
    "video_url": null,
    "category": "paani",
    "problem_tags": [
      "leaking tap",
      "drip",
      "plumbing",
      "repair"
    ],
    "upvotes": 246,
    "tried_count": 91,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-06T20:00:00Z"
  },
  {
    "id": "15f25bf9-d1ab-1dcb-1d76-7c2564ec6dde",
    "title": "Whistle in the overhead tank pipe",
    "description": "Fit a cheap plastic whistle into the tank's overflow pipe. The moment the tank fills, the escaping water blows the whistle and you hear it from inside the house. Saves hundreds of litres a month and no motor gets burnt.",
    "image_url": null,
    "video_url": null,
    "category": "paani",
    "problem_tags": [
      "water tank",
      "overflow",
      "motor",
      "wastage"
    ],
    "upvotes": 331,
    "tried_count": 87,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-07-03T19:00:00Z"
  },
  {
    "id": "7f7f4100-99b2-7f34-777b-0e981fa26f3d",
    "title": "Cold drink bottle drip irrigation",
    "description": "Pierce four pinholes in a 2-litre bottle, bury it neck-down beside the tulsi or tomato plant, fill it. The plant drinks slowly for four or five days. Perfect before you leave for a wedding.",
    "image_url": null,
    "video_url": null,
    "category": "paani",
    "problem_tags": [
      "plants",
      "watering",
      "holiday",
      "garden"
    ],
    "upvotes": 209,
    "tried_count": 112,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-30T18:00:00Z"
  },
  {
    "id": "dd07c376-18e3-a329-5dcd-f9ce06e5771f",
    "title": "Bucket bath beats the shower",
    "description": "One bucket and a mug uses roughly 15–20 litres. A ten-minute shower uses closer to 100. Same bath, one-fifth the water, and the geyser runs half as long.",
    "image_url": null,
    "video_url": null,
    "category": "paani",
    "problem_tags": [
      "water saving",
      "bath",
      "bill",
      "geyser"
    ],
    "upvotes": 163,
    "tried_count": 205,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-27T17:00:00Z"
  },
  {
    "id": "a44a6874-9321-1eb0-ea45-a2fa0104e1ef",
    "title": "Chappal under the wobbly table leg",
    "description": "Fold a rubber slipper, cut it to thickness, wedge it under the short leg. It grips the floor better than folded paper and does not compress over time. The most-deployed jugaad in India.",
    "image_url": null,
    "video_url": null,
    "category": "ghar",
    "problem_tags": [
      "wobbly",
      "furniture",
      "table",
      "fix"
    ],
    "upvotes": 274,
    "tried_count": 231,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-24T16:00:00Z"
  },
  {
    "id": "e0572cff-e4f5-6209-1aa3-857d9aa94005",
    "title": "Candle wax on a sticky drawer",
    "description": "Rub a plain candle along the wooden runners of a jammed drawer or window. The wax fills the rough grain and the drawer glides. Better than oil, which just collects dust and turns into paste.",
    "image_url": null,
    "video_url": null,
    "category": "ghar",
    "problem_tags": [
      "drawer",
      "stuck",
      "wood",
      "sliding"
    ],
    "upvotes": 195,
    "tried_count": 88,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-21T15:00:00Z"
  },
  {
    "id": "7b74cadb-b47b-7390-ca0a-8259155471a9",
    "title": "Toothpaste over a nail hole",
    "description": "Moving out and the wall has picture nails all over it? White toothpaste, pressed in with a finger and wiped flat, fills small holes convincingly on white walls. Let it dry fully before the landlord walks in.",
    "image_url": null,
    "video_url": null,
    "category": "ghar",
    "problem_tags": [
      "deposit",
      "wall",
      "rented house",
      "moving"
    ],
    "upvotes": 342,
    "tried_count": 156,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-18T14:00:00Z"
  },
  {
    "id": "8ea31588-142d-f63b-09ae-36c2b6f07f43",
    "title": "Balcony rope pulley for deliveries",
    "description": "A rope and a cloth bag lowered from the third-floor balcony collects milk, vegetables and post without four flights of stairs. Standard equipment in Kolkata and Mumbai chawls for decades.",
    "image_url": null,
    "video_url": null,
    "category": "ghar",
    "problem_tags": [
      "delivery",
      "stairs",
      "balcony",
      "lift"
    ],
    "upvotes": 288,
    "tried_count": 74,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-15T13:00:00Z"
  },
  {
    "id": "af7efd89-4329-5811-891f-deca884c29e1",
    "title": "Tilt the scooter when petrol runs out",
    "description": "Fuel light on and the pump is 2km away? Lean the scooter hard to the left for a few seconds, then start. It pushes the last bit of petrol in the tank towards the outlet. Enough for a kilometre or two.",
    "image_url": null,
    "video_url": null,
    "category": "gaadi",
    "problem_tags": [
      "petrol",
      "scooter",
      "fuel",
      "stranded"
    ],
    "upvotes": 457,
    "tried_count": 216,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-12T12:00:00Z"
  },
  {
    "id": "ad9936eb-d00b-2abf-4157-1102239eca11",
    "title": "Sunglasses as a phone stand",
    "description": "Open the arms, lay them flat, rest the phone in the fold. Instant hands-free stand for maps or a video call. Every long-distance driver has done this at a dhaba.",
    "image_url": null,
    "video_url": null,
    "category": "rozmarra",
    "problem_tags": [
      "phone stand",
      "travel",
      "video",
      "hands free"
    ],
    "upvotes": 176,
    "tried_count": 143,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-09T11:00:00Z"
  },
  {
    "id": "598d40f2-5542-e1e9-24e2-d6fd453e7fa4",
    "title": "Neem leaf smoke for mosquitoes",
    "description": "Dry neem leaves smouldered in a steel plate for five minutes clear a room of mosquitoes without a coil. Do it with the windows open and step out while it burns — smoke in a shut room is not the goal.",
    "image_url": null,
    "video_url": null,
    "category": "safety",
    "problem_tags": [
      "mosquito",
      "dengue",
      "coil",
      "natural"
    ],
    "upvotes": 214,
    "tried_count": 97,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-06T10:00:00Z"
  },
  {
    "id": "a72fe063-1fc2-831c-34bc-8d1b8d5bfee1",
    "title": "Newspaper inside wet shoes",
    "description": "Stuff crumpled newspaper into soaked shoes and change it after two hours. Dries them by morning and kills the smell, and unlike a heater it will not warp the sole.",
    "image_url": null,
    "video_url": null,
    "category": "mausam",
    "problem_tags": [
      "monsoon",
      "wet shoes",
      "rain",
      "smell"
    ],
    "upvotes": 251,
    "tried_count": 168,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-06-03T09:00:00Z"
  },
  {
    "id": "bc31bfd0-3d02-66dd-bab3-09ec6c7bcc7d",
    "title": "Safety pin for a broken chappal",
    "description": "Strap popped out of the sole mid-market? Push a safety pin through the strap and the base and clip it underneath. Gets you home, and honestly some people never fix it properly after that.",
    "image_url": null,
    "video_url": null,
    "category": "paisa",
    "problem_tags": [
      "chappal",
      "broken",
      "shoes",
      "quick fix"
    ],
    "upvotes": 302,
    "tried_count": 254,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-05-31T08:00:00Z"
  },
  {
    "id": "fb89e529-7acd-b347-72dd-ed3bc18290ba",
    "title": "Thread wrap on broken spectacle arms",
    "description": "When the hinge screw disappears, line up the holes and wrap thick thread tightly through and around them, then dab a drop of glue. Holds for weeks and looks deliberate if you use black thread.",
    "image_url": null,
    "video_url": null,
    "category": "paisa",
    "problem_tags": [
      "spectacles",
      "glasses",
      "broken",
      "repair"
    ],
    "upvotes": 158,
    "tried_count": 79,
    "status": "approved",
    "user_id": null,
    "submitter_name": "Jugaad.fyi",
    "created_at": "2026-05-28T07:00:00Z"
  }
];
