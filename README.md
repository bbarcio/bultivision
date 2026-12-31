# Bultivision

An ultimate frisbee trainer for the thrower's vision, and a board for designing plays and defenses.
Draw a play as O's and /'s, then stand inside it, pivot around the marker and work the disc to the end zone.

**Play:** https://bbarcio.github.io/bultivision/ (phone, tablet, computer, or a Quest headset with **Enter VR**)

## In the headset
- Plant your left foot, disc in your right hand. Pull the trigger to start.
- **Forehand:** hold the right trigger, swing, and let go. **Backhand:** hold the right grip button, swing, and let go. If both are down, it's a backhand.
- Your arm sets the speed, and the disc leaves the way your hand is moving as you let go. Hold the handle level for a flat disc, and tilt the handle to curve it. Let go without swinging and you keep the disc: a pivot or a step isn't a throw, and grabbing the other grip right away is a grip switch.
- **Practice and calibrate:** press A or X on the menu. No defenders, and a board shows the numbers for each throw. Press A or X again to calibrate: three throws each at 5, 20 and 65 yards, and the game fits throw power to your arm. It's saved in that browser.
- The disc leaves from your hand, so step, reach low or stretch high to get around the marker.
- Left trigger resets the pivot spot. Left grip shows who is open. While playing, A/X pauses or replays. B/Y opens the menu and changes the defense. On the menu, left grip turns **gratuitous layouts** on or off: now and then someone dives for no good reason. It never changes the result. Score, and the crowd cheers while your team runs in to celebrate. The stick changes the play, or flips through your throws afterward.

## How the disc flies
- **Hand speed to disc speed:** a normal 11 mph swing sends the disc at about 27 mph. That boost stands in for your wrist snap (`swingGain`).
- **Disc speed to distance:** about 14 yards at 27 mph, 33 at 41 mph, 61 at 56 mph, close to a real 175 g disc.
- **Slowing down:** it arrives at about 40% of the speed it left your hand (`drag`).
- **Tilt and height:** tilt curves it (`curve`), and aiming up adds height and hang.

## Code
One `index.html`, no libraries and no build step. The sections are listed at the top of the file. All feel numbers are in the `TUNE` block.
