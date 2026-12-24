# The quality bar (December 2026 upgrade)

Gavyn, 2026-12-21: "I want the current version to feel like a prototype in comparison." And: "Only ask me if it's a whole
new idea and that even a huge transformation couldn't fix."

So every level keeps its name, its slot and its core idea, and everything else may change: map, length, pacing, camera, art,
effects, jobs in detail. **1-1 Hold the Door is the example** (`js/levels/world1/hold-the-door.js`, brain
`js/cpu/levels/world1/hold-the-door.js`). Play it or tour it first:

    node tools/lumen/shot.js 1-1 1 /tmp/look "--at=5,25;39,25;57,25;91,25;112,15;140,20;181,28;203,25;228,14"
    node tools/lumen/film.js 1-1 7,20,46,62 /tmp/film          (pictures of a run the computer plays; --game=<main worktree> for a "before")

It used to be one flat screen, over in 6 seconds. It is now a gatehouse, a creek with a drawbridge and leaping fish, a hot-air
balloon your friend pumps up, a giant hay bale chasing both of you down two lanes, and a windmill you ride.

## What a finished level has

**Fun**
1. *Something happens in the first ten seconds*, and something new about every 25 to 30 seconds after that: a new place, a new
   use of the same idea, a surprise. Never the same room four times with bigger numbers.
2. *One peak you would tell a friend about* (a chase, a collapse, a giant creature, a ride), usually about two thirds in, and a
   finish that feels like one.
3. *Both players busy all the time.* Nobody stands and waits for more than about 5 seconds. A job that only holds a button gets
   something to do (pump, aim, dodge, catch). Fixed jobs are fine. No role or seat swaps in the middle of a level.
4. *Length:* team levels 2.5 to 5 minutes for people (the two bots finish in roughly half that), bosses longer. Versus: rounds of
   20 to 45 seconds, best of 5, and every round changes something (arena, weather, a danger).
5. *Failing is quick and funny*: back in the action within 2 seconds, close to where it happened. Checkpoints per part.
6. *Something extra to go for*: a trail of pickups, some of them brave ones, that counts for the medals.
7. *You see what to do.* Shapes, light and one short wooden sign say it; `HUD.prompt` shows a button at the moment it matters.
   No paragraphs, no floating text in the sky.

**Looks**
1. *It moves with you.* Use the moving camera (`cam`) and a map bigger than the screen (`big: true`), or a scrolling world of the
   level's own. One still screen is only for versus arenas and puzzles, and those lean in, shake and change too.
2. *Depth*: sky, 3 to 5 painted layers that slide at different speeds, props behind and in front of the play space, soft shadows
   on the backdrop. Never a flat colour, never an empty sky, never one wall texture repeated.
3. *Real light*: every lamp, fire, screen, lava pool or spell calls `Lumen.lamp`. Dark levels are dark because of light, not grey.
4. *Every place looks different* from the last: another landscape, another time of day, other props, within the world's theme.
5. *Everything lives*: things sway, drip, flicker, look at you, run away. Backgrounds are full of small life.
6. *Impact*: hits, landings, launches and breaks use `FX` (dust, sparks, splinters, rings), a camera kick, a tiny `hitStop`.
   Big moments get weight: shake, slow motion (`G.slow`), a roar.
7. *Heroes act*: they carry, pull, hang, swim, cheer and get scared (`p.pose`, `p.mood`, `p.hands`, `p.gaze`). Themed outfits stay.
8. *Clean screen*: small dark-glass HUD, words inside their boxes, nothing under the Menu button (`HUD.right`). No purple menus.
9. *Things make sense* (Gavyn, 2026-12-23, about a floating sign and leaves with no branch): everything stands on, hangs from or grows
   out of something one can see, and ends somewhere. Walk through the finished level at full size and check every single thing.

**Gavyn's taste**: mainly a PC game, always more detail, never cut detail for speed (batch or cache it). Subtle bloom, not "too
glowy". Lots of variety. Not a toddler game: thrills and scary moments are welcome. Scrolling levels are loved. No head boosts or
hand-ups over walls (1-2 is the exception): use lifts, ladders, see-saws, winches. Pip is orange, Bo is blue, always easy to tell.
Everything is original: no real brands, characters or songs. Worlds 32 (comic) and 40 (ink) keep their own drawing styles.
World 1 is drawn by hand (`drawn: true`, the `js/quill*.js` kit; "The hand-drawn look" in `GAME_NOTES.md`).

**Speed**: a picture is painted once, for the real size of the screen (`Pictures.finest`, not a fixed 2 or 3), and copied; say
`Pictures.still(cv)` when it is finished; a store never drops what is on the screen. Run `tools/speed/loose.js` and `again.js` on a
new level. The loading screen plays a level unseen before it opens ("Speed and loading" in `GAME_NOTES.md`): keep all state in `G.mst`.

## The tools you build with

All of these have a full description at the top of their file. Read those headers, they are short.

| File | What it gives you |
|---|---|
| `js/stage.js` | `Land.make` (big maps), `Movers` (platforms that carry you), `Pickups`, `Pools` (water, lava, mud), `Props` (painted scenery) |
| `js/lens.js` | the same zoom, shake and painted pictures for scrolling levels with their own camera (`st.camX`) |
| `js/slope.js` | `Slope.make({ f, look, ... })`: painted land along any curve, for hills instead of tiles (chases, buggies, rolling things) |
| `js/camera.js` | `cam` in the def: zoom, look-ahead, `Cam.show`, `lead`, `lock`, `auto`, `kick`, `punch` |
| `js/terrain.js` | the ground as painted land (`theme.terrain`), back walls (`def.back`) |
| `js/brush.js` | painters: skies, clouds, hills, trees, rocks, houses, stones, boards, beams ... |
| `js/backdrop.js` | layered scenery that slides (`Backdrop.scene`), things close to the lens |
| `js/slope.js` | `Slope.make({ f, look, ... })`: painted land along any curve, for hills instead of tiles (chases, buggies, rolling things) |
| `js/crag.js` | `Crag.make`: free-form land you bump into (hills, sea beds, cliffs, caves), painted, for levels that own their tick |
| `js/lens.js` | the same zoom, shake and painted pictures for scrolling levels with their own camera (`st.camX`) |
| `js/lumen.js` | light: `lamp`, `warp`, `flash`, `look`; each world's mood in `LUMEN_LOOKS`, a level's in `theme.look` |
| `js/fx.js` | `FX.hit`, `boom`, `dust`, `sparks`, `shards`, `splash`, `word`, `trail`; `hitStop`, `G.slow` |
| `js/hud.js` | `HUD.prompt`, `point`, `chapter`, `count`, `meter`, `say` |
| `js/hero.js` | Pip and Bo: poses, hands, moods, gaze |

Good to know:
- A level that paints its **own backdrop** must call `Lumen.mark()` right after it (as its first act of drawing), or it gets no
  depth, shadows or shafts of light. Better: use the `backdrop()` and `back()` mode hooks, which are marked for you.
- `def.signs` are drawn as wooden signs. `{ post: true }` stands on the ground, otherwise it hangs on ropes.
- `'%'` in a map is solid ground that you paint yourself. `def.ownArt: 'AX'` = switch tiles you paint yourself.
- Switches take `hold: secs` and `all: true` (every button of that letter at once). Big maps may use button letters a to j.
- `def.respawn: 'safe'` brings a fallen hero back to their last firm ground.
- Paint heavy things once (`Props.add`, `artSprite`), move and light them live. Don't build big paintings every frame.
- A level that goes from backdrop to backdrop lists them in order in `def.scenes: ['a', 'b', 'c']`: the next one is then painted
  ahead of time, so walking into it never makes the picture stand still. The ground (`js/terrain.js`) does this by itself.
- Pictures that are kept should be as sharp as the closest zoom so far: `Cam.art()`, not `Cam.cfg.zoom` (which a mode may move
  all the time, and everything would be painted again every frame).
- A picture that is kept goes in `KEPT` or is `wipeable` (js/core.js), or it comes back blank when the graphics chip restarts:
  `node tools/lumen/lost.js <codes>` finds those that don't.
- Two files must not declare the same top-level name (the second one won't load): `node tools/globals-check.js` finds them.
- A level that changed a lot gets `recordName: '<name> 2'`, so old best times don't stand forever.
- Every new thing needs the computer player: a brain that finishes the level as either hero, with a person, and with a clumsy one.
  On big maps `cpuNav` goals must be at most about 14 columns away: copy `go()` from 1-1's brain.
- Keep randomness and cameras out of the rules, or the bots stop being a fair test.

## Working on a batch

1. Branch from the latest `claude/project-thread-vjbfvl` (the shared branch of this upgrade) and open your pull request **into that
   branch**, not into main. Merge it into yours often.
2. Read this file, the headers above, `js/levels/world1/hold-the-door.js`, the parts of GAME_NOTES.md about your worlds, and your
   levels' rows in `pip-and-bo/notes/overhaul/ranking.md` (project files). The rows are a starting point: beat them.
3. Play each level first with the tools (pictures through the level, a bot run). Write down in two lines what is boring about it.
4. R = rebuild it nearly from scratch. O = same rules at heart, new course, art, camera, events and finish. P = polish. If only a
   completely new idea could save a level, leave it for last and ask Gavyn (one decision card with a recommendation).
5. Do one level fully, look at it hard, then the next. Give the weakest levels the most time. A few levels done superbly beat
   many done a little: if time runs short, say which are left.
6. Touch only your own worlds' files. A shared file (anything in the table, render.js, main.js, level-list.js, index.html) may get small,
   general additions; never change what another level relies on. New painters and helpers belong in the shared kits.
7. Before the pull request, for every level you touched:
   - pictures at 1280 x 720 of every part, looked at one by one. Compare with 1-1: does it hold up beside it?
   - `node tools/cpu-test.js <codes>` as pair, `--who=noisy --seeds=1,2,3`, `--who=noisy --clumsy=1`, and `--who=idle`: finished, no errors
   - the ready card, medals (set gold and silver from bot times: gold about 1.6x, silver about 2.6x the bot pair's time), controls legend, and
     the preview in `js/previews/worldN.js` match the new level
   - touch and controller still work (use `def.legend`, `HUD.prompt`, never a printed key)
   - `node tools/controls/check.js` and, after changing shared files, `node tools/cpu-test.js` for a few levels of other worlds
8. Update your worlds' part of GAME_NOTES.md in a few lines. Put before and after pictures in
   `pip-and-bo/notes/overhaul/<world>/` in the project files.
