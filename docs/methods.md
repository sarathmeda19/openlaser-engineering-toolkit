# Methods and interpretation

The system boundary is a single straight track. Power P is the time-averaged incident power at the sample. Speed v and feed F are constant during travel over length L. Measure spot diameter d at the sample plane and record the convention used. Track width can differ from d.

| Quantity | Expression | Export key |
| --- | --- | --- |
| Travel time, s | L / v | time_s |
| Incident energy, J | P × L / v | energy_J |
| Line energy, J/mm | P / v | line_J_mm |
| Nominal area energy, J/mm² | P / (v × d) | area_J_mm2 |
| Powder supplied per length, mg/mm | 1000 × F / (60 × v) | feed_mg_mm |
| Powder supplied during travel, mg | 1000 × F × L / (60 × v) | feed_mg |
| Powder supplied per nominal area, mg/mm² | 1000 × F / (60 × v × d) | feed_mg_mm2 |

Use watts, millimetres, seconds and g/min. The factor 1000/60 converts g/min to mg/s. Dividing incident energy by swept area L × d gives the nominal area energy. It is a strip average that omits endpoints, local beam profile, reflection, absorption, overlapping tracks, acceleration and pre-feed. Pulsed operation requires separate treatment of peak and spatial effects. No estimate of captured mass or efficiency is made.

## Interpreting resistance

Record probe spacing, specimen width, material, contact method, instrument range, temperature and repeat measurements alongside the dataset. Compare geometrically equivalent specimens under matched conditions. The recorded track length need not equal probe spacing. The software does not convert resistance into resistivity.

The summary is the arithmetic mean, minimum and maximum of finite recorded readings, including zero and excluding blanks. Mixing settings can obscure variation. For repeatability studies, analyze one matched group at a time. Every marker represents an observation or the indicated draft. No curve is fitted. The sample dataset was invented for software testing.

## References

- [JoVE, Production of Single Tracks of Ti-6Al-4V by Directed Energy Deposition, equations 1 and 2](https://doi.org/10.3791/56966). The area-based definitions here use spot diameter and the same units after feed conversion.
- [Review of laser deposited superalloys using powder as an additive, Chalmers](https://research.chalmers.se/publication/213627/file/213627_Fulltext.pdf). Background on specific energy and line mass.

The references concern metallic deposition. Their material-specific process results and thresholds are outside the scope of this tool. No empirical model is assumed for fabrics or other substrates.
