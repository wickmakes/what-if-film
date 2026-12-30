# The toolkit

A scene is one file:

```js
export default {
  voice: 'myfilm', tail: 1.5,                              // or length: 12 without a voice
  captions: { hot: ['wind'] },                             // leave out for no words on screen
  holds: cue => [{ at: cue.lineEnd(5), for: 3 }],          // the voice waits here
  sounds: cue => [{ at: cue.word('go'), kind: 'boom' }],   // wind rumble drone riser whoosh hit boom crack tick; gain, length
  build(k, cue) {                                          // make things ONCE
    const street = k.street(), hero = k.hero({ jacket: 0xf2c14a });
    return { shots: [
      { at: 0, place: 'street', mood: 'dusk', draw(u, d, t) {   // u: seconds in this shot, d: its length, t: film time
        k.at(hero, 0, 0, 0); hero.pose(k.POSE.BRACE); hero.face(k.FACE.set);
        k.view([.5, 1.2, 3 - .2 * u], [0, 1.2, 0], 45);          // every shot needs a camera
      } },
    ] };
  },
};
```

Before every frame everything is hidden. `k.at(thing, x, y, z, turn, tilt, roll)` shows it. Metres and radians, y is up, characters face the camera (+z).
The picture may only depend on `u`, `d` and `t`: no memory, no `Math.random()` (use `k.hash(i)`), or the film and the preview differ.

**Time:** `cue.word('car')`, `cue.word('the', 3)`, `cue.wordEnd(..)`, `cue.line(2)`, `cue.lineEnd(2)`, `cue.hold(1)`, `cue.length`.

**Numbers:** `k.ease(a, b, x)` slow-fast-slow, `k.out` fast then settles, `k.into` slow then fast (falling), `k.spring(x)` overshoots, `k.mix(a, b, k)`, `k.blend(poseA, poseB, k)` for poses, faces and points, `k.on(t)` holds a drawing for two frames.

**Cast:** `k.hero({...})`, `k.villain({...})`, `k.person({...})` or `k.person(0..4)` for ready ones.
- `who.pose(k.POSE.PUNCH)`: STAND BRACE PULL CROUCH FLY PUNCH, for the villain RULE CALM. Change parts: `{ ...k.POSE.STAND, head: [-.3, 0, 0] }`. What each part means is at the top of `engine/poses.js`.
- `hero.face(k.FACE.shock)`: calm set smirk shock strain sad laugh, plus `look: [x, y]`, `open: 0..1`. `person.face({ open, lid, brow, look })`. `villain.say('grin')`: rest grin ee ff eh ah oh oo.
- Talking: `const m = k.lips(t)`, then `villain.say(m.shape)` or `hero.face({ ...k.FACE.calm, open: m.open })`. With two speakers name them in the script (`giant: ...`) and use `k.lips(t, 'giant')`.
- The villain's hair and coat move with `pose({ t, wind, lift })`: always give `t`.
- Walking: `const D = 1.2 * u; k.at(hero, 0, 0, D); hero.pose(k.walk(D))`. Also `k.walk(D, k.RUN)` and `k.walk(D, k.INTO_WIND)`.
- `k.swim(person, t, i, fear)`: helpless in the air. `k.catchFist(villain, hero, pose, close, rise)`: he stops the punch with one hand.

**Things:** `k.car(colour)`, `k.boat()`, `k.junk()` (15 crates, barrels, cones, helmets), `k.board()` (clock: `.set('21:00', '#ff3030')`), `k.hook()`, `k.water(centre, n, spread, size)` floating lumps, `k.clouds([[x, y, z, size]])`, `k.moon(radius)`, `k.debris(n)` (`.burst(at, t, {R, s})`), `k.wind(n)`, `k.rain()`. Your own: `k.thing(g => { k.box(g, 1, 1, 1, k.cel(0xff8800), [0, 0, 0]); })`, or sculpt with `k.mesh`, see `engine/world.js`.

**Places:** `k.street()` (houses, runs downhill to the sea: ground height is `street.gy(z)`), `k.ruins()`, `k.harbour()`. Pick one per shot with `place`. Moods: day dusk night storm alarm.
- Harbour: stand on the deck at y = 0. `port.blast.tower(u)` a tower is torn out and falls (2 s), `.crash(u)` it lands on the next one (1.3 s), `.sea(u)` the sea splits (1.3 s), `.back(u)` the force leaves behind the villain (.8 s), `.scar()` the city stays broken. These four bring their own camera; set `port.deck.visible = false` for tower and crash. `k.at(port.ship, x, y, z)` for a ship, also in the sky.

**Camera and light:** `k.view(from, look, fov, roll)`, `k.shake(.01)`, `k.blur(6)`, `k.light(from, on)`, `k.grade(colour)` colours the air behind the characters, `k.drain(0..1)` takes the colour out, `k.flat(colour)`, `k.bw(1)` or `k.bw(2)`, `k.cover(colour, 0..1)` fades the picture.

**Impact:** `k.hit(point, u, size)`, `k.lines(point, strength, size)`, `k.puff(point, u, size)` dust, `k.rope(points)`. Points: `hero.knuck(1)`, `hero.grip(0)`.

Good camera heights: hero 1.1 to 1.5, fear .3 to .6, a giant from .4. A slow push is about .2 metres a second.
