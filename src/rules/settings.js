/* The feel of the game, in one place. Everything is in yards: x runs 0 to 40 across the field, y runs 0 to 110
   (goal lines at 20 and 90). The offense always attacks toward higher y. */
export const TUNE={
  dt:1/60,
  top:7.0,          // top speed of an average player, cutters AND defenders (yd/s). players.js says who is faster, quicker or jumps higher
  jog:4.6,          // holding or shuffling in the stack
  accel:7.5,        // speeding up (yd/s2)
  brake:12,         // planting and stopping
  fakeMax:.45,      // longest a fake lasts (s)
  jab:1.2,          // a fake is one hard step this long, never a run (yd)
  dumpHalo:4.5,     // the dump and his defender stay at least about this far from you (yd)
  carryOn:.55,      // after a deep cut, keep running this long past the end of it (s)
  settle:.15,       // after any other cut, turn back this soon (s)
  stayClose:.85,    // how much anyone not going deep minds ending up farther from the thrower than they started: higher brings them closer
  halo:3,           // nobody closer than this to the thrower
  cutterHalo:5.5,   // and cutters are steered away from here, so they never get inside 5: that space is for the handlers
  cutterClose:7,    // a cutter's spot is at least this far from the thrower (yd)
  cutterPass:6,     // and the way there never passes closer than this
  space:6,          // two cutters may not attack spots closer than this
  shade:1.1,        // defender's step toward the open side
  shuffle:4.3,      // a defender's top speed sideways, hips square to the cutter (yd/s)
  backpedal:4.7,    // and going backward
  hipTurn:7,        // how fast he can turn his hips (radians a second): lower makes fakes hurt more
  commit:2.6,       // a cutter moving this fast makes him open his hips and run (yd/s): raise it and he bites less
  bite:.3,          // he believes that first hard move for this long: raise it and fakes work better (s)
  beaten:1.2,       // so does being this far from where he wants to be (yd)
  discReact:.32,    // defenders notice the throw this much later (s)
  carry:1.5,        // whose throw is it? It's judged as if everyone kept running for this long (s)
  leaveIt:1.5,      // someone who isn't cutting leaves it to a cutter unless it's this much closer to them (yd)
  discSpeed:15.5, aroundSpeed:12.5, maxThrow:48,
  reachO:.95, reachD:.8, jump:2.65,
  markX:.85, markY:1.2, markSpan:.7, pivot:.9,
  clean:1.35,       // 'open' means the nearest defender is at least this far off at the catch
  lunge:1.25,       // how far a pivot carries the release (yd)
  markReact:.32,markSpeed:3.2,markFollow:.72, // how the marker follows your body and disc
  markBody:.33,armBand:.2,  // a real throw: half-width of his body with a disc's edge, and how far above or below his hands a disc gets by (yd)
  discSpace:.7,             // his chest never gets closer to yours than this: two half-bodies plus one disc (yd)
  foot:-.16,                // your planted left foot, left of your head when you stand square (m)
  /* the real throw: h = how fast the disc is moving in your hand, in metres a second */
  swingMin:1.2,             // slower than this, measured against your body, and the disc stays in your hand
  swingPath:.07,            // your hand must also have swung at least this far past your body (m)
  takeBack:.3,              // grab the disc again within this many seconds and it was a grip switch, not a throw
  launch:4, noseUp:3,       // a level throw leaves this many degrees upward, with the disc's nose this much higher still
  twistNose:.5,             // twisting the handle to lift or drop the disc's front edge: how much of that counts toward height, 0 to 1
  swingGain:.82,             // raise it if your throws come up short, lower it if they sail
  snap:.17, snapFore:.07,   // extra snap for swings over 6 m/s, backhand and forehand: raise it if only your hard throws come up short
  swingLook:.14,            // the fastest moment in this many seconds before you let go is the throw
  swingAim:.06,             // the direction you are swinging over this many seconds before you let go is the aim
  foreOut:.12,              // forehand: the disc's centre is this far out of the top of the controller (m)
  lever:.1,                 // the disc's centre is this far past your hand, so a wrist snap counts (m)
  spin:50,                  // how fast it spins at 31 mph (radians a second); harder throws spin faster
  /* sharing space, in every offense */
  worthIt:8,                // a cut has to score at least this to be worth making: higher means fewer, better cuts
  giveIt:.6,                // they give a cut this long before giving up on it (s)
  beatBy:2.5,               // and give up when a defender is this much closer to the space (yd)
  /* flow: one open cut right after a catch */
  flowFor:.5,               // if nobody is open within this long of the catch, the formation starts (s)
  flowMin:7,                // the shortest one: less than this doesn't look like a cut (yd)
  flowKeep:3,               // whoever was already cutting when it was caught is this much more likely to be the one
  flowRun:18,               // the longest flow cut (yd)
  flowWide:25,              // the longest one that goes across to the other half in a horizontal stack (yd)
  flowRoom:2.5,             // it never passes closer than this to a teammate (yd)
  flowClear:5,              // crossing the field, the teammate who trades places is at least this far from the space by the time the cutter gets there (yd)
  flowCross:5,              // horizontal: how much they like to cut all the way across
  flowStride:.5,            // how much they'd rather keep running the way they already are
  /* vertical stack */
  backWaits:.6,             // the back of the stack has the first turn, and each place farther up waits this much longer (s)
  nextGoes:3,               // the next one goes when the last one has this far left to run (yd)
  /* two handlers, in a horizontal stack */
  handlerSide:5,            // with the disc this far off the middle, they both set up across the field from it (yd)
  handlerBack:[4,12],       // how far behind the disc: the one near the middle, and the far one (yd)
  handlerWide:7,            // and how much farther across the far one is (yd)
  handlerFar:12,            // look at a handler this far across and they get open over there (yd)
  /* the swing: a dump past the stack to the break side */
  swingRun:16,              // the farthest the dump runs for it (yd)
  swingLike:3,              // they take the swing unless the safe dump is better by more than this
  swungBy:5,                // the disc has to move this far sideways to count as a swing (yd)
  swingOn:1,                // they keep attacking the break side while the disc is at least this far over on it (yd from the middle)
  swingNext:.9,             // the stack's next cutter goes this soon after the catch (s)
  swingSide:7,              // how much the first cut after it likes the break side
  goalNear:15,              // this close to the goal line, they cut into the end zone (yd)
  farEnough:12,             // or, right after a catch, this far ahead of the disc (yd)
  inPlace:5,                // they start once they're this close to their place in the stack (yd)
  openSide:1,               // how much better the side the force leaves open is
  otherSide:1.5,            // and how much better than just good enough the other side has to be, when the open side is crowded
  deepLess:3,               // how much better a deep cut has to be than an under
  dumpAt:5,                 // the dump goes on their own at this stall count
  hexGap:12,                // hex: how far apart neighbours stand (yd)
  hexTurn:150,              // how much the shape minds facing away from the middle of the field: higher turns it more, lower means less running
  hexBeat:.5,               // someone new may go this often (s)
  hexCuts:2,                // but never more than this many at once
  hexCut:[5,6.5,8],         // how long a cut can be (yd): they stay in their own area
  hexWhole:4,               // and only when at least this many of the six are at their spots, so the shape shows
  pairLegs:3,               // diamond cuts: a pair swaps under and deep this many times, then rests
  pairRest:1.2,             // for at least this long (s)
  turnBack:.2,              // in every formation, the next cutter goes this soon after the last one gets there (s)
  stackAway:.25,            // vertical stack: how far it sets up away from the disc's side, as a share of how far the disc is off the middle
  followThrough:.25,        // after letting go, the thrower starts running this much later (s)
  /* players are solid */
  body:.7,                  // the middles of two players never get closer than this (yd)
  bump:.6,                  // running into someone takes off this much speed each step (yd/s), so they brake instead of stopping dead
  elbow:1,                  // they run around each other with about this much room (yd)
  seeAhead:4,               // and start to turn this far before (yd)
  /* running away */
  bend:.3,                  // how far a deep cut bends to the side, as a share of how long it is: 0 = straight
  sideRoom:9,               // this close to a sideline (yards), they bend toward the middle instead
  /* the pull */
  pullWait:1.2,             // everyone stands on their line this long first (s)
  pullUp:[13,18],           // how steeply it leaves (degrees): higher hangs longer, so more of the defense gets down the field
  pullDeep:10,              // it lands anywhere from this far into your end zone to this far in front of it (yd)
  pullWide:6,               // and at least this far from either sideline
  pullStep:1.3,             // you watch it go up from the line for this long, then a blink puts you under it (s)
  pullRun:6.6,              // how fast your teammates run to their spots (yd/s)
  /* pump fakes */
  fakeSwing:1.8,            // your hand, or the disc in it, has to move at least this fast (m/s)
  fakePath:.1,              // and this far (m), then stop without letting go
  fakeWide:.45,             // it's for a cutter within about this much of where you fake and face (radians)
  fakeDump:.75,             // the same for a handler, who's beside or behind you: you only turn partway
  fakeAgain:3,              // a handler who set off within this long (s) can still be faked into another cut
  pumpBite:.5,              // a defender who can see you goes for it for this long (s): higher makes fakes work better
  lookWide:.4,              // look within this much of a dump and it counts (radians; .4 is about 23 degrees)
  lookFor:.25,              // for at least this long (s)
  lookFront:.2, stareFor:1.5, // the front of the vertical stack: look this close to them (radians). If you were already facing that way, it takes this long (s)
  lookReact:.2,             // and they start their cut this much later (s)
  diveD:.7,                 // how often a defender running at the disc lays out to block it, when layouts are on
  layouts:.3,               // how often a throw gets a gratuitous layout, when they're on
  party:5,                  // how long the team celebrates a goal before the report comes up (s)
  stall:10
};
export const FIELD={w:40,len:110,g0:20,g1:90};
