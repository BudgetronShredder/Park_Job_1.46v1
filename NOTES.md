# Park Job notes (checkpoint)

Read this first each session instead of the long README.

## Status (17 Dec 2026)
- Live: v1.46 plus the 19 Dec UI fixes and 21 Dec fixes and layout cleanup (commit 71cff48), at https://budgetronshredder.github.io/Park_Job_1.46v1/ (GitHub Pages serves this repo's `master`).
- The old site https://budgetronshredder.github.io/Park_Job_1.42v1/ (repo Park_Job_1.42v1; its local folder github-site went to the Recycle Bin 21 Dec 2026, clone from GitHub if ever needed) is retired: since 21 Dec 2026 it only shows a "Park Job has moved" page (site commit 2525b7a). It forwards shared links; saves carry over because both sites share one address.
- Git commits here need `-c user.name="Park Job" -c user.email=parkjob@localhost` (no global git identity on this PC).
- Old Netlify site runs v1.41; `upload-moved-to-netlify.cmd` uploads the "Park Job has moved" zip there.
- Testing (21 Dec 2026): work on the `test` branch and edit index.html there. Play it with `python devserve.py` at http://localhost:8642/. test.html is no longer used.
- SHIP IT = `git switch master; git merge --ff-only test; git push origin master; git switch test`, then on the live site tap Play a round and start a round (the home screen alone missed a crash on 21 Dec).
- Restore point: tag `before-token-lite` in this repo (on this PC only); the old site before the moved page is commit d58779a in the Park_Job_1.42v1 repo.

## Dev tools (localhost only)
- DEV ONLY F1 dev chat (16 Dec 2026): devchat.js (added to the page by devserve.py, runs only on localhost) + devserve.py (run `python devserve.py`, serves http://localhost:8642/, no-cache). F1 = canvas screenshot + note box; Enter sends, Esc closes, game input blocked while open. Saves .devnotes/<time>.png + .json (gitignored). Process with DEVNOTES (/devnotes): fix, mark processed, one commit per note. Limit: screenshot is the canvas only, not HTML panels. Committed 1cc289f.

## Code map (look here before searching; names in brackets are functions to grep)
How to search: `screens.js`, `game.js`, `index.html`, `guide.js` have short lines (21 Dec 2026): grep, then read about 60 lines around the hit. Every other .js is still packed on long lines: use `grep -oE ".{0,80}word.{0,120}"`, never plain grep or a whole read.
NEVER read whole: `avatar.js` (164,000-character data line), `real2.js`, `udisc.js`, `champ.js`, `courses.js`, `pier.js` (map numbers), `music.js` (notes), `fonts.css`.
Edited most:
- `game.js`: saves, sound, turns, throws, putts, scoring, HUD (newRound, startHole, turn, flyover, replay, go, puttTick, landed, holeDone, btns, hud)
- `screens.js`: panels, home, How to play version list, scorecard, cards, course picker, golfer and caddie pickers (pan, home, songs, card, share, cards, courses, courseList, avatar, caddie, who)
- `index.html`: all main CSS, HUD elements, the script list. `ink_theme.css`: ink look on top of it
- `guide.js`: How to play text (guide, gScene); pictures in `guide/`
Playing:
- `field.js`: bag, stats, clips, Throw Lab, touch and key input, frame loop (bag, stats, clips, labGo, frame)
- `flight.js`: disc physics, no drawing (setup, isOB, fly, puttSolve). `side.js`: side-view putt. `hazard.js`: trees and trouble
- `rules.js`: PDGA rules, mandos, caddie card (caddieCard, cadLines). `board.js`: meter board. `cams.js`: flyover and replay cameras
- `extras.js`: tips, daily hole, party powers, locker. `fun.js`: skins, tags, unlocks, lost discs, night. `quips.js`: caddie lines
Drawing:
- `scene.js`: the 3D world, wind, basket, golfer (backdrop, wxDraw, basket, disc, world). `fx.js`: landing effects
- `ink_course.js`: ink course look. `ink_assets.js`, `ink_sprites.js`, `sprites.js`: picture loading
- `avatar.js`, `avworker.js`: custom golfers. `card.js`: scorecard picture and text (cardPic, cardText). `banner.js`: scorecard banners
- `postcards.js`: course cards. `gif.js`: clip to GIF. `qr.js`: QR codes
Courses:
- Real: `courses.js` (Riverbend), `real2.js` (Oregon), `udisc.js` (from GPS), `pier.js` (Pier Park)
- Invented: `farm.js`, `isle.js`, `steel.js`, `long.js`, `beach.js`, `champ.js` (Champoeg on the Moon). `maps2.js`: their maps
Modes:
- `career.js`, `training.js` (Shot Shape), `dshape.js` (Daily Shape), `tour.js` (Weekend Tour), `duel.js`, `chal.js` (challenge links)
- `compete.js`: rankings, profiles, events, codes, putting lessons. `range.js`: Putting League. `hunt.js`, `yard.js`: disc search and dog yards
Online: `online.js` (database address), `league.js` (shared board, cleans other people's data), `live.js` (live rounds, shot clock, relief), `discord.js`
Other: `music.js`, `crash.js` (error bar). Dev only: `devchat.js`, `devserve.py`, `.claude/checks.html`
Art tools (never commit): `blender/`, `ink-drafts/`, reference images, `PLAN-graphics.md`

## Shipped in 1.46 (17 Dec 2026)
- "Those Darn Trees!" (flight.js, quips.js, field.js): the moment a live throw first hits a tree or bush, the golfer says it in the comic pop-up (bottom-left, golfer's name on top). Every tree hit, once per throw. The caddie's tree lines were removed (caddie quiet on trees). Not in replays, GIFs, practice (lab) or when watching an online player. flight.js returns `tt` (path index of the first tree hit). Not tested with a real tree hit before ship: check on phone.
- Old custom looks (avatar.js, card.js, compete.js, live.js, screens.js): `lk()` draws any old custom look as its closest ink preset (`presetOf`) mid-round, on boards, home list, profile card and scorecard (was NOTYET 16 Dec, shipped on request).

## Shipped in 1.45
- Home screen bottom row (Stats/Clips/Help/Settings): padding 6px 4px, font 14px so "Settings" fits at phone width. NOTYET on 15 Dec 2026.
- Weekend Tour leaderboard (#tbd): scroll box 345px tall (header + 10 rows), header stays on top while scrolling.
- Rankings list (#rk): scroll box 450px tall (about 6 rows) on all six tabs, so tabs + list + Home fit on a phone screen.
- How to play links (#pan.gd .lk): no bubble box (ink theme put a border + shadow on every button), plain black, full opacity. All 534 links.
- How to play pictures (shared files guide.js + guide/*.webp, NOT test-only): home.webp retaken in ink look (v1.44 home), dots moved, items 5/6 swapped to match layout, item 11 now "Stats, Clips, Help, Settings". tee.webp retaken (Career Rec round, hole 1): dots moved, 12th dot for Caddie lines, text adds Pause, tomahawk, tee stripe. drive.webp retaken (scripted 85% pull); dots and text unchanged, still match. bag.webp retaken (in-round bag, Park Job discs; old one showed Innova discs); no dots, text still matches. card.webp retaken (ink scorecard, Hoss Meadows, example scores 3/2/4/5 with 1 penalty); legend text now matches the card (two circles = eagle, two boxes = double bogey). Then 7 menu pictures retaken (setup, career, build, league, design, plastic, duel); no dots, text still matches; design caption now 'The disc designer' (no brand switch). 12 of 20 done; 8 hard ones still old (after, caddie, picnic, hunt, yard, relief, farm, party).
- In-round bag (test.html CSS): flight chart moved under the disc icon so name + description get the full width; names no longer cut off, Close fits on screen.
- Caddie card (index.html CSS): centered on screen. Commit 86109c6 had moved it back to lower left; re-fixed and shipped 21 Dec 2026 (9641aef), checked live. Also: smaller map on screens under 800px tall, Use/Throw row pinned to the card bottom, no sideways scroll. Timing: keep as is, once per hole on the tee shot (decided 15 Dec 2026).
- How to play search box #gq: cream background, black text, ink border (was dark purple #2a1f4a). Capture: Edge headless loading .claude/frame.html#<name> (gitignored; iframe 375 wide scaled 1.56, taps scripted per picture).
- banner.js (shared, NOT test-only): scorecard BANNER list now includes Dexter Park, Horning's Highland, Timber Park, Alton Baker, so their scorecards get their own banners. Not pushed.

## Waiting on you
- Token-budget keyword: answer the 5 questions (name BUDGET/FUEL, which reset to plan around, where the queue lives, when to bring it up, what each idea shows). Facts: Pro plan, no monthly refresh; a 5-hour limit and a weekly limit (resets Mondays ~22:00 UTC). On 15 Dec: 5-hour 66%, weekly 65%.
- Firebase rules: 1.43 says the Putting League score limit must allow up to 99. The rules are not in the repo, so only the console can confirm it.

## Next steps
- SHIPPED 21 Dec 2026 (71cff48), checked live: token-light layout cleanup (Otto ticket 28). Layout only, one commit each: screens.js 741662d, game.js 09ad40b, index.html 8f7f8a7, guide.js 560268e. Same 5 searches return 59% less text (15,199 to 6,187 characters; the goal was 70%, long text strings are what is left). Checked old against new at phone and desktop size: same positions, same throw result, no errors. Not checked: other modes, a real phone.
- SHIPPED 21 Dec 2026 (2ae779b), checked live: home bottom row text really 13px now (ink_theme.css forces 15px, so the rule needs `body.ink .htabs button[role=tab]`), and version notes say 5 courses at Rec (tiers hold 5, 4, 5, 4, 5; list is CTIER in career.js).
- PLAYTEST 21 Dec 2026: no errors. To watch: one Oregon backhand on Hoss Meadows hole 1 (80% power) stayed in "fly" over 14 s, the next 3 landed in 5 to 7 s. Not reproduced. Not played: tier-up, duel link, beach courses to the end, training and Daily Shape stages, Putting League slopes and +1, tree hit, a real phone.
- Confirm the 99 rule in Firebase.
- LOOK at phone size after 1.43/1.44 (about 60 script files load).

## Ideas list (21 Dec 2026, 1 and 2 done; Marc picks one, build in test)
1. DONE 21 Dec 2026 (small version): ship check page, `.claude/checks.html` (local only, gitignored, never ships). Run before every SHIP IT: `python devserve.py`, then open http://localhost:8642/.claude/checks.html. Checks home, course list, one round start. Throwaway save, online blocked. Not covered: every course, throws, scorecard, other modes.
2. DONE, shipped 21 Dec 2026: player crash note (`crash.js`, loads first in index.html). When the game breaks, a bar at the top offers Copy error (error, file:line, version, device) and Close. Once per visit; ignores offline and blocked-sound errors; nothing is sent.
3. Phone share button: phone share menu for challenge links and scorecards. Light. Most visible to players.
4. Add to home screen: own icon, opens full screen. Light.
5. Phone buzz on chains, trees, aces, with an off switch (Android; iPhone browsers mostly do not support it). Light.
- Not worth it for now: full offline play, shrinking the code, mulligans, more courses or modes, app store version.
- Also open: PLAYTEST of QA_NOTES.txt (plus a real tree hit), 8 old How to play pictures, Firebase 99 rule.

## Chain burst (2026-12-26, on `test`, approved, not shipped)
- `inkBasket` in ink_course.js: yellow ink spark lines off the basket on a make, smaller on a chain brush. Driven by the existing `shake` value; no physics change. Threshold `.2` sets how long it lasts. Ink style only; a missed putt gets none (the chains do not shake there).
