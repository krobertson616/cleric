# The Mercy Bell • first campaign

**Active goal** • Build a sprawling open-world Gothic RPG out of the existing Three.js game. A bell sounds over Lowmere. The sick leave their beds and walk toward the tombs. Let players follow a victim, question the living or investigate the crypt on their own. Healing someone should change what happens next.

## Starting point

Source review at [v0.26.0](https://github.com/krobertson616/cleric/commit/5068b67514d661c2662ae953f4736e3ec11e3206). These are campaign totals. Existing content counts once it works from the player's perspective.

| Feature | Baseline | Target |
| --- | --- | --- |
| Regions | Lowmere and its Marches form the first region | 2 |
| Major town and smaller villages | Lowmere, no separate villages | 1 town and 5 villages |
| Combat dungeons | Drowned Foundry and Catacombs | 15 |
| Ordinary enemy types | Husk, hound, skeleton, wraith | 13 |
| Bosses | Vault Warden and Hollow Prelate | 6 |
| NPC contracts | Five for the Fever, Earth to Earth, The Last Crossing, The Abbey Peal, A Light for Each Name | 38 quests including story quests |
| Joinable factions | None | 2 |
| Classes | Cleric with shield, bell, smite and fire options | 1 with several viable builds |
| Equipment | 17 gear definitions, excluding potions and keys | 63 obtainable, equippable items |

The priests' crypt connects to the Catacombs. Count it as an approach. The Drowner ritual is a story encounter. The old restoration storyline is separate from the five journal contracts above. Audit reachability and unique mechanics as each area gets tested.

Budget 5–7.5 hours for the main story and at least 20 hours including side content. No duration has been measured yet. Time representative routes and record play style, optional stops and retries. Keep measured times separate from forecasts. Exclude idle time, artificial waits and repeated grinding.

## Milestones in order

1. **When the Bell Calls** • Connect the existing sickness, cathedral and Catacombs in a playable Lowmere chapter. Use the acceptance checks below.
2. **The Marches** • Expand the first region with two inhabited villages, distinct routes by foot and horse, faction introductions and independent dungeon stories. Give each settlement a useful service, a recognizable landmark and a local conflict. Check travel time, frame pacing and save size before expanding further.
3. **Beyond the Marches** • Open a second region with three villages and a different landscape, encounter patterns and economy. Let loyalties change who offers help. Build toward the campaign totals with distinct encounters, loot and quests.
4. **The last toll** • Resolve the bell mystery. Show the consequences in both regions and allow continued exploration. Verify counts, progression, performance and playtime. Rebalance weak builds and repetitive stretches before release.

## Chapter one • v0.27.0

- [x] Give an existing NPC a conversation about the night procession. Start the quest only after acceptance. Offer a useful journal clue and keep the secret passage unmarked.
- [x] Show the event in town. Allow intervention and a second way to get the clue if the player misses the procession, rests or arrives late. Keep NPC routines working after the event.
- [x] Follow the trail through the cloister, Brother Alden, the hidden stone, the Bone Choir and the Black Nave. Preserve early exploration, A Light for Each Name and direct mill access.
- [x] Account for a player who already opened the passage, defeated the Prelate or looted the Hollow Chime. Never require a second copy, a boss respawn or a new save.
- [x] Return to the giver, grant the reward once, and let the rescued villager return home with changed dialogue. Confirm the change survives another night, leaving town and reloading.
- [x] Complete a fresh run, migrate a pre-chapter checkpoint, check both visual modes, capture screenshots and document the playable build and remaining issues.

## Progress

**v0.27.0 • When the Bell Calls** brings the total to six journal quests. The town, crypt and bell test routes passed. The campaign route now accepts Agnes’s request before visiting the crypt, tests the Prelate’s attacks, sounds the answering bell, returns for payment and reloads. Separate scenarios cover mid-procession saves, restored routines, waking a walker, old wagon endings and previous boss kills. Browser checks in an isolated save showed the procession in Cinematic and the altar in Classic. The night HUD and the altar prompt both needed fixes, now covered by regression checks. Full combat difficulty and playtime remain unmeasured.

**v0.28.0 • Candle Farm** adds the first village, four residents, five enterable buildings, an apiary, a working windmill and the Amber Wick. Against the Wind opens a lantern route. A Borrowed Seal ties a shipment of candles to the foundry. Current totals are 1 of 5 villages, 8 of 38 quests, 19 of 63 equipment definitions and 2 of 15 combat dungeons.

The automated route rides south from the gate, walks through five entrances, carries the flame between all three lamps, checks expiry, chooses a wrong shipment and retries, equips both rewards and checks overnight routines and reloads. All 31 residents passed routine checks. Browser review used an isolated save and test camera positions in both graphics modes. Fixed a clipped shipment, a candle overlapping the book and a tree hiding the sails. The browser retry used preset evidence. Travel and combat times still need measurement.

**v0.29.0 • The Tithe Press** brings the total to three combat dungeons, five ordinary enemy types, nine journal quests and 22 equipment definitions. Six rooms beneath Barley Mill include a working brake, two approaches to the wheel, four chests, eleven enemies and Hester's two endings. Reuse of the crypt's wall builder keeps doorways, collision and floor plans aligned. The Waxbound alternates a ring with a safe center and a close strike.

The route suite checks both choices, early discovery, old save defaults, both approaches, the closed and open gate, death, return, the safe center, new gear, the Wax House memento and one-time payout. Browser checks covered the hatch, brake, map, ring warning, vault and keeping evidence in Cinematic, then reloading the choice and viewing Wick Chapel in Classic. QA used isolated saves and staged encounters. Balance and total playtime remain unmeasured.

**v0.30.0 • The Outer Roads** expands the playable bounds from 308 × 234 to 1,488 × 1,104 metres. Distances between settlements now matter. Keep future villages at least a long ride apart, with useful stops and distinct routes. The central Marches, Candle Farm and old dungeon entrances keep their locations. Reedcross adds four buildings, three residents and a quest for two road beacons. Current totals are one major town, two villages, three combat dungeons, five ordinary enemy types, two bosses, ten journal quests, no joinable factions and 22 equipment definitions.

The southern ride from Candle Farm to Reedcross measured 688.6 m and 40.7 simulated seconds at full gallop, using actual horse movement at 60 simulation steps per second with perfect steering and no fights. The ten outer routes all passed collision checks. Also checked 34 resident routines, entrances, saving while riding, tower and orchard supplies, six guards, both beacons and quest payout. Ground rendering uses 96 m tiles. The test capped visible tree sprite allocation below 1,600 on sampled routes. Browser checks in an isolated preview used staged viewpoints and included the regional map, riding, talking to Brynn, quest acceptance, the journal and reloading at Reedcross. The first Cinematic frame was slow on the test browser. Hardware frame rate, campaign duration and overall balance remain unmeasured. Most land off the main routes is wilderness.

**v0.31.0 • Road Wardens** adds an optional oath, a first rank and a promotion. The Empty Saddle has a roadside ambush, a wounded passenger whose strain changes with riding speed, and a permanent survivor at the Heron Inn. The Watch Pin rewards parries. The Outrider’s Mantle supports a faster melee build. The two road beacons share one supply allowance per dawn. The first region now has one major town, two villages, three combat dungeons, five ordinary enemy types, two bosses, eleven journal quests, one joinable faction and 24 equipment definitions.

The route suite covered a pre-faction save, refusal and return, journal changes, daily supplies, combat bonuses, passenger pickup, sustained gallop with forced recovery, a mid-ride save and reload, delivery and one-time payment. The browser test staged the quest locations and cleared ambushers in isolation. It exercised the oath, quest, pickup, delivery and reward in Cinematic, then resumed in Classic to verify the rank and journal. Removed a stale invitation after joining and visually checked the wagon in both modes. The full ride used simulated inputs. Combat difficulty and end-to-end human timing remain open.

**v0.32.0 • The Salt Lock** adds seven rooms under Eastwatch. Players can change the water level in each wing, take either path to the Tollkeeper and open a permanent central shortcut. Linn’s investigation brings the story to Northglass, regardless of membership in the Wardens. Previous decisions about Hester’s wax and Merren’s rescue change the clues. Current totals are one major town, two villages, four combat dungeons, six ordinary enemy types, three bosses, twelve journal quests, one joinable faction and 28 equipment definitions.

The scripted route covers both wings, old save migration, the wheel, movement and collisions, four chests, pike thrusts, both phases of the boss, death and respawn, the shortcut, the post-dungeon invitation, one-time payment and equipment bonuses. Simulated damage skips much of the fighting. A post-reward save was about 8,500 characters in this run. The isolated browser check used staged locations and simulated guard kills. It covered quest acceptance, entering the tower, map, flooding, changing the wheel, combat warnings, cutting the rope and payment. Performance and full campaign duration need further testing.

Reviewed both enemies in Classic and Cinematic. Scenery in the outdoor base now keeps its fixed transforms. Run `node tools/test.mjs --profile` for the CPU-only test. Over 120 steps, the isolated V8 runner measured 22 ms median for Lowmere and Copper Gate before caching, then 12–15 ms in town and 13–17 ms at the gate. The restored Node workspace measured 6 and 4 ms respectively. The cloud browser was much slower with graphics enabled. Two short Classic samples of 30 frame intervals had medians of 300 ms in Headworks and 133 ms in the Toll House, both with 600 ms at the 95th percentile. Performance on a gaming PC remains unknown. Check rendering cost before adding dense settlements.

**Next** • Track down the orders in Northglass. Give the northern region its own landscape, economy, villages and threats. Keep both routes through the far northwest viable by horse. Improve frame pacing and measure the difference.

## Test and release process

Run `node tools/test.mjs` from the repository with Node 24. It uses in-memory browser stubs and exercises the real game logic. The town route checks entrances, daily routines, cemetery objectives, cathedral access and migration. The crypt route checks tombs, the secret passage, boss attacks, treasure, equipment, saving and the return trip. Both passed against the starting build. They simulate damage and skip some travel. They do not establish combat balance, graphics quality or campaign duration.

For every increment, add a regression case for the changed behavior. Run the game in a browser with an isolated save. Check walking, input after menus, combat and visual quality from player height. Inspect screenshots in Classic and Cinematic, including night scenes. Fix failures and repeat. Preserve existing save IDs, original Gothic art direction, discoverable secrets and the working private build. Leave public release and paid services to the owner.

Record each verified milestone here with its revision, tests, unresolved issues and next task. Avoid counting color variants, empty rooms, repeated quest steps or decorative gear as additional content.
