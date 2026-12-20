# Paper Luck economy

## Campaign timing

The balance target is 300–360 minutes of active play. The model assumes manual peeling until automation, reinvestment using the optional auto-upgrade order, payments of all cash until Auto-pay, and moving up on the next affordable refill. It prioritizes permanent automation, then prize growth, speed and gem drops. Dialog and background time are excluded. Real players can finish faster with intensive tray use or take longer with delayed purchases or different rebirth timing.

Run `node tools/sim.js` for the reproducible Monte Carlo test. The script seeds a 32-bit linear congruential generator with 117 and models 50 fresh campaigns per strategy. The table shows minutes rounded to the nearest minute. The outside columns use sorted observations 6 and 45.

| Strategy | Low | Median | High | Rebirths |
| --- | ---: | ---: | ---: | ---: |
| Recommended cumulative banks of 10, 24, 40 and 52 | 308 | 332 | 354 | 4 |
| Same, with 40 ms extra delay per pull | 322 | 349 | 371 | 4 |
| Faster manual start and 10% later rebirths | 315 | 340 | 361 | 4 |
| Slower manual start and 5% earlier rebirths | 322 | 345 | 364 | 4 |
| Longer runs banking at 13, 31 and 52 | 307 | 340 | 354 | 3 |

The representative accelerated browser campaign used seed 217 and included the extra draws for reel artwork. It reached boxes 5, 7, 9, 11 and 15 in successive runs. The victory screen recorded 36,695 pulls over 5 hours 24 minutes of modeled play. These simulations estimate pacing and cannot guarantee an individual finish time.

## Box economics

The table uses 100,000 seeded pulls per tier, including each special rule, without upgrades or prestige. A box's expected gross prize total equals its number of tabs times the estimated mean pull. Unlock costs apply once per run. Replaying an unlocked box always costs zero.

| Box | Unlock | Tabs | Mean pull | Mean full box |
| --- | ---: | ---: | ---: | ---: |
| 1. Lucky Meadow | $0 | 30 | $2.88 | $86.49 |
| 2. Apple Hollow | $120 | 36 | $6.8 | $244.87 |
| 3. Pebble Bay | $800 | 42 | $8.84 | $371.34 |
| 4. Balloon Fair | $3,500 | 48 | $15.67 | $752.36 |
| 5. Mossy Hollow | $18,000 | 54 | $27.43 | $1,481.36 |
| 6. Maple Express | $220,000 | 60 | $31.82 | $1,909.07 |
| 7. Honey Hills | $650,000 | 66 | $55.78 | $3,681.33 |
| 8. Mirror Lake | $2,100,000 | 72 | $75.25 | $5,418.13 |
| 9. Starlit Camp | $12,500,000 | 78 | $138.44 | $10,798.15 |
| 10. Golden Grove | $36,000,000 | 84 | $148.31 | $12,457.9 |
| 11. Ember Peak | $95,000,000 | 90 | $270.08 | $24,306.81 |
| 12. Winter Moon | $380,000,000 | 96 | $324.01 | $31,105.22 |
| 13. Dune Oasis | $950,000,000 | 102 | $454.91 | $46,400.72 |
| 14. Royal Garden | $2,100,000,000 | 108 | $541.47 | $58,479.15 |
| 15. Fortune Falls | $4,200,000,000 | 114 | $932.24 | $106,275.82 |

The jump from an $18,000 unlock to $220,000 creates the first major slowdown. The recommended 10-gem rebirth multiplies subsequent payouts by roughly 3.11. Unlocks remain sequential, and paying down the loan alone never bypasses the last box.

## Formulas and safeguards

- Each row in `economy.js` gives a dollar unit, five unit prizes and five match weights per thousand. The residual probability is a miss. Each Lucky charm rank adds 25 to the first weight and each Pressed clover rank adds 12. Loaded ink adds 11 and 6 per rank to the second and third weights. Each theme then applies its own rule.
- For a win, multiply the adjusted prize by the unit, the permanent bank multiplier, 1 + 0.25 × Bigger prizes rank, 1 + 0.12 × Golden ink rank and 1 + 0.08 × Hot streak rank × min(4, prior consecutive wins). Round to the nearest dollar. A refill bonus separately pays 0.18 × box size × Box bonus rank × the upgraded dollar unit, rounded. Wholesale cuts 7% of the original unlock price per rank.
- The loan is $4,000,000,000. Token n costs a cumulative payment of 10n dollars through token 10, then round(100 × 2^((n − 10)/8)), capped at the full loan. This gives 213 possible payment tokens. Auto-pay sends 20% of each payout rounded down, then all available cash once the final box unlocks.
- Gem probability per tab is 0.001 + 0.00005 × (box number − 1) + 0.00009 × Gem finder rank + 0.00007 × Crystal lens rank. Misses and wins both roll. The 740th pull without a drop guarantees a gem. Every banked gem grants one permanent skill point. The multiplier for n banked gems is 1.12^min(n,52) × (1 + 0.02 × max(0,n − 52)). Beyond 52, growth is linear.
- The auto-peeler has five speeds of 0.65, 1, 1.35, 1.7 and 2 pulls per second. Brass gears adds 8% per rank, capped at 2.32 pulls per second overall. Manual trays can open up to three strips. Manual pulls reset the auto timer.
- Pulls and refills require no money, tokens or energy. Paying everything cannot strand a player. No token purchase is required for a win. The odds of a positive return never drop to zero. `tools/rules.js` exercises each special rule, zero-cash recovery in every box, unlock ordering, the payment curve and the dry-spell guarantees.
