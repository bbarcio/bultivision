# Bultivision

An ultimate frisbee trainer for the thrower's vision, and a board for designing plays and defenses.
Draw a play as O's and /'s, then stand inside it, pivot around the marker and work the disc to the end zone.

**Play:** https://bbarcio.github.io/bultivision/ (phone, tablet, computer, or a Quest headset with **Enter VR**)

## In the headset
- Plant your left foot, disc in your right hand. Pull the trigger to start.
- **Forehand:** hold the right trigger, swing, and let go. **Backhand:** hold the right grip button, swing, and let go. If both are down, it's a backhand.
- Your arm sets the speed, and the disc leaves the way your hand is moving as you let go. The disc is glued to your hand, and it flies the way you hold it: slope the handle or twist it like a screwdriver to tip an edge. Small twists that lift or drop the front edge are forgiven. Let go without swinging and you keep the disc: a pivot or a step isn't a throw, and grabbing the other grip right away is a grip switch.
- **Hammer and scoober:** hold the right trigger and turn your palm over, so the disc is upside down in your hand. Hand up by your head is a hammer, hand across to your left is a scoober. Low on your right is always an ordinary flick.
- **Start:** on the menu, point at **Play a game** or **Practice** and pull the trigger.
- **Players differ:** a little in height, speed, quickness and jumping, and taller players reach higher. Both teams have the same seven, and each one is guarded by someone similar. On the play board, tap a player and use the sliders to set their **Height** (5'7" to 6'3"), **Speed**, **Quickness** and **Jump** (1 to 9), or their defender's. It's saved with the play. The four digits by each player are height, speed, quickness and jump, in that order, from 1 to 9, where 5 is average. Defenders' digits are red. The **Numbers** table beside the board labels them for the player you tap.
- **Formations:** vertical stack, horizontal stack and **hex**. In the vertical stack, the next cutter goes just before the last one clears, and the stack sets up away from the disc's side. In the horizontal stack, each pair of cutters shares half the field: one comes under while the other goes deep, wherever there's room, then they swap (`src/rules/pairs.js`). In hex, nobody has a set cut. Six players stand about 12 yards apart in equal triangles around you, with one in the middle. If the middle empties, someone attacks it right away. They cut to space in their own area, swap places when one cuts into another's, and go for the return pass right after they throw. The shape turns with the disc, only as far as it needs to. Look at anyone who isn't open and they make a move. The rules are in `src/rules/hex.js`.
- **While the disc is in the air,** everyone runs to their next spot, the thrower too, in every formation.
- **Look at your dump** for a quarter of a second and they cut to open space, level with you or behind. In VR, turn your head toward them. On a screen, drag the view or press **Dump**. The front of a vertical stack is a handler too: turn to look at them and they cut. They're often straight ahead of you, so if you haven't looked anywhere else since the catch, it takes a second and a half.
- **Good offense, in every formation:** the shared rules (cut to space, never the same space as a teammate, stay close to the thrower unless you're going deep, get out of the way after a cut) are in `src/rules/offense.js`, with a list of the other files they use. The formations' own files only hold their cutting patterns: `stack.js`, `pairs.js`, `hex.js` and `dump.js`.
- **Flow:** right after a catch, one player who's open cuts to space for the new thrower. Everyone else runs back into formation, and then the formation takes its turns (`src/rules/flow.js`).
- **Vertical stack:** the back of the stack starts, under or deep, to the side the force leaves open: right for a flick force, left for a backhand, either one straight up. They only go the other way if that side is crowded. The next one goes as the last one finishes. You can still give any of them a set cut on the board (`src/rules/stack.js`).
- **The swing:** in a vertical stack with a force, the dump runs past the stack to the break side, unless it's covered or there's no room. Then it's the usual safe dump. After a swing, the first cut and the stack's next turn attack that side, one right behind the other, before the defense can shift, and the marker being in the way doesn't put them off (`src/rules/dump.js`). They keep attacking that side, catch after catch, until the disc comes back to the middle.
- **Horizontal stack:** in flow, a cutter may go all the way across. They stay on that side and pair up there, and one from that side goes over to fill in, so it's always two on the left and two on the right. With the disc on one side, one handler sets up near the middle and the other farther back and farther across, so you can swing it. Look at the far one and they get open over there.
- **The handlers' space:** a cutter's spot is at least 7 yards from you, and they never come closer than 5. Handlers, and the front of a vertical stack, can.
- **Sharing space:** two cutters never go for the same space. If a defender beats them to it they give up early, and if no throw comes they go back to their place before they cut again.
- **Players are solid:** they run around each other, never through (`src/rules/bodies.js`). A defender running at a low enough disc sometimes lays out for the block, if there's room.
- **Running away from you,** cutters curve instead of going straight: toward the side the force leaves open, or toward the middle if they're near a sideline. With a straight-up force they curve toward the middle. The rules are in `src/rules/curve.js`.
- **Pump fake:** with the disc in your hand, swing at a cutter, stop, and don't let go. They break another way: back the way they came, like a 7, or across if they were coming straight in. Defenders who can see you go for the fake for half a second. Ones with their back to you don't. It works on your dump too, even if you only turn partway toward them, and just after they finish a cut. You feel a light buzz when it works. It's VR only. The rules are in `src/rules/pump.js`.
- **Start with a pull:** off unless you turn it on, with **Pull** on the headset menu or **Start with a pull** beside the play board. Your team starts with a foot on its goal line, and the other team pulls from behind theirs. The disc lands anywhere from 10 yards deep in your end zone to 10 yards in front of it, left or right. Just after it goes up, a blink puts you under it. Your teammates run to their spots and the defense runs down to cover them. Then you play on as usual. The rules are in `src/rules/pull.js`.
- **Offense:** point at **Vertical**, **Horizontal** or **Hex** on the menu and pull the trigger. The force you picked stays the same. Your own plays are still on the stick.
- **Force:** point at **Flick**, **Backhand** or **Straight up** on the menu and pull the trigger. The name is the side left open. Straight up puts the marker square in front of you with both sides open. With mixed defense, the others then mostly play under.
- **Practice and calibrate:** pick Practice, or press X on the left controller on the menu. No defenders, and a board shows the numbers for each throw. On the field, a blue spot marks where it could be caught and a white one marks where it lands. Press X again to calibrate: three throws each at 10, 20 and 65 yards, and the game fits throw power to your arm. It's saved in that browser.
- The disc leaves from your hand, so step, reach low or stretch high to get around the marker.
- Left trigger resets the pivot spot. The stall count is a blip that gets higher each second. Left grip shows who is open, with a blue ring under them. The right hand only throws: A and B do nothing, so you can't bump them. The left hand has the buttons. X pauses, or shows the replay from the results. In a replay, the stick winds the play back and forward, X plays or pauses, and Y goes back to the results. Numbers float over your teammates, and a blue ring shows under them while they're open. Y opens the menu and changes the defense. On the menu, left grip turns **gratuitous layouts** on or off: now and then someone dives for no good reason. It never changes the result. Score, and the crowd cheers while your team runs in to celebrate. The stick changes the play, or flips through your throws afterward.

## How the disc flies
The disc is a simulated 175 g Ultra-Star. The equations, weight and spin come from [Sarah Hummel's study of that disc](https://morleyfielddgc.wordpress.com/wp-content/uploads/2009/04/hummelthesis.pdf) (UC Davis, 2003), with the wind-tunnel numbers it uses for lift, drag and tipping.
- **Hand speed to disc speed:** the disc leaves faster than your hand moves, standing in for your wrist snap (`swingGain`).
- **Curve:** it bends toward whichever edge is tilted down.
- **Turn and fade:** thrown hard and flat, a flick drifts left at first and a backhand drifts right. As the disc slows, it straightens and starts to come back.
- **Upside down:** a hammer climbs, arcs out to the right, and curves back if it has the distance; a scoober does the same but flatter. No one has published wind-tunnel numbers for a flipped disc that we could find, so that part is an estimate.
- **Help for you:** the game gives a level throw a slight upward angle (`launch`, `noseUp`).

## Code
The cheering crowd is [Crowd Cheer](https://freesound.org/s/397434) by FoolBoyMedia (public domain, CC0). Every other sound is made in `src/sound.js`.

No libraries and no build step: the browser loads the files in `src/` as they are.

| Folder | What's in it |
|---|---|
| `src/rules/` | The game itself: movement, defense, the disc, who is open. It never touches the screen, so it can be tested alone. Every feel number is in `settings.js`. |
| `src/game/` | A game from start to finish: throws, results, replay, practice. `state.js` holds everything about the current possession. |
| `src/draw/` | The 3D picture: athletes, the field, the sideline. |
| `src/headset/` | Starting VR, the buttons, the menu panel, and reading your throwing motion. |
| `src/screen/` | The same game on a phone or computer. |
| `src/` | The play board, saved plays, sound, and `main.js`, which starts it all. |

**Try it on this computer:** `npm start`, then open http://localhost:8000. Opening `index.html` by double-clicking doesn't work.

**Before a release:** `npm run version 0.15.0`. It sets the version and stamps it on every file, so a browser never mixes old files with new ones. Run `npm run version` after adding or removing a file.

**Tests**
- `npm test`: the rules, in a second. GitHub runs these on every push.
- `npm install` once, then `npm run test:browser`: the whole game in a hidden Chrome with a pretend headset, in about two minutes.
- `node tests/rules/behind.js`: what cutters do about a throw that passes behind them.
- `npm run balance` shows how often cutters get open, and `npm run fakes` shows what a fake is worth.
- `node tests/browser/same-pictures.js old-folder`: after a cleanup, checks that every picture is still exactly the same as in an older copy.
