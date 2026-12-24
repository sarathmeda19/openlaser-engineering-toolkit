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

## Comparing experiments

The comparison view reports B − A. The percent change is 100 × (B − A) / A. A missing operand suppresses the difference. A zero baseline also suppresses the percentage.

The power–speed map uses exact numeric power and speed pairs. Each tile shows one quantity selected with the menu. The line energy depends only on power and speed. For resistance the tile shows the arithmetic mean or sample standard deviation of the available readings at the pair. Missing values are excluded. Values are never interpolated. The color scale spans the observed values of the selected metric and can change between datasets. A table replaces a sparse grid above 2,500 possible pairs.

For n recorded resistance measurements, the sample standard deviation s is the square root of the sum of squared deviations from their mean divided by n − 1. At least two measurements are required. The log describes all settings together. Only interpret spread as repeatability when the specimen, geometry, procedure, equipment and conditions justify it. Check the original experiment notes as the app cannot verify those conditions.

## Propagated standard uncertainty

The optional inputs u(P), u(v) and u(d) are absolute standard uncertainties in W, mm/s and mm. Use standard uncertainties, not arbitrary tolerances or expanded uncertainties. For independent inputs and a locally linear response, first-order propagation gives

- u(line) = (P/v) × √[(u(P)/P)² + (u(v)/v)²]
- u(area) = (P/(vd)) × √[(u(P)/P)² + (u(v)/v)² + (u(d)/d)²]

At 12 W, 25 mm/s and 0.8 mm, inputs of 0.36 W, 1 mm/s and 0.096 mm give u(line) = 0.024 J/mm and u(area) = 0.078 J/mm². This example is synthetic. Values shown are combined standard uncertainties with no expansion factor. They are not confidence intervals. Unknown inputs propagate as missing. Known zero is valid.

The calculation omits covariance, uncertainty in absorption and model errors. For correlated inputs or large nonlinear effects, evaluate a more complete measurement model independently. Neither these quantities nor sample SD estimates uncertainty in resistance without a separate resistance measurement model.

Reference: [NIST Technical Note 1297, section 5, Combined Standard Uncertainty](https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-5-combined-standard-uncertainty).

## Reproducibility

Archive the original input CSV, exported results, exact release tag and experimental protocol together. Record the beam diameter convention, source of each uncertainty, calibration date, feed measurement method, specimen geometry and probe spacing. State which run IDs you pooled and why. Use the repository citation file for software attribution.

## Ideal circular Gaussian profile

Use the full 1/e² irradiance diameter at the observation plane. This view assumes an ideal circular TEM₀₀ beam with radius w = d/2. For average incident power P in W and radial distance r in mm, irradiance in W/mm² is I(r) = 2P/(πw²) × exp(−2r²/w²). Integrating the profile over the circle of radius r gives the power fraction 1 − exp(−2r²/w²). At r = w the local irradiance is 13.53% of peak and the enclosed power is 86.47% of total. The graph uses normalized axes to show the profile shape.

The visualization is a model of one plane. It does not reconstruct a measured beam, model propagation, predict absorbed heat or supply laser safety limits. Do not equate FWHM diameter to 1/e² diameter. This optional model does not affect the existing strip-average energy metrics.

Reference: [University of Bonn, Photonics lecture notes, section 3.3](https://www.pi.uni-bonn.de/linden/en/media/photonics.pdf/@@download/file/LectureNotes.pdf).
