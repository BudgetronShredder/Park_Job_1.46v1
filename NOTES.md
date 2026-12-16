# Park Job notes (checkpoint)

Read this first each session instead of the long README.

## Status (15 Dec 2026)
- Live: v1.44 (new soundtrack, 12 tracks). Shipped from `../github-site/` to GitHub Pages.
- Old Netlify site runs v1.41; `upload-moved-to-netlify.cmd` uploads the "Park Job has moved" zip there.
- Test copy: build in `test.html`, never `index.html`, until SHIP IT.

## Only in test (test.html)
- Home screen bottom row (Stats/Clips/Help/Settings): padding 6px 4px, font 14px so "Settings" fits at phone width. NOTYET on 15 Dec 2026.

## Waiting on you
- Firebase rules: 1.43 says the Putting League score limit must allow up to 99. The rules are not in the repo, so only the console can confirm it.

## File map (rough, from file names and the README)
- Core: `index.html`, `game.js`, `flight.js`, `field.js`, `scene.js`, `screens.js`, `fx.js`
- Courses: `courses.js`, `real2.js`, `maps2.js`, `udisc.js`, `pier.js`, `farm.js`, `isle.js`, `beach.js`, `steel.js`, `long.js`, `range.js`
- Modes: `career.js`, `tour.js`, `league.js`, `duel.js`, `chal.js`, `champ.js`, `compete.js`, `training.js`, `dshape.js`, `hunt.js`, `yard.js`, `side.js`
- Online and saves: `online.js`, `live.js`, `board.js`, `discord.js`, `qr.js`
- Look: `ink_*.js`, `ink_theme.css`, `sprites*.js`, `sprites/`, `sprites-ink/`, `avatar.js`, `banner.js`, `postcards*`, `card.js`
- Other: `music.js`, `quips.js`, `guide.js` + `guide/`, `rules.js`, `hazard.js`, `gif.js`, `cams.js`, `extras.js`, `fun.js`
- Art tools (never commit): `blender/`, `ink-drafts/`, reference images, `PLAN-graphics.md`

## Next steps
- Bundle small fixes (Settings button + anything from QA_NOTES.txt) and ship them together as 1.45, not one at a time.
- Confirm the 99 rule in Firebase.
- LOOK at phone size after 1.43/1.44 (about 60 script files load).
