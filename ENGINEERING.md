# OpenEngineering Toolkit · Engineering calculators

[Open the tools](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html) or open the single file `Engineering.html` in a browser. Calculations run locally. Decimal commas and decimal points are accepted. Enter at most six digits after the decimal separator and omit thousands separators. The controls accept magnitudes up to 100 million. These input limits describe the software, not the physical validity of the model.

The examples are illustrative. Check materials, loads, units and model applicability independently before making design or manufacturing decisions.

## OpenMechanics

A uniform rectangular beam has width b, vertical height h and second moment of area I = b h³ / 12. With dimensions in mm and point load F in N, multiply the entered Young’s modulus in GPa by 1000 to obtain N/mm². The maximum outer-fibre stress magnitude is M h / (2 I), in MPa.

| Model | Maximum bending moment | Maximum vertical deflection | Vertical reaction per support |
| --- | --- | --- | --- |
| Cantilever with tip load | F L at the fixed end | F L³ / (3 E I) at the tip | F |
| Simply supported with central load | F L / 4 at midspan | F L³ / (48 E I) at midspan | F / 2 |

The dashed reference line is the original axis. The displaced shape is normalized to make small deflections visible. Stiffness is the load divided by its corresponding displacement in the linear model, evaluated directly even at zero load.

For a 300 mm span, 30 × 10 mm section, E = 200 GPa and F = 100 N, the cantilever gives I = 2500 mm⁴, 60 MPa and 1.8 mm. Switching to simple supports gives 15 MPa and 0.1125 mm.

The model assumes linear elasticity, small deflections and a slender beam. It omits self-weight, shear deformation, yielding, fatigue and stress concentrations. The warning at L/h below 10 or deflection above 2% of span is an illustrative prompt to review assumptions. Passing these thresholds cannot certify a design.

[Beam deflection tables hosted at UC Berkeley](https://tbp.studentorg.berkeley.edu/exams/3123/download/#page=12)

## OpenTolerance

Use signed lower and upper deviations in µm from the same basic diameter in mm. Each limiting diameter is the basic diameter plus its deviation divided by 1000. The calculator takes manual limits and does not assign ISO grades.

- Minimum clearance equals the smallest hole minus the largest shaft.
- Maximum clearance equals the largest hole minus the smallest shaft.
- A negative clearance means interference. A range spanning both signs is a transition fit. If one endpoint is zero, the label follows the nonzero side and the tool flags possible equality. If both are zero, both diameters are equal.

For a 25 mm basic diameter, hole deviations of 0 to +21 µm and shaft deviations of −20 to −7 µm give 7 to 41 µm of clearance. Change the shaft upper deviation to +9 µm for −9 to +41 µm.

Select **Three-part stack** for a linear chain with independent direction choices for B and C. The result is A ± B ± C. Its worst-case half-width is the sum of all three symmetric tolerance magnitudes, regardless of the signs in the nominal chain. This is interval arithmetic with simultaneous extremes. Form, orientation, thermal expansion and statistical distributions are excluded.

A 50 ± 0.10 mm opening minus parts of 30 ± 0.05 and 19.80 ± 0.03 mm leaves 0.02 to 0.38 mm. Change the last part to 19.82 mm and the minimum gap reaches zero.

[Schaeffler Technical Pocket Guide, fits](https://www.schaeffler.us/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/catalogue_1/downloads_6/stt_de_en.pdf#page=466)

## OpenThermal

The wall has two layers in perfect contact and a fluid film on each side. Enter thickness in mm, area in m², conductivity in W/(m K) and convection coefficients in W/(m² K). Use zero thickness for the second layer to model a single slab.

1. Convert thicknesses to metres. Add two film resistances 1/(h A) and two conduction resistances d/(k A) in series.
2. Divide the fluid temperature difference A minus B by the total resistance in K/W to obtain signed heat flow in W. Divide by area for heat flux in W/m².
3. Subtract each successive temperature drop, heat flow times resistance, from the temperature at the preceding node. The chart uses schematic spacing between nodes.

The example resistances sum to 0.10 + 0.20 + 0.50 + 0.05 = 0.85 K/W. A 60 K difference gives about 70.59 W from A to B. Exchanging the temperatures gives −70.59 W. Equal temperatures give zero heat flow.

This model assumes one-dimensional steady flow, uniform area and constant properties. It excludes radiation, heat sources, contact resistance and transient effects.

[MIT course notes on thermal resistance and composite walls](https://web.mit.edu/snively/www/2_005%20Coursenotes-1.pdf#page=229)

## Contributing

Edit the calculator in `Engineering.html`. The first script holds the pure calculations, and the second handles controls, validation and diagrams. Run `node --test engineering.test.js` for these tools or `node --test` for the whole project. Tests read the same calculation script used in the page. No packages or build step are needed for the companion page.
