# Park Job Disc Golf: graphics restyle plan (v1.42 onward)

**Goal:** make Park Job look like `reference_art.png` (inked illustration, muted earth tones, realistic proportions) while keeping the current 2D canvas engine. Nothing is rewritten. Each step is approved, built, tested in the browser and committed on its own before the next one starts.

**Baseline:** v1.41, committed as `ec80d92` in this folder (copied from `Downloads\Park Job Updates\DRAG-ME-park-job-v1.41`).

**Coordinates (unchanged):** feet and seconds; +X right, +Y up, +Z toward the basket.

## Reference palette (from the swatches in reference_art.png)

| Use | Colour |
|---|---|
| Ink lines, bark | dark brown `#3b2a20` |
| Grass, fir needles | sage green `#7d9a6a` |
| Dirt path, khaki | tan `#a67c52` |
| Disc yellow | ochre `#e0b040` |
| Polo orange, red disc | brick `#d0553a` |
| Polo navy | slate navy `#34456b` |
| Paper and panels | cream `#f2efe4` |

(Exact values get sampled from the picture in step 2.)

## What's already in the game

- **Golfers** are drawn by `avatar.js`, a WebAssembly drawer with 33 poses per golfer. Its C source (`art-avatar.txt`) isn't on this computer, so changes go through the pose table (`AFR`), the presets and the colour masks in `sprites/`, not the C code.
- **Caddies** (Hoss and the others) have 26 poses each: run, search, found it, run with disc, from behind, sit and stand.
- **World:** `scene.js` (backdrop, trees, ground bands, weather, `basket()`), with putting drawn in `side.js`.
- **Unused ink work:** `ink_theme.css` and `ink_assets.js` (icons, disc pictures, landmarks, autumn fairway) are in the folder but `index.html` never loads them.
- **Sprites** in `sprites/` are already inked line drawings, with red and green masks for shirt and shorts colours, so they're close to the reference style.

## Steps (each one needs your OK)

1. **Load the ink theme behind a switch.** Load `ink_theme.css` and `ink_assets.js` from `index.html`, add an "Ink style" on/off switch under More, and keep the old look as the default until the restyle is finished. Files: `index.html`, `screens.js`.
2. **One shared palette.** Replace the sunset purple and orange `PAL` and CSS colours with the reference palette when Ink style is on. Files: `scene.js`, `index.html` styles, `ink_theme.css`.
3. **Pacific Northwest course look.** Use tall firs with brown trunks, fern underbrush, a dirt walking path, a concrete tee pad, inked outlines and hatched shadows. Draw the `foreground_parallax.webp` foliage strip inside the scene here (tried as a page overlay in step 1, but it covered the tee pad and pull-to-throw area). This applies to the parkland courses; the Moon, Palm Isles, Steelworks and farm keep their own look but use the same ink lines. File: `scene.js` (`backdrop`, `band`, `TREES`, `TUFT`).
4. **Basket.** Draw a galvanised two-tier chain basket with a cream band, matching panel 2 of the reference. Files: `scene.js` `basket()`, plus the putting basket in `side.js`.
5. **Three player presets.** Presets 0, 1 and 2 become the reference archetypes: green polo with khaki shorts and a ponytail; orange polo with grey shorts and a cap; navy polo with khaki shorts and a cap. Each carries a blue, yellow or red disc. Random golfers keep working. Files: `avatar.js` presets, `sprites/` masks.
6. **Hoss.** Turn the caddie into a chocolate lab with ink linework in all 26 poses. File: `avatar.js` `cad()` / `CADS`.
7. **6-step right-hand backhand (RHBH) X-step throw, timed to 1.00 s.** See the section below. Files: the throw animation (the `avFrame` pose order) and `cams.js` for camera timing.
8. **Putting view.** Bring the side-scrolling putt scene (`side.js`) into the same style.
9. **Menus and icons.** Use ink panel borders, cream paper and the `assets/icon_*.webp` icons on the home screen, scorecard and bag.
10. **Optional: Blender for references.** Use the Blender connector to pose a simple figure through the X-step and render ink-line (Freestyle) frames. They serve as tracing references, or as sprites if you like them. The game stays 2D.
11. **Ship v1.42.** Run the game's saved tests, play a full round in the browser, add a README row, and build the `DRAG-ME-park-job-v1.42.zip` you upload to Netlify.

## Step 7 in detail: the RHBH X-step (right-hand backhand), 6 phases in 1.00 s

The player stands side-on: the right shoulder points toward the basket (+Z), and the run-up moves along +Z.

| # | Time (s) | Feet | Arm and disc | Body |
|---|---|---|---|---|
| 1 | 0.00 to 0.20 | Walk-in step with the **right** foot toward +Z | Disc held at chest height, both hands | Upright, facing about 45° right of the target line |
| 2 | 0.20 to 0.40 | **Left** foot steps forward | Reachback starts: right arm moves back along the target line | Shoulders turn away from the target |
| 3 | 0.40 to 0.60 | **Right** foot crosses **behind** the left (the "X") | Full reachback: arm straight back, disc at chest height, pointing away from the target | Back fully to the target, weight moving forward, low |
| 4 | 0.60 to 0.75 | **Right** foot plants, heel first, toes about 90° from the target line, knee bent | Pull starts: elbow leads and the disc stays close to the chest | Hips start to open toward +Z |
| 5 | 0.75 to 0.85 | Pivot on the ball of the right foot; left foot pushes | **Release at 0.80 s**: forearm snaps out past the right pec, disc leaves level, or tilted for hyzer or anhyzer | Hips and shoulders rotate hard toward +Z |
| 6 | 0.85 to 1.00 | Left leg swings around and lands in front | Arm follows through across the body and points down the line | Balanced finish, facing the target |

Rules for this step:
- Each phase is listed above with its start and end time; the game holds the matching pose until the next one starts.
- The disc's flight starts at **t = 0.80 s**. Flight physics, power and hyzer/anhyzer aim don't change.
- Left-handed players and forehand throws are mirrored from this same table.
- Test in the Throw Lab: check that the release lines up with the disc leaving the hand, at normal and slow-motion replay speed.

## Not in this plan (parked until you decide otherwise)

Three.js, rigged `.glb` characters and PBR materials (lifelike skin, fabric and gear, with shadows). They need a 3D renderer, which this game doesn't have. If you want them later, that's its own decision.
