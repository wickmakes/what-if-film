---
name: whatif
description: Make an animated "what if" film (What if gravity stopped? What if the wind never stopped?) in a bold ink-line anime look, entirely in code - a hero, a giant villain, crowds, a street, a harbour, a city whose towers really break, with voice, sound effects and a finished mp4. Use when someone says "make a what if film", "make a film using the what if skill", wants a video in the style of animated what-if channels, or gives a what-if question, a script or a voiceover to build.
---

# What If

One question goes in. A finished film with sound comes out, as an mp4. Every frame is drawn by code: no image or video generator, no downloaded
models, no Blender. Needs Claude Code, Node 22+, Chrome or Edge, and ffmpeg. A real voice also needs Python with faster-whisper.

The person may never have written code. Say what you are doing in one plain sentence, never paste code at them, show pictures instead.
`SKILL` below is the folder this file is in.

## 1. Set up (once per project)

Work in the person's folder, never inside the skill:

```bash
cp -r "SKILL/kit" ./what-if && cp "SKILL/references/rules.md" ./RULES.md && cd what-if
npm install && npm run check      # says what is missing and the command that installs it
```

If something is missing, say in plain words what it is and why, and **ask before installing it**. Then prove it works:
`npm run still -- wind`, and look at `out/wind_sheet.jpg`: a street in a storm, a tower breaking, a giant over the roofs.
The first time is slow because every shape gets sculpted (about a minute, longer on a small laptop). After that they are kept.

If `what-if` and `RULES.md` already exist, skip this and read `RULES.md` first. Everything in it was a mistake once.

## 2. Ask three things, then wait

1. **What is the question?** "What if ... ?" One thing changes in the world. If they have none, offer three.
2. **Who is the hero?** One look, one colour nobody else wears.
3. **Voice?** Their own recording, an AI voice they may use, or a stand-in for now.

Skip what they already told you. First film: 20 to 40 seconds, `1920x1080`. For Shorts use `--size 1080x1920`. Their own characters only: if they
ask for an existing one, keep the look and offer three new people instead.

## 3. The cast

Change `characters/index.js`. Every setting is listed at the top of `engine/hero.js`, `engine/villain.js` and `engine/folk.js`. Then:

```bash
npm run sheet -- hero      # out/hero_turn.jpg, hero_faces.jpg, hero_poses.jpg
```

**Open all three.** Could you find the hero in a crowd with your eyes half closed? Is the villain the opposite of the hero in shape and colour?
Do thumbs point the right way in "pose hands"? Then show the person and ask what is wrong. Expect a no. It is the useful part.

## 4. The story

Read `SKILL/references/story.md`. No script yet: write three short versions and let them pick. If they give you a script, **don't change a word**.
Save it as `scripts/<scene>.txt` with a blank line between lines.

## 5. The voice

- They have a recording: put it in `voice/`, then `npm run words -- voice/<file> scripts/<scene>.txt`.
- Not yet: `npm run babble -- scripts/<scene>.txt --pitch 115` makes a mumbling stand-in. The real one later moves every shot by itself.

## 6. Ugly first, all of it

Make this table first and show it. One row per shot, a new shot about every 2 to 3 seconds:

| Words | What we see happen | Hero's face | Camera | Sound |
|---|---|---|---|---|

Then write `scenes/<name>.js`. Read `scenes/wind.js` first and copy its structure. Read `SKILL/references/shots.md` for everything the toolkit `k` can do.
Build the whole film rough, look at it, and only then make shots good.

```bash
npm run still -- <scene>              # 12 moments on one sheet. LOOK at it, against the table
npm run still -- <scene> 3.2 3.4      # look closely
npm run pace -- <scene>               # is it moving fast enough?
npm run preview -- <scene>            # the person can watch it and scrub
npm run render -- <scene>             # out/<scene>.mp4 with voice and sounds. --size 1080x1920 for vertical
```

Hang every cut on a word: `at: cue.word('car') - .1`, never on typed seconds.

## 7. Look for what is fake

Before the person sees it, go through the sheet with this list, then take frames out of the mp4 and do it again:

- Can you see the hero's eyes and mouth in every shot they are in? A fist or a flying crate in front of a face is the most common mistake.
- Hands: right thumb, right side. A catch really touches.
- Feet on the ground: not sinking, not sliding (`k.walk`).
- Things that break are solid: a dark side, a torn edge, weight. Nothing bends like paper.
- After the big hit the world **stays** broken.
- Something moves in every shot, up to its last frame.
- Two shots in a row never have the same place, size and angle.

Say honestly what you could not check: you can measure sound, not hear it. Ask them to listen.

## 8. When they say something is off

Fix that, and only that, then look again. When they say "add what we fixed to the rules": one line per no in `RULES.md`, what was wrong and what to
do from now on. If a new no contradicts an old rule, the new one wins.

## Slow computer, or a rented one

Everything runs on a normal laptop; without a graphics chip it is much slower. Render tells its speed after two seconds of film: work out the total and say it.
A rented Linux machine with an NVIDIA card works the same way: install Node, Chrome and ffmpeg there, copy the `what-if` folder, run the same commands, copy the
mp4 back. Say the price per hour and **ask first**, and switch it off afterwards.

## What it does not do

No realistic people, no celebrities, no animals built in. No rooms yet: a street, a ruined city and a harbour. New places are built from `k.box` and `k.mesh`,
the way `engine/world.js` does it.
