# OpenEngineering Toolkit · Engineering calculators

[Open the tools](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html) or open the single file `Engineering.html` in a browser. Calculations run locally. Decimal commas and decimal points are accepted. Enter at most six digits after the decimal separator and omit thousands separators. Input ranges depend on the selected calculator. These input limits describe the software, not the physical validity of the model.

The examples are illustrative. Check materials, loads, units and model applicability independently before making design or manufacturing decisions.

## OpenMechanics

A uniform rectangular beam has width b, vertical height h and second moment of area I = b h³ / 12. With dimensions in mm and point load F in N, multiply the entered Young’s modulus in GPa by 1000 to obtain N/mm². The maximum outer-fibre stress magnitude is M h / (2 I), in MPa.

| Model | Maximum bending moment | Maximum vertical deflection | Vertical reaction per support |
| --- | --- | --- | --- |
| Cantilever with tip load | F L at the fixed end | F L³ / (3 E I) at the tip | F |
| Simply supported with central load | F L / 4 at midspan | F L³ / (48 E I) at midspan | F / 2 |

The dashed reference line is the original axis. The displaced shape is normalized to make small deflections visible. Stiffness is the load divided by its corresponding displacement in the linear model, evaluated directly even at zero load.

For a 300 mm span, 30 × 10 mm section, E = 200 GPa and F = 100 N, the cantilever gives I = 2500 mm⁴, 60 MPa and 1.8 mm. In Quick check, switching to simple supports gives 15 MPa and 0.1125 mm.

The model assumes linear elasticity, small deflections and a slender beam. It omits self-weight, shear deformation, yielding, fatigue and stress concentrations. The warning at L/h below 10 or deflection above 2% of span is an illustrative prompt to review assumptions. Passing these thresholds cannot certify a design.

[Beam deflection tables hosted at UC Berkeley](https://tbp.studentorg.berkeley.edu/exams/3123/download/#page=12)

### Beam explorer

Begin with **Quick check** for a single point load on a rectangular beam. **Beam explorer** keeps the load position when the support changes. Select **Point** to reset it to the free tip of a cantilever or the middle of a supported span. A load directly over an ideal support can produce zero bending.

Choose one of five symmetric sections. The section view shows area and both centroidal second moments in mm² and mm⁴. Bending is about the horizontal x-axis. The distance from the neutral axis to the outermost fibre is half the vertical depth. The tube and I-section models use sharp corners and uniform wall or flange thickness. Local failure and lateral instability are outside the model.

- **Cantilever** fixes displacement and rotation at the left end.
- **Simply supported** restrains vertical displacement at both ends while allowing end rotations.
- **Fixed at both ends** restrains displacement and rotation at each end.

Enter a downward point force in N, a uniform intensity in N/m and a triangular intensity in N/m that increases from zero on the left to its entered value on the right. Any combination is possible. With L in metres, total load is P + qL + rL/2. The triangular resultant acts at 2L/3. The **Mixed** example gives 80 + 60 + 22.5 = 162.5 N. Check that the two vertical reactions add to this total.

The solver integrates the piecewise bending moment twice, applying the end constraints. It finds extrema from shear and slope zeroes and checks endpoints and the load position. A point force produces a jump in shear. The inspection slider reads immediately to the right of that jump except at the right boundary. Positive moment puts the lower surface in tension. Downward deflection is positive. Diagrams exaggerate displacement and use a separate scale for each result.

### Tensile curves

Compare four **synthetic** engineering stress–strain models. In **First 1%**, compare mild steel and aluminium alloy at 0.1% strain. The model stresses are 200 and 70 MPa. Use **Apply to beam** to transfer the material to the explorer. At the original dimensions and force the aluminium example deflects about 5.14 mm, compared with 1.8 mm for steel. Both have a calculated peak stress of 60 MPa.

Engineering stress is force divided by initial area. Engineering strain is extension divided by initial gauge length. The virtual test uses 20 mm² and 50 mm. The models combine a linear branch, an optional yield plateau, hardening and a drop in engineering stress to fracture. The marked yield onset is an idealized knee. A measured 0.2% proof stress requires a separate offset construction. Never use these illustrative parameters as certified material properties.

### Other mechanics topics

| Topic | Worked check | Limits |
| --- | --- | --- |
| Axial load | 10 kN in 200 mm² gives 50 MPa. At 200 GPa and 500 mm the extension is 0.125 mm. | Centered loading of a uniform elastic bar. Negative force means compression. Check stability separately. |
| Torsion | At 50 N·m the 20 mm solid shaft reaches 31.83 MPa outer shear. Set its bore to 12 mm to see about 36.57 MPa. | Uniform circular shafts, elastic torsion. Use T in N·mm, J in mm⁴ and G in MPa. |
| Buckling | A 1200 mm pinned column with E = 200 GPa and Imin = 2500 mm⁴ has an ideal Euler load of 3.427 kN. Fixing both ends gives four times the ideal load. | Pcr = π² E Imin / (KL)². K is 1 for pinned ends, 0.5 for fixed ends, about 0.699 for fixed/pinned and 2 for fixed/free. Both axes have identical restraint. Check slenderness, yield, imperfections and local buckling separately. |
| Mohr’s circle | For σx = 80, σy = 20 and τxy = 40 MPa, the center and radius are both 50 MPa. The in-plane principal stresses are 100 and 0 MPa. | Positive shear is upward on the right face. A positive physical rotation moves the point clockwise through twice the angle on a shear-up plot. Consider the third principal stress separately. |

**Practice** has ten bilingual multiple-choice questions. Each first answer counts once. Review feedback, open a calculator and return to the quiz within the same tab. Restart or reload to clear the score. No account or tracking is needed.

### Further reading

- [Imperial College London · beam loading tables](https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/mechanical-engineering/public/DandF-A4-PRINT-TEXT.pdf#page=72)
- [Jönköping University · material properties and tensile testing](https://mechanics.ju.se/SolidMechanics/MaterialProperties.html)
- [MIT · torsion](https://web.mit.edu/course/3/3.11/www/modules/torsion.pdf)
- [Virginia Tech · buckling of columns and plates](https://vtechworks.lib.vt.edu/bitstream/handle/10919/102306/Ch11_Buckling_Columns_Plates.pdf)
- [Purdue University · stress transformation](https://www.purdue.edu/freeform/me323/wp-content/uploads/sites/2/2018/04/exam02_equation_sheet.pdf#page=2)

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

Edit the calculator in `Engineering.html`. The first script holds the pure calculations, and the second handles controls, validation and diagrams. Run `node --test engineering.test.js mechanics.test.js` for these tools or `node --test` for the whole project. Tests read the same calculation script used in the page. No packages or build step are needed for the companion page.
