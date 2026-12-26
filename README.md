# Tamil Christmas Game Show — Final Edition
An original bilingual Tamil–English game show for two mixed-generation family teams.

## Play on your Mac
**Easiest:** open Tamil_Christmas_Game_Show_Final.html directly in Safari or Chrome.
It is a self-contained offline page (no server, internet, account, or installation).

**Localhost development alternative:** unzip the archive, open Terminal, and run:
    cd ~/Downloads/tamil-christmas-final
    python3 -m http.server 8000 --bind 127.0.0.1 --directory public
Open http://localhost:8000/ in Safari or Chrome. Stop with Control-C.
If extracted somewhere else, change the cd path to the correct folder.

## Before guests arrive
1. Connect the projector or screen share, then open the game.
2. Click Start. Music begins after the first host interaction (browser autoplay rules).
3. Open Settings and test correct/incorrect sounds. Adjust music and effects separately.
4. Confirm Tamil text, images, timer and controls are legible at the required distance.
5. Choose Restart game if any earlier local progress was restored. This erases the current game, so export a backup first if needed.
6. Start the game and use Full screen. The starting team draw is independently fair (50/50).

## Hosting
- Choose 4 core questions per round; play the remaining optional pair if time permits.
- Select a difficulty tile, and press Start to begin the timer after everyone has read the question.
- Mark verbal answers Correct or Incorrect. First incorrect attempt does not reset the timer.
- Two incorrect attempts or expiry trigger a 30-second Open Steal; the opponent gets one attempt for half points.
- A completed regular question automatically reveals its answer. Skip awards zero; the host can reveal a skipped answer manually.
- Pause/Resume controls the timer. Undo corrects an accidental action and pauses the restored timer.
- Teams rotate after each question, even after an Open Steal; no deductions.
- Finale: both teams work on five clues, 120 seconds, 100 points per correct clue per team. Collect verbal answers, mark scores, reveal, then confirm.
- If cumulative scores tie, use the separate 30-second sudden-death challenge. The reserve question handles simultaneous answers, and extension is available if unresolved.
- The private host answer key is outside the public folder. Do not project it.

## Recovery and audio
Settings permits score adjustments, backup export/import, restart, effects mute/volume, and independent soundtrack mute/volume/pause.
A reload restores valid saved progress with the timer paused. Local storage can be restricted for local files; export a backup if recovery matters.
The supplied soundtrack loops offline, with the default setting at 20%. Active questions use 45% of that setting, the draw is silent, and the winner stage uses 150% (capped at 100%). Answer sound effects duck the soundtrack.
The original uploaded WAV was preserved; the game uses a smaller encoded copy. Correct and incorrect effects are the approved dramatic and Goofy Blow Fail sounds.

## Development
- public/index.html — screen shell
- public/css/ — stage design, bundled fonts (Noto Sans, Noto Sans Tamil, Space Grotesk)
- public/js/bank.js — bilingual question bank
- public/js/engine.js — gameplay, timer, scoring, audio, recovery
- public/js/assets.js and audio-assets.js — offline asset mappings
- public/assets/ — images, sound, fonts and credits
- tests/state-tests.cjs — Node.js mocked-DOM regression suite
- build_standalone.py — builds the one-file HTML in the parent folder

Image credits are provided in Settings and public/assets/IMAGE_CREDITS.txt. Only the specified humorous object scenes use generated images.
Automated state tests and offline asset/packaging checks passed. Physical projector, browser rendering, and speaker playback must be verified on the hosting laptop before guests arrive.
