# Paper Luck economy

## Campaign timing

The target is about 5–6 hours of active play, with room for longer campaigns. The model assumes manual peeling until automation, the optional auto-upgrade order, payments above the restock price until Auto-pay and advancing to the next affordable tier when a box empties. It prioritizes permanent automation, then prize growth, speed and gem drops. Boxes stay at level 1. The player pays for replacements, falls back to affordable stock after a shortfall and spends one second per scrap sort. Dialog and background time are excluded.

Run `node tools/sim.js` to reproduce the 750 campaigns. The script seeds a 32-bit linear congruential generator with 117 and runs 50 fresh campaigns per strategy and size preference. The table gives median active minutes rounded to the nearest minute, using sorted observation 26 as in the previous version (commit 5028b31). Each run starts with 25 cards. The two bulk strategies buy the largest affordable box up to their target, prioritizing the next tier. The 25-card strategy uses the default Box runner. All campaigns reached victory.

| Strategy | Previous | 25 cards | Prefer 50 | Prefer 100 | Rebirths |
| --- | ---: | ---: | ---: | ---: | ---: |
| Recommended banks of 10, 24, 40 and 52 | 330 | 342 | 354 | 367 | 4 |
| Same, with 40 ms extra delay per pull | 355 | 374 | 377 | 390 | 4 |
| Faster manual start and 10% later rebirths | 344 | 346 | 358 | 371 | 4 |
| Slower manual start and 5% earlier rebirths | 359 | 371 | 377 | 386 | 4 |
| Longer runs banking at 13, 31 and 52 | 341 | 345 | 355 | 363 | 3 |

Royal Garden and Fortune Falls have higher unlock prices to preserve campaign length. Larger boxes cost less per card and can take longer to finish before the next upgrade. Results vary with luck, tray use, switching early and rebirth timing. For example, the recommended 25-card strategy had a 323–366 minute range between sorted observations 6 and 45.

The accelerated browser campaign used seed 217 and included extra draws for reel artwork. It reached boxes 5, 7, 9, 11 and 15 in successive runs. The victory screen recorded 39,603 pulls over 5 hours 47 minutes of modeled play.

## Box economics

All 15 themes sell 25, 50 and 100 cards. Each group of five cards contains 15 tabs distributed across cards with 2–4 strips. The groups rotate through four layouts. The card count decreases only when its last tab is opened. Resuming an unfinished box costs nothing.

The table shows 25-card prices. Subtract the restock price from the first purchase to get the one-time unlock fee for that run. Wholesale reduces the fee and standard restock price separately, rounding each up. Multiply the discounted restock price by 1, 1.9 or 3.6 according to size and round to the nearest dollar. The resulting price for 50 or 100 cards saves about 5% or 10% per card. The fee is independent of size.

Each coverage rate is the share of 10,000 simulated 25-card boxes whose gross prizes covered restocking before debt payments. The simulation uses the bank shown for each tier and no other upgrades. Mean gross is the full box payout at level 1. These figures exclude the initial unlock cost. Reaching a late tier with fewer banked gems increases the risk of a loss. Results round to one decimal place, and 100% does not guarantee a profit.

| Box | First purchase | Restock | Bank | Mean gross | Level 1 coverage | Level 5 coverage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1. Lucky Meadow | $80 | $80 | 0 | $217 | 100.0% | 100.0% |
| 2. Apple Hollow | $230 | $190 | 0 | $507 | 100.0% | 100.0% |
| 3. Pebble Bay | $800 | $270 | 0 | $671 | 100.0% | 100.0% |
| 4. Balloon Fair | $3,500 | $470 | 0 | $1,184 | 99.9% | 100.0% |
| 5. Mossy Hollow | $18,000 | $830 | 0 | $2,047 | 100.0% | 100.0% |
| 6. Maple Express | $220,000 | $1,190 | 0 | $2,364 | 93.4% | 100.0% |
| 7. Honey Hills | $650,000 | $2,730 | 0 | $4,196 | 94.3% | 100.0% |
| 8. Mirror Lake | $2,100,000 | $7,710 | 10 | $17,352 | 99.8% | 100.0% |
| 9. Starlit Camp | $12,500,000 | $11,540 | 10 | $32,178 | 79.5% | 93.3% |
| 10. Golden Grove | $36,000,000 | $85,710 | 24 | $167,629 | 99.8% | 100.0% |
| 11. Ember Peak | $95,000,000 | $179,170 | 24 | $311,089 | 92.1% | 100.0% |
| 12. Winter Moon | $380,000,000 | $1,406,250 | 40 | $2,281,539 | 95.8% | 100.0% |
| 13. Dune Oasis | $950,000,000 | $2,647,060 | 40 | $3,249,142 | 72.0% | 92.5% |
| 14. Royal Garden | $2,250,000,000 | $10,416,670 | 52 | $14,664,608 | 72.8% | 91.3% |
| 15. Fortune Falls | $4,300,000,000 | $22,368,420 | 52 | $24,934,629 | 49.4% | 78.0% |

The jump from an $18,000 unlock to $220,000 creates the first major slowdown. The recommended 10-gem rebirth multiplies subsequent payouts by roughly 3.11. Unlocks remain sequential, and paying down the loan alone never bypasses the last box.

## Formulas and safeguards

- Each row in `economy.js` gives a dollar unit, five unit prizes and five match weights per thousand. The residual probability is a miss. Each Lucky charm rank adds 25 to the first weight and each Pressed clover rank adds 12. Loaded ink adds 11 and 6 per rank to the second and third weights. Each theme then applies its own rule. The card footer enumerates every outcome in the same decision tree used for pulling. It combines equal payouts per symbol and displays the chance of each amount, including misses, rounded to two decimal places. Gem drops and box completion awards are separate.
- For a win, multiply the adjusted prize by the unit, the permanent bank multiplier, 1 + 0.25 × Bigger prizes rank, 1 + 0.12 × Golden ink rank and 1 + 0.08 × Hot streak rank × min(4, prior consecutive wins). Round to the nearest dollar. A completion bonus separately pays 0.18 × total tabs in the box × Box bonus rank × the upgraded dollar unit, rounded. Wholesale cuts 7% of unlock and restock prices per rank. Each box level adds 18, 14 and 8 to the first three weights, for four additional percentage points per level. Levels 2 through 5 cost 1, 2, 3 and 4 run tokens respectively. They reset at rebirth.
- The loan is $4,000,000,000. Token n costs a cumulative payment of 10n dollars through token 10, then round(100 × 2^((n − 10)/8)), capped at the full loan. This gives 213 possible payment tokens. Auto-pay reserves one replacement before paying up to 20% of each payout rounded down. Once the final theme unlocks it pays all spare cash. It can use the reserve for the winning payment.
- Gem probability per tab is 0.001 + 0.00005 × (box number − 1) + 0.00009 × Gem finder rank + 0.00007 × Crystal lens rank. Misses and wins both roll. The 740th pull without a drop guarantees a gem. Every banked gem grants one permanent skill point. The multiplier for n banked gems is 1.12^min(n,52) × (1 + 0.02 × max(0,n − 52)). Beyond 52, growth is linear.
- The auto-peeler has five speeds of 0.65, 1, 1.35, 1.7 and 2 pulls per second. Brass gears adds 8% per rank, capped at 2.32 pulls per second overall. Manual trays can open up to three strips. Manual pulls reset the auto timer.
- The starter budget is $80. When no tabs remain in any box and the cheapest box is unaffordable, sorting scraps pays up to $5 per click until the starter price is reached. No token purchase is required for a win. The odds of a positive return never drop to zero. `tools/rules.js` exercises each special rule, zero-cash recovery in every box, unlock ordering, the payment curve and the dry-spell guarantees.
