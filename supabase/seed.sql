-- =====================================================================
--  Jugaad.fyi — seed content. Run AFTER schema.sql.
--  28 classics every Indian household already knows. Re-running is safe.
-- =====================================================================

delete from public.jugaads where user_id is null and submitter_name = 'Jugaad.fyi';

insert into public.jugaads (title, description, category, problem_tags, upvotes, tried_count, status, submitter_name)
values

-- ---------------------------------------------------------------- garmi
('Table fan + gili chaddar = poor man''s AC',
 'Hang a wet bedsheet or khus mat right in front of the table fan and point it at the bed. Air comes through the wet cloth and drops the room temperature by a few degrees. Re-wet it once at 2am. Works best in dry heat — in humid coastal cities it just makes the room sticky.',
 'mausam', array['garmi','no ac','summer','power bill'], 412, 188, 'approved', 'Jugaad.fyi'),

('Newspaper on the west-facing window',
 'Tape a double layer of newspaper on the outside of whichever window catches the 3pm sun. The room stays noticeably cooler till evening and it costs nothing. Comes off in two seconds when the season changes.',
 'mausam', array['garmi','heat','summer','curtain'], 233, 96, 'approved', 'Jugaad.fyi'),

('Matka water beats the fridge',
 'A clay matka keeps water at exactly the temperature your throat actually wants. Rinse it every third day, keep it on a wet cloth, and change the water daily. Zero electricity, and nobody gets a sore throat in May.',
 'rasoi', array['cold water','summer','no fridge','electricity'], 356, 140, 'approved', 'Jugaad.fyi'),

('Cooler pump dead? Bucket and a mug',
 'When the submersible pump in the desert cooler burns out, pour half a bucket of water directly over the khus pads every hour. Not elegant, but it gets you through the night until the electrician comes on Monday.',
 'mausam', array['cooler','pump','garmi','repair'], 141, 73, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- bijli
('Phone torch + water bottle = room lantern',
 'Stand your phone torch-up under a transparent bottle full of water. The water scatters the beam into soft light that fills the whole room instead of one harsh spot. The classic power-cut move, and it still works better than most emergency lights.',
 'bijli', array['power cut','light','load shedding','emergency'], 528, 261, 'approved', 'Jugaad.fyi'),

('Rubber band on a stripped screw',
 'Screw head gone round and the screwdriver just spins? Lay a wide rubber band flat over the head, press the screwdriver into it hard, and turn slowly. The rubber fills the chewed grooves and gives the bit something to bite.',
 'ghar', array['screw','repair','tools','stripped'], 389, 174, 'approved', 'Jugaad.fyi'),

('Steel plate as a TV antenna booster',
 'For an old set-top or FM antenna, clip a steel plate or a piece of foil behind the wire as a reflector and angle it towards the tower. Signal jumps a bar or two. Half of small-town India watched cricket like this.',
 'bijli', array['tv','signal','antenna','cable'], 174, 61, 'approved', 'Jugaad.fyi'),

('Router on top of the almirah',
 'Wi-Fi weak in the back room? Move the router high and central instead of behind the TV. Height beats everything — no new hardware, no plan upgrade. Keep it away from the microwave and the fish tank.',
 'bijli', array['wifi','internet','slow','router'], 267, 129, 'approved', 'Jugaad.fyi'),

('Roll the remote batteries before replacing them',
 'Before you run to the shop, pop the batteries out, roll each one between your fingers, and put them back. Redistributing the paste inside buys you another week or two. Works about half the time, which is a great return on ten seconds.',
 'bijli', array['remote','battery','tv','not working'], 298, 203, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- rasoi
('Steel plate on the pressure cooker',
 'Put a heavy steel plate on top of the cooker lid while the dal cooks. Pressure holds steadier, the whistle stops spitting starch over the whole platform, and the dal is done faster.',
 'rasoi', array['cooker','dal','kitchen','cleaning'], 187, 82, 'approved', 'Jugaad.fyi'),

('Milk packet as an icing bag',
 'Wash an empty milk pouch, fill it with cream or batter, snip one corner. Instant piping bag for birthday cake letters. Snip small — you can always cut bigger, you cannot cut smaller.',
 'rasoi', array['cake','baking','icing','birthday'], 221, 118, 'approved', 'Jugaad.fyi'),

('Wet cloth trick to read a gas cylinder',
 'Wipe a wet cloth down the side of the cylinder. The part still holding gas stays wet longer and dries darker — that line is your fuel gauge. Now you know whether to book the refill today or next week.',
 'rasoi', array['gas','cylinder','lpg','refill'], 604, 312, 'approved', 'Jugaad.fyi'),

('Cotton cloth as a tea strainer',
 'Strainer missing or clogged? A clean thin cotton cloth stretched over the cup and held with one hand does the job, and it catches the fine adrak bits that a steel strainer lets through.',
 'rasoi', array['chai','tea','strainer','kitchen'], 132, 64, 'approved', 'Jugaad.fyi'),

('Coconut shell scrubber',
 'Half a dried coconut shell, sanded flat on the rim, scrubs burnt kadhai bottoms better than steel wool and never rusts in the sink. Free with every coconut.',
 'rasoi', array['cleaning','burnt','utensils','scrub'], 118, 41, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- paani
('Cycle tube rubber as a tap washer',
 'A dripping tap is almost always a dead washer. Cut a small circle out of an old cycle tube, put it where the rubber washer was, tighten. Stops the drip for months and costs zero.',
 'paani', array['leaking tap','drip','plumbing','repair'], 246, 91, 'approved', 'Jugaad.fyi'),

('Whistle in the overhead tank pipe',
 'Fit a cheap plastic whistle into the tank''s overflow pipe. The moment the tank fills, the escaping water blows the whistle and you hear it from inside the house. Saves hundreds of litres a month and no motor gets burnt.',
 'paani', array['water tank','overflow','motor','wastage'], 331, 87, 'approved', 'Jugaad.fyi'),

('Cold drink bottle drip irrigation',
 'Pierce four pinholes in a 2-litre bottle, bury it neck-down beside the tulsi or tomato plant, fill it. The plant drinks slowly for four or five days. Perfect before you leave for a wedding.',
 'paani', array['plants','watering','holiday','garden'], 209, 112, 'approved', 'Jugaad.fyi'),

('Bucket bath beats the shower',
 'One bucket and a mug uses roughly 15–20 litres. A ten-minute shower uses closer to 100. Same bath, one-fifth the water, and the geyser runs half as long.',
 'paani', array['water saving','bath','bill','geyser'], 163, 205, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- ghar
('Chappal under the wobbly table leg',
 'Fold a rubber slipper, cut it to thickness, wedge it under the short leg. It grips the floor better than folded paper and does not compress over time. The most-deployed jugaad in India.',
 'ghar', array['wobbly','furniture','table','fix'], 274, 231, 'approved', 'Jugaad.fyi'),

('Candle wax on a sticky drawer',
 'Rub a plain candle along the wooden runners of a jammed drawer or window. The wax fills the rough grain and the drawer glides. Better than oil, which just collects dust and turns into paste.',
 'ghar', array['drawer','stuck','wood','sliding'], 195, 88, 'approved', 'Jugaad.fyi'),

('Toothpaste over a nail hole',
 'Moving out and the wall has picture nails all over it? White toothpaste, pressed in with a finger and wiped flat, fills small holes convincingly on white walls. Let it dry fully before the landlord walks in.',
 'ghar', array['deposit','wall','rented house','moving'], 342, 156, 'approved', 'Jugaad.fyi'),

('Balcony rope pulley for deliveries',
 'A rope and a cloth bag lowered from the third-floor balcony collects milk, vegetables and post without four flights of stairs. Standard equipment in Kolkata and Mumbai chawls for decades.',
 'ghar', array['delivery','stairs','balcony','lift'], 288, 74, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- gaadi
('Tilt the scooter when petrol runs out',
 'Fuel light on and the pump is 2km away? Lean the scooter hard to the left for a few seconds, then start. It pushes the last bit of petrol in the tank towards the outlet. Enough for a kilometre or two.',
 'gaadi', array['petrol','scooter','fuel','stranded'], 457, 216, 'approved', 'Jugaad.fyi'),

('Sunglasses as a phone stand',
 'Open the arms, lay them flat, rest the phone in the fold. Instant hands-free stand for maps or a video call. Every long-distance driver has done this at a dhaba.',
 'rozmarra', array['phone stand','travel','video','hands free'], 176, 143, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- safety
('Neem leaf smoke for mosquitoes',
 'Dry neem leaves smouldered in a steel plate for five minutes clear a room of mosquitoes without a coil. Do it with the windows open and step out while it burns — smoke in a shut room is not the goal.',
 'safety', array['mosquito','dengue','coil','natural'], 214, 97, 'approved', 'Jugaad.fyi'),

('Newspaper inside wet shoes',
 'Stuff crumpled newspaper into soaked shoes and change it after two hours. Dries them by morning and kills the smell, and unlike a heater it will not warp the sole.',
 'mausam', array['monsoon','wet shoes','rain','smell'], 251, 168, 'approved', 'Jugaad.fyi'),

-- ---------------------------------------------------------------- paisa
('Safety pin for a broken chappal',
 'Strap popped out of the sole mid-market? Push a safety pin through the strap and the base and clip it underneath. Gets you home, and honestly some people never fix it properly after that.',
 'paisa', array['chappal','broken','shoes','quick fix'], 302, 254, 'approved', 'Jugaad.fyi'),

('Thread wrap on broken spectacle arms',
 'When the hinge screw disappears, line up the holes and wrap thick thread tightly through and around them, then dab a drop of glue. Holds for weeks and looks deliberate if you use black thread.',
 'paisa', array['spectacles','glasses','broken','repair'], 158, 79, 'approved', 'Jugaad.fyi');
