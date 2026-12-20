# Paper Luck economy

## Campaign timing

The balance target is 300–360 minutes of active play. The model assumes manual peeling until automation, reinvestment using the optional auto-upgrade order, payments of cash above the restock price until Auto-pay, and moving up on the next affordable refill. It prioritizes permanent automation, then prize growth, speed and gem drops. The model leaves individual boxes at level 1. It pays for replacement stock, falls back to the best affordable theme after a shortfall, and allows one second per scrap sort. Dialog and background time are excluded. Real players can finish faster with intensive tray use or take longer with delayed purchases or different rebirth timing.

Run `node tools/sim.js` for the reproducible Monte Carlo test. The script seeds a 32-bit linear congruential generator with 117 and models 50 fresh campaigns per strategy. The table shows minutes rounded to the nearest minute. The outside columns use sorted observations 6 and 45.

| Strategy | Low | Median | High | Rebirths |
| --- | ---: | ---: | ---: | ---: |
| Recommended cumulative banks of 10, 24, 40 and 52 | 310 | 330 | 350 | 4 |
| Same, with 40 ms extra delay per pull | 328 | 355 | 372 | 4 |
| Faster manual start and 10% later rebirths | 316 | 344 | 362 | 4 |
| Slower manual start and 5% earlier rebirths | 339 | 359 | 385 | 4 |
| Longer runs banking at 13, 31 and 52 | 319 | 341 | 358 | 3 |

The representative accelerated browser campaign used seed 217 and included the extra draws for reel artwork. It reached boxes 5, 7, 9, 10 and 15 in successive runs. The victory screen recorded 35,759 pulls over 5 hours 15 minutes of modeled play. These simulations estimate pacing and cannot guarantee an individual finish time.

## Box economics

The first purchase of a theme includes one batch and unlocks that theme for the run. Each replacement costs the restock price. Resuming an unfinished box costs nothing.

Each coverage rate is the share of 10,000 simulated full boxes at that level whose gross prizes covered the restock price before debt payments. The simulation uses the bank shown for each tier and no other upgrades. The mean is the full box payout at level 1. These figures exclude the initial unlock cost. The prices are fixed, so reaching a late tier with fewer banked gems increases the risk of a loss. Results round to one decimal place, and 100% does not guarantee a profit.

| Box | First purchase | Tabs | Restock | Bank | Mean gross | Level 1 coverage | Level 5 coverage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1. Lucky Meadow | $30 | 30 | $30 | 0 | $87 | 99.6% | 100.0% |
| 2. Apple Hollow | $120 | 36 | $90 | 0 | $243 | 99.0% | 100.0% |
| 3. Pebble Bay | $800 | 42 | $150 | 0 | $375 | 99.8% | 100.0% |
| 4. Balloon Fair | $3,500 | 48 | $300 | 0 | $759 | 99.1% | 100.0% |
| 5. Mossy Hollow | $18,000 | 54 | $600 | 0 | $1,473 | 100.0% | 100.0% |
| 6. Maple Express | $220,000 | 60 | $950 | 0 | $1,938 | 93.8% | 99.9% |
| 7. Honey Hills | $650,000 | 66 | $2,400 | 0 | $3,691 | 92.5% | 100.0% |
| 8. Mirror Lake | $2,100,000 | 72 | $7,400 | 10 | $16,754 | 99.8% | 100.0% |
| 9. Starlit Camp | $12,500,000 | 78 | $12,000 | 10 | $33,802 | 81.2% | 93.9% |
| 10. Golden Grove | $36,000,000 | 84 | $96,000 | 24 | $188,210 | 99.9% | 100.0% |
| 11. Ember Peak | $95,000,000 | 90 | $215,000 | 24 | $374,589 | 94.4% | 100.0% |
| 12. Winter Moon | $380,000,000 | 96 | $1,800,000 | 40 | $2,917,872 | 97.7% | 100.0% |
| 13. Dune Oasis | $950,000,000 | 102 | $3,600,000 | 40 | $4,394,075 | 77.3% | 95.9% |
| 14. Royal Garden | $1,900,000,000 | 108 | $15,000,000 | 52 | $21,159,747 | 80.2% | 95.8% |
| 15. Fortune Falls | $3,700,000,000 | 114 | $34,000,000 | 52 | $37,775,851 | 51.6% | 85.3% |

The jump from an $18,000 unlock to $220,000 creates the first major slowdown. The recommended 10-gem rebirth multiplies subsequent payouts by roughly 3.11. Unlocks remain sequential, and paying down the loan alone never bypasses the last box.

## Formulas and safeguards

- Each row in `economy.js` gives a dollar unit, five unit prizes and five match weights per thousand. The residual probability is a miss. Each Lucky charm rank adds 25 to the first weight and each Pressed clover rank adds 12. Loaded ink adds 11 and 6 per rank to the second and third weights. Each theme then applies its own rule.
- For a win, multiply the adjusted prize by the unit, the permanent bank multiplier, 1 + 0.25 × Bigger prizes rank, 1 + 0.12 × Golden ink rank and 1 + 0.08 × Hot streak rank × min(4, prior consecutive wins). Round to the nearest dollar. A refill bonus separately pays 0.18 × box size × Box bonus rank × the upgraded dollar unit, rounded. Wholesale cuts 7% of unlock and restock prices per rank. Each box level adds 18, 14 and 8 to the first three weights, for four additional percentage points per level. Levels 2 through 5 cost 1, 2, 3 and 4 run tokens respectively. They reset at rebirth.
- The loan is $4,000,000,000. Token n costs a cumulative payment of 10n dollars through token 10, then round(100 × 2^((n − 10)/8)), capped at the full loan. This gives 213 possible payment tokens. Auto-pay reserves one replacement before paying up to 20% of each payout rounded down. Once the final theme unlocks it pays all spare cash. It can use the reserve for the winning payment.
- Gem probability per tab is 0.001 + 0.00005 × (box number − 1) + 0.00009 × Gem finder rank + 0.00007 × Crystal lens rank. Misses and wins both roll. The 740th pull without a drop guarantees a gem. Every banked gem grants one permanent skill point. The multiplier for n banked gems is 1.12^min(n,52) × (1 + 0.02 × max(0,n − 52)). Beyond 52, growth is linear.
- The auto-peeler has five speeds of 0.65, 1, 1.35, 1.7 and 2 pulls per second. Brass gears adds 8% per rank, capped at 2.32 pulls per second overall. Manual trays can open up to three strips. Manual pulls reset the auto timer.
- The starter budget is $30. When no tabs remain in any box and the cheapest box is unaffordable, sorting scraps pays up to $5 per click until the starter price is reached. No token purchase is required for a win. The odds of a positive return never drop to zero. `tools/rules.js` exercises each special rule, zero-cash recovery in every box, unlock ordering, the payment curve and the dry-spell guarantees.
