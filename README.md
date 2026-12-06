# Emma Slime

A satisfying slime ASMR simulator in one HTML file. Open `index.html` in a browser.

- **7 ASMR slime types**, each with its own look, physics and sound: Glossy (clicky), Clear (bubbly), Crunchy, Butter, Fluffy, Icee (turns cloudy as you play), Jelly
- **Pressure-sensitive**: light taps barely dent it; pressing hard sinks deep, pops trapped air bubbles, cracks wax and crunches beads. Lifting off after a hard press pulls a sticky peak up with a suction pop. Uses real pressure on force/pen screens, finger contact size on phones, hold time everywhere, Shift on a keyboard
- **Multi-touch**: squish with several fingers at once
- **Face slime**: take a selfie or choose a photo and it becomes the slime surface; poke it and drag to smear your face (the photo never leaves the device)
- **Trapped air**: visible bubbles you can pop; dragging folds new air in
- **Thick slime** that holds dents instead of rippling like liquid; new slimes start clean with no bubbles
- **Add-ons**: pour wax (sets into one sheet, then cracks unevenly outward from where you press), foam beads, glitter, sprinkles, fishbowl beads, charms
- **Auto ASMR**: a hands-free ghost finger plays with the slime
- All sounds are synthesised live with Web Audio (continuous stretch noise + clicks, pops, crunches, fizz, squelches, suction)

## Other tabs

- **Butter squishy**: a stick-of-butter squishy toy. Slow rise, soft squeeze or crunchy (beads). Squeeze it through its crinkly plastic wrapper, unwrap it, dip it in wax (5 colours), press hard to crack the shell unevenly and press again to peel pieces off
- **Toast**: slice a butter block and spread it on toast (cold, soft, whipped)
- **Kinetic sand**: slice a layered sand block; slices tip over to show the layers; press a slice to crush it into sand
- **Bubble wrap**: press and hold bubbles to pop them, with a popped counter

## For little kids (Slime tab)

- **Make a slime**: a picture-led recipe: pour glue, pick colours, shake in glitter, stir it with your finger, ta-da with confetti
- **Surprise!**: random colour, texture and toppings
- **Silly face**: swirl, tall, squash, bulge and wobbly funhouse effects on a face slime; **Sparkle hair**; **Photo stickers** (a teddy or pet photo becomes a charm)
- **Slime friend**: a cute face that looks at your finger and reacts with giggles, boings, oofs and wheees (sound effects only, no words)
- **Glow party**: glowing slime in the dark with floating lights and a soft music-box tune
- **Stickers**: 15 stickers to earn across all tabs, kept in a sticker book
- **My slimes**: save pictures of creations (press and hold to save to photos)
- Picture icons on the buttons so kids who can't read yet can play

## Admin panel (online)

A small lock at the very bottom of the page opens a keypad. The code is not in the page: it is the
`ADMIN_CODE` environment variable on Vercel, checked by `api/admin.js` (8 wrong tries locks it for 15 minutes).

The admin sees who is online (at the top) and who played in the last 30 days (offline, with "last seen"), with made-up names like "Mint Jelly 42". Nobody's photo, location or
real name is ever sent. The admin can send harmless surprises to one player or everyone: slime colour and type,
add-ons, a photo for their face slime and butter squishy, silly face effects or taking the face photo off, a photo that pops up on their screen for 1 second, confetti, glow party, slime friend, sounds and stickers.

Setup on Vercel: Storage → Upstash Redis (free) → connect it to this project, then
Settings → Environment Variables → add `ADMIN_CODE`, then redeploy.
