# Operatives Number Check

Numbers in `src/data/operatives.json`. Pages are printed numbers (PDF page minus 1). Each page was rendered at 110 dpi with PyMuPDF and the image read in this session. Derived values were calculated from checked inputs and are marked "derived".

| Value | Where in the JSON | Page | Checked Against Image |
|---|---|---|---|
| Initiative 4 | baseProfile.stats, profileStats Initiative | 21 | yes |
| Speed 5” | baseProfile.stats, profileStats Speed | 21 | yes |
| Combat 5 | baseProfile.stats, profileStats Combat Skill | 21 | yes |
| Toughn. 4 | baseProfile.stats, profileStats Toughness | 21 | yes |
| Morale 5 | baseProfile.stats, profileStats Morale | 21 | yes |
| Will — | baseProfile.stats | 21 | yes |
| Armor 1 | baseProfile.stats | 21 | yes |
| Will 4 for XCOM Operatives | baseProfile.versusWill, classes will | 206 | yes |
| Will 5 for Psi Operatives | baseProfile.versusWill, Psi Operative | 206 | yes |
| Squaddie 10 points | ranks squaddie | 205 | yes |
| Corporal 12 points | ranks corporal | 205 | yes |
| Sergeant 14 points | ranks sergeant | 205 | yes |
| Lieutenant* 16 points | ranks lieutenant | 205 | yes |
| Captain* 20 points | ranks captain | 205 | yes |
| Gene Modded +2 points | upgradeCosts, Gene Modded | 205 | yes |
| MEC Trooper +10 points | upgradeCosts, MEC Trooper | 205 | yes |
| Psi Operative* +10 points | upgradeCosts, Psi Operative | 205 | yes |
| Squaddie: Promotion 6+, Range 6”, Morale +1, Cap 6 | ranks squaddie | 179 | yes |
| Corporal: Promotion 7+, Range 6”, Morale +1, Cap 6, Initiative +1 | ranks corporal | 179 | yes |
| Sergeant: Promotion 7+, Range 8”, Morale +1, Cap 6 | ranks sergeant | 179 | yes |
| Lieutenant: Promotion 8+, Range 10”, Morale +1, Cap 7, Initiative +1 | ranks lieutenant | 179 | yes |
| Captain: Promotion 9+, Range 10”, Morale +2, Cap 7 | ranks captain | 179 | yes |
| Major: Promotion 10, Range 10”, Morale +2, Cap 7 | ranksNotInVersus | 179 | yes |
| Colonel: Promotion –, Range 12”, Morale +2, Cap 8, Initiative +1 | ranksNotInVersus | 179 | yes |
| Rank stats Initiative 4, 5, 5, 6, 6 (Squaddie to Captain) | ranks stats | 179, 21 | derived from checked inputs |
| Max ability 6 without promotions | rankRules | 180 | yes |
| Range limited to 6” unless the Squad Leader can see the operative | squadLeaderRules | 178 | yes |
| Squad Leader one additional die | squadLeaderRules | 40 | yes |
| Example: 6 operatives, 7 dice, 4, then 5 | squadLeaderRules | 40 | yes |
| Maximum of 2 additional dice | squadLeaderRules | 40 | yes |
| Within 6”, 1 point higher, -1 penalty | squadLeaderRules | 66 | yes |
| Sprint additional 3” | Support squad ability | 32 | yes |
| Aid 1-5 instead of 1-3 | Support class ability | 32 | yes |
| Within 4”, shoot twice | Assault squad ability | 33 | yes |
| Suppression -2 hit, 2 shots | Heavy squad ability | 35 | yes |
| Slow, reduce Movement by 1 | Heavy class ability | 35 | yes |
| Heavy Speed 4” | Heavy statChanges | 35, 21 | derived from checked inputs |
| Gene Modded +1 point each to Initiative, Speed, Toughness, Morale | Gene Modded statChanges | 195 | yes |
| Revive die range increased by 1 | Gene Modded class ability | 195 | yes |
| Maximum of 9 as Colonel (Gene Modded) | Gene Modded labText | 195 | yes |
| Toughness +2 | MEC statChanges | 196 | yes |
| Armor rating of 4 | MEC statChanges | 196 | yes |
| Will +1 | MEC statChanges | 196 | yes |
| Morale +1 | MEC statChanges | 196 | yes |
| Maximum of 9 as Colonel (MEC) | MEC labText | 196 | yes |
| -1 penalty to all promotion rolls | MEC labText | 196 | yes |
| Psionic Training Will +1 point, maximum Will 8, normal maximum 6 | Psi labText | 194 | yes |
| Highest Will 6 non-psi, 8 Psi | (cross-check only) | 181 | yes |
| Psi Inspiration +1 modifier | psionicAbilities | 68 | yes |
| Mind Control -1 difficulty modifier | psionicAbilities | 68 | yes |
| Psi Panic, Morale score of 10 or above | psionicAbilities | 68 | yes |
| Resist with D10 plus Will, Panicked -1 penalty | psionicAbilities.intro | 67 | yes |
| 1 grenade or Gear item | classes lockAndLoad | 96, 97 | yes |
