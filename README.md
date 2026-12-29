# The Mercy Bell
A short first-person fantasy RPG prototype made with Three.js. Travel to Lowmere, treat Nell and Tomas, explore a drowned foundry and sever the Drowner's hold on the village.

## Run
Serve the repository root as a static website. For example, run `python3 -m http.server 8000` here and open http://localhost:8000 in a WebGL 2 browser. No build, external assets, account or API keys are needed. Browser storage holds a single local checkpoint.

## Graphics
Choose Classic or Cinematic at the lower right of the title screen. Open `?look=cinematic` directly for the rainy version. Both modes use the same local checkpoint. Escape → Title Screen lets you switch during a journey. Press V in Cinematic to hide or restore the HUD. Opening a panel also restores it.

Cinematic adds a panoramic Gothic skyline, higher resolution artwork, bump-mapped masonry, atmospheric lighting, directional shadows, bloom, rain and ripples. A lower-resolution mirror camera renders the flat streets of Lowmere. The city on the distant horizon is background scenery. Actors and first-person weapons still use illustrated frames. Reduced motion suppresses the falling rain and ripple animation. If frame rate is low, Classic is lighter on the GPU.

## Cathedral of Mercy
Climb the eight stone steps north of the well and press E on the landing to open the double doors. The new nave is about 17 metres across inside. Walk either side aisle past the pews to reach the candlelit chapels. Twin towers frame the entrance, and the tallest spire rises about 45 metres. Inside the vaulted nave you’ll find Tomas, the altar, the seal and the original foundry shortcut.

Take the arch left of the high altar into the north cloister. On the right, Brother Bede tends the Book of Names in the library. The next room is Brother Lucan’s infirmary. Speak to him to restore health or use either bed to sleep until morning. The monks remain on duty overnight.

Press E at the far end of the cloister to enter the priests’ crypt. Walk down past Brother Alden to see the four tombs and the Chapel of Rest. Press M for a map. Climb the south stair and press E to return. You can explore the crypt as soon as you arrive in town.

## The Catacombs
Speak to Brother Alden at the foot of the crypt stair for a clue. His passage is independent of the memorial vigil. Press E at the hidden switch, follow the corridor and use the door. The passage stays open. The south entrance returns you to the crypt.

There are ten chambers and six treasure chests. Press M for the map. The west and east paths loop back to the Bone Choir. Explore the vestry and armory for a Rimeblade and Sentinel Plate. Already own a piece of equipment? Its chest pays an extra 20 gold. New gear goes into your inventory. Press I to equip it.

Defeat the three choir guardians, then press E at the hanging bell to refill your health and Grace and open the north gate. The Hollow Prelate targets the floor. At half health his toll echoes at your new position, so keep moving until the second blast lands. Defeating him earns 150 XP and 75 gold. The north chest holds the Hollow Chime, a unique relic that grants one extra melee damage and one extra maximum Grace.

Falling in the catacombs returns you to their entrance. Kills, loot, the gate and the secret passage are saved separately from the foundry.

## Controls
Use WASD to move and the mouse to look. If the cursor stays visible after closing a menu, click the game once or press L to restore mouse look. If capture is unavailable, move over the game to look around and hold the pointer at the left or right edge to keep turning. Drag and arrow keys also work. E interacts, Q or right-click uses the equipped off hand, Space jumps, R spends Grace to heal and C sprints. Jump over fences and pews.

Tap left mouse or F to strike. With the starting mace, hold for 0.7 seconds until the meter turns gold, then release for triple damage. Shift dodges in your movement direction or backsteps from idle. The dodge briefly avoids damage, cancels a charge and takes one second to recharge. On touch screens hold the sword for a heavy blow and use the double arrow to dodge. Escape pauses the game. Touch controls are available too.

## Quest journal
Look for a gold **!** above a nearby villager. Press E to talk, then select **Accept quest** or press E again. Escape leaves the offer open for later. A gold **?** means you can return to that villager and select **Claim reward**. Combat XP and enemy drops are immediate. Quest rewards are paid once, at turn-in.

Press J or tap Quests for directions and progress. You can show one objective as text on the HUD. Use M to check landmarks and roads. Celebrate the restoration at the wagon and keep playing. Earlier checkpoints that finished the wagon ending can now resume.

- **When the Bell Calls** — Talk to Agnes in Cathedral Square during the day. Keep watch at the two blue lamps on the right side of the cathedral steps to skip to 10 PM. Face the square and approach a sleepwalker to call their name with E. You can also follow the trail by asking Brother Alden in the priests’ crypt. After the Black Nave, sound the answering bell to the left of the altar cross. The lamps turn gold. Wait there until morning if needed and return to Agnes for 85 XP and 65 gold. A previous victory in the Catacombs counts.

- **Five for the Fever** — Nell on High Street needs five blue feverwort blooms. Once you accept her quest, search the grass anywhere in Lowmere and the Marches. There are 320 wild plants. The original 96 draw random locations in the central Marches. Another 224 draw from the full map. Each picked plant grows back at least 30 metres away after 60 seconds of play. Reloading preserves locations, timers and your gathered herbs. Take five to Bluebell Remedies under the blue awning on the south side of Lantern Market. Use the bubbling cauldron on the left as you enter, then confirm to brew two healing potions. Bring Nell the first dose for 50 XP, then take the second dose to Tomas.
- **Earth to Earth** — Silas in Lion Square needs help in Parish Yard. Bury three sets of bones and return for 45 XP and 30 gold. Each skeleton earns 20 XP and 7 gold separately.
- **The Last Crossing** — Ada by the south belfry asks about Mirror Tarn. Bring her the letter, ring the south bell and talk to her again for 35 XP and 25 gold.
- **The Abbey Peal** — Ivo at the cathedral steps knows the riddle of Briar Abbey. Clear the guardians and sound the old peal. Return for 60 XP and 40 gold.
- **A Light for Each Name** — Speak to Brother Ciaran in the north cloister. Press E at each priest’s tomb to light a candle and read his story. Visit the tombs in any order. Each flame is saved. Return to Ciaran for 45 XP and 35 gold.

## The Lowmere Marches
Press H outdoors to call and ride Rowan, or press E near the horse on the starting road. Move with WASD, look with the mouse and hold Shift to gallop. Press H again to dismount. On touch screens tap Ride and hold the double arrow to gallop. You can fight from horseback. Dismount before entering the cathedral or walking into a building. Outside town, the roads climb to terraces at Candle Farm, Ashen Graves, Eastwatch and Briar Abbey. The Foundry entrances automatically dismount you.

Press M to switch between the town plan and countryside map. The four gates lead north to Briar Abbey, east to Eastwatch, south to Candle Farm and west to Ashen Graves. Follow the lanterns to ride the circuit. Clear each shrine’s defenders, then press E near the flame to restore health and Grace and claim 35 gold. You can return to a lit shrine to rest.

## The Outer Roads

Press **M** and select **Outer roads**. The map opens at that scale by default in the backcountry. Ride Rowan with **H** and hold **Shift** to gallop. The playable bounds span 1,488 metres east to west and 1,104 metres north to south. Landmarks and the time of day help with navigation. Four outer waystones restore health and Grace and offer supplies on first discovery.

Follow the southeast turn east of Candle Farm through Pilgrim Ford, or branch off the eastern circuit south of Eastwatch and pass through Copper Gate. Both roads lead to **Reedcross**. Sleep upstairs in the Heron Inn and meet Brynn near Warden’s Rest during the day. For **A Light Across the Fen**, defeat the guards by both arches and light the beacons on the south side. Return for 85 XP and 55 gold. Lighting the fires before talking to Brynn also counts.

## The Salt Lock

Find Linn on the village green at Reedcross to start **The Sunken Roll**. You can also explore on your own. From Lowmere, ride east to Eastwatch and dismount. Walk around the shrine to the blue lamp on the tower’s west face and press E.

The brass wheel in Headworks diverts water from one channel into the other. Both lead to the Toll House. The flooded route slows movement unless you wear the Ferryman’s Coat. M shows the current water levels and the central grate. Step sideways to avoid a pikeman’s thrust. Move diagonally out of the Tollkeeper’s cross and watch for a second, rotated strike when he is wounded. Cut the rope under the north bell to open the shortcut back to Landfall. Bring the seal to Linn even if you discovered it before meeting her.

## Road Wardens

After turning in **A Light Across the Fen**, speak to Brynn again. You can decline and come back later. Taking the oath earns the Watch Pin and access to one supply draw per dawn, shared between both beacons. Check the journal with J for your rank.

Talk to Tobin at Netmaker’s Hall in eastern Reedcross for **The Empty Saddle**. Find the red wagon west of Copper Gate, clear the ambush and ride close to Merren. Press E to help her onto Rowan. Gallop in short bursts and ease off when her strain rises. She stays with Rowan through dismounts and saves. Ride to the front of the Heron Inn, press E and report to Tobin for the Outrider’s Mantle and a promotion. Visit Merren inside for a clue about Eastwatch.

## Candle Farm

Ride south from Lowmere to the windmill. Look for Runa west of the village shrine and Odo by the east path in daylight. The Amber Wick has a guest bed upstairs.

- **Against the Wind** • Clear the shrine guards, dismount and use E to carry a flame to the three iron lanterns. Each burns permanently once lit. If you lose the flame, try again from the shrine or any burning lantern. Runa awards Sunwick, 60 XP and 32 gold.
- **A Borrowed Seal** • Examine the open hive and the mill cart in either order. Take both clues to the shipping book downstairs at the Amber Wick. The shipment varies between games. Odo awards Honeycomb Heart, 65 XP and 28 gold.

## The Tithe Press

Speak to Hester on the east side of Candle Farm for **For Every Living Soul**. Any time you find the marked hatch beside the Barley Mill hearth, press E to descend. The east wing holds the brake that opens the Name Vault. The mill in Lowmere still leads to the Drowned Foundry.

The Waxbound scorches a ring around itself. When the floor turns red, get inside the gold circle, retreat beyond the outer edge or interrupt the cast. At close range watch for a short lunge. Defeat both vault guards and inspect the tablets. You can defer the choice. Once made, it persists. Hester gives the Crown of Tapers, 90 XP and 45 gold even if you explored before you met her. Visit the Wax House to see what she kept.

## Vigil Shield
Press I and select the Vigil Shield in the off-hand row. Face the attacker and hold right-click, Q or the touch shield to block. Release to swing and recover stamina. A regular block costs 23 stamina, a wraith bolt costs 15 and the Warden costs 42. If the cost exceeds your stamina, your guard breaks and you take the hit.

Raise the shield within 0.22 seconds before impact to parry. This staggers the attacker, restores 12 stamina and grants +2 damage on your next counter within 1.85 seconds. Leave half a second between raises to rearm the parry. Use E for the bell ritual while carrying a shield.

## Foundry combat
Time attacks around the enemy’s windup. The yellow bar beneath its health fills before a strike. When the crosshair glows red, dodge a melee attack or slam. Dodge a wraith shot as it reaches you. A dodge in the last 0.22 seconds refunds its stamina cost and gives your next melee or direct Smite hit +2 damage for 1.85 seconds.

- Light attacks hit one enemy. A charged swing sweeps up to three, knocks them back and interrupts ordinary enemies. Stay facing the target until the weapon connects.
- In Parish Yard, the dungeon and the countryside, the green bar shows stamina. Light attacks cost 14, heavy attacks 28, dodges 22 and Holy Smite 18. It regenerates after a short break. The bell and Mend work when exhausted.
- Husks step into their blows. Sidestep a hound’s pounce and strafe after a wraith takes aim. Ordinary enemies briefly resist repeated bell stuns. The Warden targets distant players with a ground strike and slams faster below half health. Leave the circle or interrupt with the bell.

## Holy Smite
Open Inventory with I and select Holy Smite in the Off hand row. Aim with the crosshair and press Q, right-click or tap the star on touch screens. The base bolt hits the first enemy in its path for 2 damage, stops at walls and travels up to 18 m. It costs no Grace. The light above your palm brightens when the cooldown ends. Kills award the usual gold and XP.

Select Mercy Bell in the same row to switch back. All three off-hand choices are available from the start. Bell fittings and Chimes skills remain attached to the bell. With Smite equipped, press E at the golden seal to ring the ritual bell for Tomas. Strike the hanging bell in the foundry with your melee weapon.

## Levels and skills
Press K or tap Skills. Select a skill to see its effect and requirements, then choose Learn to spend one point. Learn both middle skills in a branch to unlock its final skill. Mix branches or reset your choices for free. Your level, points and skills persist across deaths and reloads. Existing journeys receive credit for completed encounters.

- Mercy strengthens Mend and defense. Sanctuary lets Mend interrupt nearby enemies.
- Zeal improves melee reach, charge speed and dodging. Judgment raises heavy strikes to quadruple damage.
- Holy Smite improves ranged attacks. Learn Radiance first for 3 direct damage. Chain Bolt adds one jump for 2 damage, and Quick Cast shortens the cooldown from 1.1 to 0.9 seconds. Learn both to unlock Daybreak for 4 direct damage and up to three jumps, each dealing 2 damage. Each jump selects the nearest enemy within 5 m of the last target with a clear path. A cast can hit each enemy only once.
- Chimes increases the bell’s range, frequency and stun duration. Death Knell lets the bell damage every enemy it stuns.

Treating Nell, treating Tomas and freeing Tomas each grant 50 XP. Hounds grant 20, husks 25, wraiths 35, the Drowner’s shell 75 and the Vault Warden 100. Each reward counts once. Level 2 takes 50 XP. Level 10 is the cap at 800 XP and grants nine total skill points.

## Loose items and theft
Look down just ahead of your starting point in Cathedral Square for a coin purse. On foot, aim at a loose item and press E or tap the prompt. **Take** is free. **Steal** marks the item with its original household. If the prompt names a witness, taking it costs up to five gold. Sleeping villagers cannot catch you.

Open **I → Belongings** to use or drop a particular object. **G** drops the latest find on clear ground. Items stay where you leave them across saves and travel. Recovering one you dropped keeps its ownership and never triggers another fine. Equipment and quest items are separate.

Merchants list loose goods under **Sell**. Oswin at the Gilded Helm buys stolen goods at half value rounded up, except those from his own shop.

## Inventory
Open Inventory with I or the on-screen button. Time pauses while you compare and swap weapons, armor, headgear, relics and bell fittings. Select a dim item for its location. Collected gear and potion counts save with your journey. Chest gear equips automatically, and you can switch back at any time. The vault chest also unlocks Oathkeeper.

After brewing Nell’s batch, use three more feverwort at the same cauldron for each Health Potion you want to keep. Quest doses are reserved for Nell and Tomas. Check your inventory for herb and dose counts.

Use 1 for a health potion or 2 for a Grace potion. You can also select a potion and choose Drink potion. Find more in the foundry chests or restock at Bluebell Remedies in Lantern Market.

## Gold and merchants
Each journey begins with 25 gold. Enemy drops go straight into your purse. Hounds drop 6 gold, husks 8, wraiths 12, the Drowner shell 25 and the Warden 48. Older saves receive credit for prior kills once.

Walk west to Lantern Market. Open a striped storefront with E, step inside and press E at the counter. Garrick trades weapons at Redsteel Forge, Linnea trades potions and relics at Bluebell Remedies, and Oswin trades armor at The Gilded Helm. Pick Buy or Sell, select an item and confirm the displayed price. Each merchant buys their own category at half price. Unequip items before selling. Your Cathedral Mace, Cathedral Robes and vault seals stay with you. A chest containing equipment you already own awards its resale value and the usual potion.

## Lowmere
Press O in town to look out over the square in morning light. Press O or Escape to return. The well and merchants are west of the cathedral approach. East of the church, the stone gate leads into Parish Yard. Take the lane between the church and cemetery to visit the cloister garden. Lion Fountain and the inn stand farther east.

Press M or tap Map to see the village. Head west from the well to enter the open hatch below the mill wheel at any time. The other entrance is the river tunnel to the east. Chat with passing villagers, visit Lantern Market, ring the south bell, or rest at the fountain in Lion Square.

Lowmere has 33 enterable buildings including the cathedral. Cloister Lane winds around the north wing past Finch Cottage. Abbey Lodge now stands on South Green. Hearth Row is south of the belfry. Follow East Walk or West Walk to travel between them. Press M to see the streets and entrances. On the map, gold thresholds show which side to approach and copper roofs indicate an upper floor.

Dismount with H and face a door. Press E or tap the interaction prompt to swing it open. Step clear of the doorway and face it again to close it. In a two-storey house, turn right just inside and walk up the stairs. Turn left at the landing to enter the bedroom. Across High Street from Pilgrim House, read the parish records in The Scriptorium for clues.

## Day and night
The clock under your objective advances two game minutes per second of active play. A full day lasts 12 minutes. The clock runs in the Foundry too and pauses in menus. New journeys start at 5 PM.

Villagers head home around dusk, open their doors and sleep in their own beds. Merchants leave at 7 PM and return in the morning. You can still brew at Bluebell Remedies overnight. Talk to quest givers again after they return.

Press E at a free bed to wake at the next 7:30 AM. The upstairs bed in the Lion Inn, south of the fountain, is always available. You can also sleep at Candle Farm. Rest by a hearth to recover without skipping time. Both restore health, Grace and stamina and save your position, including the floor.

## Drowned Foundry
Press M or tap Map underground to view the chambers, collected treasures and kill total. Go left from the mill entrance for the Cinder Forge or right from the river for the Ash Archives. Each wing has three chests and connects to the north end of the casting hall. E opens a chest. Take both seals to open the Vault of Vows. Dodge the Warden’s red circle or interrupt it with the bell. The foundry remains open after the celebration.

Three.js, Cinzel and DM Sans are distributed with their respective licenses in vendor. The AI-generated cover, actor, material and scenery sheets are in art/. The game samples them into native-resolution sprites and repeating surfaces. Three.js renders the world and the weapon view separately. Web Audio handles the sound effects.

## Rebuilding the Gothic stonework
The packaged meshes already work. To change the arch or clustered column, edit tools/carve.py and run Blender from the project root.

```
blender -b -t 2 --factory-startup --python tools/carve.py -- art/carvings.json
```

The export stores indexed geometry in millimeters. The game generates face UVs at load time.
