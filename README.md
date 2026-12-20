# Paper Luck

A solo incremental game about peeling illustrated paper tickets to escape a $4 billion debt.

## Play

Open `index.html` in a modern browser. The source folder runs directly. The single-file edition in `dist/index.html` contains the same game with all scripts, styles and artwork embedded. Neither edition needs a server, internet connection or installation.

- Spend your starting $30 on Lucky Meadow. Drag right across a strip with a mouse or finger. Match three symbols on a strip to win. Keyboard players can focus a strip with Tab and press Enter or Space.
- Tap the information button beside the prize row to see probabilities and the current box rule. Each new theme includes its first box. Buy replacements when you run out. Switching back to a partly used box keeps the remaining tabs.
- Tap the level under the ticket to spend run tokens on that theme. Each level adds four percentage points to its base match chance until rebirth. Box runner buys the next tier if affordable or pays to restock the current one. With no tabs and too little cash for Lucky Meadow, sort scraps to earn up to $5 at a time.
- Choose Pay debt, select a preset or enter a whole-dollar amount, then confirm. The preview shows your cash balance and new run tokens. Auto-pay keeps enough cash for one replacement unless it can finish the game. Try saving your first three for the auto-peeler. The switches below the ticket let you pause automation or turn on optional auto-upgrades. Pay manually until you have Auto-pay.
- Rebirth banks your gems, multiplies future prizes and awards permanent skill points. A good first target is 10 gems. Clockwork helper and Standing orders let you start new runs with automation.
- Finish one full box of Fortune Falls and pay all debt in the same run. Both conditions are required. Endless Mode continues your save and retains your first victory stats.
- The game pauses while a dialog is open or the tab is hidden. There is no offline income. Sound starts on interaction. The speaker toggles mute and Settings controls volume.

## Saves

Progress autosaves every four seconds and on page hide, using localStorage under `paperluck-v1`. Older saves keep any remaining tabs in unlocked boxes and start each theme at level 1. Storage depends on the browser, origin, file path and privacy settings. Use Settings → Export before moving files, switching devices or clearing browser data. Import asks for confirmation before replacing the active save. Hard reset also requires confirmation.

## Publish to itch.io

Upload `Paper-Luck-itch.zip` as an HTML game and enable browser play. The ZIP contains one file named `index.html` at the root. A 1280 × 800 embed with fullscreen enabled works well. The layout also adapts to smaller screens. The upload uses no third-party fonts, scripts, analytics, audio or images.

## Development

Edit the files beside this README. Art and sound are generated in `art.js` and `sound.js`. The simulation and game share `economy.js`. The browser controller and save handling live in `game.js`.

Press Ctrl+Shift+D with dialogs closed for speed, cash, tokens and final-box tools. Accelerated time needs an active auto-peeler to advance pulls. Above 4× the game skips individual reveal animations and sounds. Debug rewards affect the current save, so export first.

Optional development commands from the project root require Node.js. Packaging also uses zip.

```sh
node tools/rules.js
node tools/sim.js
node tools/pack.js
zip -j Paper-Luck-itch.zip dist/index.html
```

The browser tests use Playwright as a development tool. Install its Firefox browser for `node tools/offline.js`. For Chromium, serve the project with `python3 -m http.server 3617 --bind 127.0.0.1` and run `node tools/playtest.js` in a second shell. Set CHROME to the browser executable if it differs from /usr/bin/chromium. The playtest runs an accelerated seeded campaign using the real reward and purchase functions. See [BALANCE.md](BALANCE.md) for the pacing model.
