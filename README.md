# Paper Luck

A solo incremental game about peeling illustrated paper tickets to escape a $4 billion debt.

## Play

Open `index.html` in a modern browser. The source folder runs directly. The single-file edition in `dist/index.html` contains the same game with all scripts, styles and artwork embedded. Neither edition needs a server, internet connection or installation.

- Spend your starting $80 on 25 Lucky Meadow cards. Drag right across a strip with a mouse or finger. Match three symbols on a strip to win. Keyboard players can focus a strip with Tab and press Enter or Space.
- Every theme has a fixed layout of 2, 3 or 4 tabs per card across all three box sizes. The shop shows the layout before you buy. Peel every tab on a card to advance. The counter includes the card in your hand. You can switch boxes between cards and resume for free. Reloading keeps your open strips in place.
- The bottom of the card shows each payout and the chance of winning nothing on the next strip. The odds update as you play. Tap the information button for exact dollar amounts and the current box rule.
- In **Boxes**, choose **Unlock** to pay just the theme fee once per run. Lucky Meadow starts unlocked. Your current cards stay in place. The shop shows prices for 25, 50 and 100 cards. Choose one to buy, or close the shop and return later. Finish a partially peeled card before switching. Buying a box makes the next theme available to unlock.
- Balloon Fair costs $2,870 to unlock before Wholesale. Each box then costs $630 for 25 cards, $1,197 for 50 (5% off) or $2,268 for 100 (10% off). The discounts apply to cards only.
- Tap the level under the ticket to spend run tokens on that theme. Each level adds four percentage points to its base match chance until rebirth.
- Wide tray opens up to two or three tabs at once by hand or with the auto-peeler. It stops at the end of each card. Instant open lets you tap and removes the auto-peeler’s tear delay. The displayed tabs per second accounts for partial batches on the current theme.
- After unlocking **Box runner**, use the **On/Off** switch under the card. The gear and the purchased upgrade row open its settings. Switching it on takes effect at the next box completion. You can still buy any size manually.
- **Repeat** uses the last size purchased for the current theme and 25 cards for a new theme. Choosing **25**, **50** or **100** sets a preferred size for both. **Allow smaller boxes** tries less expensive sizes in descending order. At the highest tier you have played, the runner checks the next theme first, then the current one. It only spends a new unlock fee if it can also buy a box, and skips the fee if you already paid it. It stops if nothing qualifies.
- The runner switch, preferred size and fallback choice persist across saves and rebirths. You still need Box runner each run, either through run tokens or Standing orders. If the runner is off, or set to a larger size you can’t afford with smaller boxes disabled, buy the first box manually.
- Choose **Free card** at checkout or in Boxes between cards. Gutter Luck is a loose, two-tab ticket. It costs nothing and pays $1–$10, even with no upgrades. If your first tab misses, your second is a guaranteed win. The auto-peeler can finish a ticket, but you claim each new one yourself. Your paid stock stays in place and Auto-pay leaves these winnings in cash.
- Choose Pay debt, select a preset or enter a whole-dollar amount, then confirm. The preview shows your cash balance and new run tokens. Auto-pay reserves the selected refill cost when the runner is enabled, or the current box size when it is off. The winning payment can use the reserve. Try saving your first three for the auto-peeler. The switches below the ticket let you pause automation or turn on optional auto-upgrades. Pay manually until you have Auto-pay.
- Rebirth banks your gems, multiplies future prizes and awards permanent skill points. A good first target is 10 gems. Clockwork helper and Standing orders let you start new runs with automation.
- Finish one full box of Fortune Falls and pay all debt in the same run. Both conditions are required. Endless Mode continues your save and retains your first victory stats.
- The game pauses while a dialog is open or the tab is hidden. There is no offline income. Sound starts on interaction. The speaker toggles mute and Settings controls volume.

## Saves

Progress autosaves every four seconds and on page hide, using localStorage under `paperluck-v1`. When you load a save from before fixed layouts, the game regroups remaining stock into three-tab cards. This can change the visible card count or the positions of opened strips. The number of unpeeled tabs, winnings and levels stay intact. A strip with no saved symbols reads “Already peeled”. New purchases use the theme’s layout. Storage depends on the browser, origin, file path and privacy settings. Use Settings → Export before moving files, switching devices or clearing browser data. Import asks for confirmation before replacing the active save. Hard reset also requires confirmation.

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
