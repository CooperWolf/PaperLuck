# Paper Luck economy

## Campaign timing

The target is about 5–6 hours of active play, with room for longer campaigns. The model assumes manual peeling until automation, the optional auto-upgrade order, payments above the restock price until Auto-pay and advancing to the next affordable tier when a box empties. It prioritizes permanent automation, then prize growth, speed and gem drops. Boxes stay at level 1. The player pays for replacements, falls back to affordable stock after a shortfall and allows one second to claim a free card plus normal peeling time when there is no affordable stock. Dialog and background time are excluded.

Run `node tools/sim.js` to reproduce the 750 campaigns. The script seeds a 32-bit linear congruential generator with 117 and runs 50 fresh campaigns per strategy and size preference. The table gives median active minutes rounded to the nearest minute, using sorted observation 26 as in the previous version. Each size column compares the previous automation (commit 4353c13) with simultaneous peeling and Instant open. Each run starts with 25 cards. The bulk strategies use the Box runner preference with smaller sizes allowed. Both prioritize the next tier. The 25-card strategy never buys larger boxes. All campaigns reached victory.

| Strategy | 25 cards | Prefer 50 | Prefer 100 | Rebirths |
| --- | ---: | ---: | ---: | ---: |
| Recommended banks of 10, 24, 40 and 52 | 355 → 364 | 357 → 367 | 369 → 388 | 4 |
| Same, with 40 ms extra delay per pull | 379 → 395 | 388 → 390 | 393 → 406 | 4 |
| Faster manual start and 10% later rebirths | 364 → 361 | 360 → 369 | 368 → 377 | 4 |
| Slower manual start and 5% earlier rebirths | 381 → 396 | 390 → 401 | 401 → 415 | 4 |
| Longer runs banking at 13, 31 and 52 | 360 → 363 | 358 → 365 | 367 → 376 | 3 |

The 25-card fast-start sample came out slightly faster. A follow-up with 300 matching seeds (117 + 101 × trial number, starting at zero) put the median at 358 minutes before the update and 362 minutes after. Individual results vary with luck and player choices.

The accelerated browser campaign used seed 217 and included extra draws for the reel artwork. It reached boxes 5, 7, 8, 11 and 15 in successive runs. The victory screen recorded 43,318 pulls over about 6 hours 15 minutes of modeled play.

## Automation

The auto-peeler loads up to one, two or three strips per cycle, depending on Wide tray rank. It only loads strips still covered on the current card. It resolves the payouts in order, including per-tab odds changes, upgrade purchases and gem rolls. An upgrade bought during a batch affects the timing of the next batch.

A cycle costs 0.86, 1.48 or 1.96 time units for one, two or three tabs plus 0.14 units to tear them together. Instant open removes that last step. Divide the total by the auto-peeler rank speed (0.65, 0.85, 1.05, 1.28 or 1.50) and by 1 + 0.08 × Brass gears rank to get seconds. For example, a four-tab card at maximum tray width needs one three-tab cycle and one single-tab cycle. Wide tray costs 5 and 10 tokens. Instant open costs 9. Auto-upgrade includes both.

The runner switch defaults to on when unlocked. Repeat mode uses the previous size for the current theme and 25 for a new theme. A fixed size applies to both. Smaller purchases are opt-in. With them enabled a 100-card order can fall back to 50 and then 25 without changing the fixed preference. On the highest tier the next theme gets the first attempt at every permitted size. Other tiers repeat their own theme. No automatic purchase crosses a card boundary early or buys a free ticket.

## Box economics

All 15 themes sell 25, 50 and 100 cards. Every card has the number of tabs listed for its theme, regardless of the box size. Restock prices scale with the number of tabs. The card count decreases only when its last tab is opened. Resuming an unfinished box costs nothing.

Unlocking costs only the fee and leaves the current cards in place. Buying the first box in a theme advances progression to the next unlock. Access lasts until rebirth. Box runner checks the fee and stock cost together before spending anything automatically. All 750 seeded campaign results matched the previous build when using the same purchasing decisions.

Each Wholesale rank cuts the fee and the 25-card price by 7%, rounding each up separately. Multiply the adjusted 25-card price by 1.9 for 50 cards or 3.6 for 100 and round to the nearest dollar. This gives 5% or 10% savings per card before rounding. For Balloon Fair, the previous $5,138 total was a $2,870 fee plus $2,268 for 100 cards. Every subsequent 100-card box costs the same $2,268 before upgrades.

| Theme | Unlock per run | 25 cards | 50 cards | 100 cards |
| --- | ---: | ---: | ---: | ---: |
| 1. Lucky Meadow | $0 | $80 | $152 | $288 |
| 2. Apple Hollow | $100 | $130 | $247 | $468 |
| 3. Pebble Bay | $620 | $180 | $342 | $648 |
| 4. Balloon Fair | $2,870 | $630 | $1,197 | $2,268 |
| 5. Mossy Hollow | $17,170 | $830 | $1,577 | $2,988 |
| 6. Maple Express | $218,410 | $1,590 | $3,021 | $5,724 |
| 7. Honey Hills | $647,270 | $2,730 | $5,187 | $9,828 |
| 8. Mirror Lake | $2,094,860 | $5,140 | $9,766 | $18,504 |
| 9. Starlit Camp | $12,484,610 | $15,390 | $29,241 | $55,404 |
| 10. Golden Grove | $35,914,290 | $85,710 | $162,849 | $308,556 |
| 11. Ember Peak | $94,761,110 | $238,890 | $453,891 | $860,004 |
| 12. Winter Moon | $378,593,750 | $1,406,250 | $2,671,875 | $5,062,500 |
| 13. Dune Oasis | $946,470,590 | $3,529,410 | $6,705,879 | $12,705,876 |
| 14. Royal Garden | $2,486,111,110 | $13,888,890 | $26,388,891 | $50,000,004 |
| 15. Fortune Falls | $5,070,175,440 | $29,824,560 | $56,666,664 | $107,368,416 |

### Payouts by size

Coverage measures how often prizes pay for another box of the same size before debt payments. It excludes the one-time fee. Each combination uses 10,000 simulated boxes, the bank shown and no upgrades except the specified box level. All columns use level 1 unless marked. A rounded 100% does not guarantee a profit. Smaller banks increase the risk of a loss.

| Theme | Tabs per card | Bank | Mean gross, 25 | Coverage, 25 | Coverage, 25 at level 5 | Mean gross, 50 | Coverage, 50 | Mean gross, 100 | Coverage, 100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1. Lucky Meadow | 3 | 0 | $217 | 100.0% | 100.0% | $434 | 100.0% | $868 | 100.0% |
| 2. Apple Hollow | 2 | 0 | $338 | 99.6% | 100.0% | $675 | 100.0% | $1,350 | 100.0% |
| 3. Pebble Bay | 2 | 0 | $449 | 99.9% | 100.0% | $892 | 100.0% | $1,787 | 100.0% |
| 4. Balloon Fair | 4 | 0 | $1,576 | 100.0% | 100.0% | $3,152 | 100.0% | $6,321 | 100.0% |
| 5. Mossy Hollow | 3 | 0 | $2,053 | 100.0% | 100.0% | $4,096 | 100.0% | $8,201 | 100.0% |
| 6. Maple Express | 4 | 0 | $3,319 | 99.0% | 100.0% | $6,636 | 100.0% | $13,296 | 100.0% |
| 7. Honey Hills | 3 | 0 | $4,175 | 93.5% | 99.9% | $8,400 | 99.4% | $16,805 | 100.0% |
| 8. Mirror Lake | 2 | 10 | $11,593 | 98.8% | 100.0% | $23,268 | 100.0% | $46,630 | 100.0% |
| 9. Starlit Camp | 4 | 10 | $43,414 | 86.8% | 96.7% | $86,426 | 97.7% | $172,579 | 99.9% |
| 10. Golden Grove | 3 | 24 | $167,817 | 99.8% | 100.0% | $336,328 | 100.0% | $671,044 | 100.0% |
| 11. Ember Peak | 4 | 24 | $413,668 | 95.6% | 100.0% | $827,144 | 99.6% | $1,659,639 | 100.0% |
| 12. Winter Moon | 3 | 40 | $2,276,428 | 95.7% | 100.0% | $4,564,042 | 99.7% | $9,096,020 | 100.0% |
| 13. Dune Oasis | 4 | 40 | $4,330,712 | 78.2% | 95.8% | $8,650,588 | 93.9% | $17,262,866 | 99.7% |
| 14. Royal Garden | 4 | 52 | $19,539,506 | 77.8% | 95.0% | $39,373,458 | 92.9% | $78,464,593 | 99.3% |
| 15. Fortune Falls | 4 | 52 | $32,964,253 | 50.4% | 82.7% | $66,247,811 | 64.0% | $132,894,782 | 82.8% |

The jump from a $17,170 unlock to $218,410 creates the first major slowdown. The recommended 10-gem rebirth multiplies subsequent payouts by roughly 3.11. Unlocks remain sequential, and paying down the loan alone never bypasses the last box.

## Formulas and safeguards

- Each row in `economy.js` gives a dollar unit, five unit prizes and five match weights per thousand. The residual probability is a miss. Each Lucky charm rank adds 25 to the first weight and each Pressed clover rank adds 12. Loaded ink adds 11 and 6 per rank to the second and third weights. Each theme then applies its own rule. The card footer enumerates every outcome in the same decision tree used for pulling. It combines equal payouts per symbol and displays the chance of each amount, including misses, rounded to two decimal places. Gem drops and box completion awards are separate.
- For a win, multiply the adjusted prize by the unit, the permanent bank multiplier, 1 + 0.25 × Bigger prizes rank, 1 + 0.12 × Golden ink rank and 1 + 0.08 × Hot streak rank × min(4, prior consecutive wins). Round to the nearest dollar. A completion bonus separately pays 0.18 × total tabs in the box × Box bonus rank × the upgraded dollar unit, rounded. Wholesale cuts 7% of unlock and restock prices per rank. Each box level adds 18, 14 and 8 to the first three weights, for four additional percentage points per level. Levels 2 through 5 cost 1, 2, 3 and 4 run tokens respectively. They reset at rebirth.
- The loan is $4,000,000,000. Token n costs a cumulative payment of 10n dollars through token 10, then round(100 × 2^((n − 10)/8)), capped at the full loan. This gives 213 possible payment tokens. Auto-pay reserves one replacement at the runner’s target size (the last size purchased if the runner is off) before paying up to 20% of each payout rounded down. After the first Fortune Falls box purchase it pays all spare cash. It can use the reserve for the winning payment.
- Gem probability per tab is 0.001 + 0.00005 × (box number − 1) + 0.00009 × Gem finder rank + 0.00007 × Crystal lens rank. Misses and wins both roll. The 740th pull without a drop guarantees a gem. Every banked gem grants one permanent skill point. The multiplier for n banked gems is 1.12^min(n,52) × (1 + 0.02 × max(0,n − 52)). Beyond 52, growth is linear.
- The starter budget is $80. Gutter Luck is always free between cards. It can restore the starter budget in at most 80 cards. No token purchase is required for a win. The odds of a positive return never drop to zero. `tools/rules.js` exercises each special rule, zero-cash recovery in every box, unlock ordering, the payment curve and the dry-spell guarantees.

## Gutter Luck

Free singles have two tabs and never count as a campaign tier or a box clear. Each card must be claimed separately. Each tab pays $1, $2, $3, $4 or $5 with respective probabilities of 40%, 20%, 8%, 4% and 1%. The remaining 27% is a miss. After a first-tab miss, the second tab transfers its entire miss probability to $1. A card therefore pays at least $1 and at most $10. Mean payout is 2 × $1.25 + 0.27² × $1 = $2.5729.

Free prizes are fixed. Paid theme levels, pity counters, streaks, multipliers, completion bonuses, Box runner and Auto-pay do not affect them. Free pulls count toward lifetime stats and use the starter gem rate, gem upgrades and the same dry-spell guarantee. The separate 10,000-run recovery simulation starts at $0 with seed 19. It took a median 31 singles to reach $80, with the 10th and 90th percentiles at 28 and 36.
