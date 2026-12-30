# Rules

Every line was a mistake once. Add yours at the bottom.

## Characters
- The hero is the simplest shape in the film with the warmest or clearest colour. Nobody and nothing else wears that colour.
- The villain is the opposite: more detail, more height, hair and cloth that never stand still.
- Eyes and mouth stay visible. Check flying things and fists in front of faces first.
- `L` is the hand at x < 0, `R` the hand at x > 0. Palm to the camera, fingers up: thumbs point at the head.
- Crowds are people, not copies: every one gets another pose, another rhythm, another moment.

## Movement
- Nothing moves at one speed. Something heavy starts slowly and ends fast; something small jumps and settles.
- Bodies change 15 times a second (`k.on(t)`), the camera every frame. That is the hand-drawn feeling.
- A punch is five drawings: crouch, push off, flight, contact, hold. Never slide one pose across the screen.
- Feet that carry weight stay on their spot. Use `k.walk(distance)` and move the character by the same distance.
- A catch needs contact: palm stops the fist, then the fingers close one after another, then calm.

## Breaking things
- A building is a solid with one bright side and one nearly black side. It breaks at a joint and falls as one piece, slow and then fast. It never bends.
- Rubble has edges: slabs, blocks, splinters. Round smoke balls look like popcorn.
- Two or three black-and-white frames on the hit, then colour again.
- One big hit is shown from several sides, about 4 seconds, and the voice waits for it (`holds`).
- The world stays broken for the rest of the film.

## Picture
- One main light in every shot, and you can point at it. Night is blue, never black.
- Soft background, sharp character (`k.blur(6)`) for faces. No blur when something far away has to look huge.
- Water in the air is heavy, uneven, wobbling lumps. Perfect glass balls look fake.
- In a wide shot keep the important thing closer than 25 metres, or make it enormous.
- Change the place or the colour of the air at least every third shot.

## Sound
- The loudest moment is followed by silence.
- Nothing loud starts under a spoken word.
- Every hit you see, you hear. One frame late is late.
