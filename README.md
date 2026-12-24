# OpenEngineering Toolkit

[![Build and tests](https://github.com/sarathmeda19/openlaser-engineering-toolkit/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/sarathmeda19/openlaser-engineering-toolkit/actions/workflows/test.yml) [![Release](https://img.shields.io/github/v/release/sarathmeda19/openlaser-engineering-toolkit?color=007769)](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest) [![MIT](https://img.shields.io/badge/license-MIT-152c40)](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/LICENSE)

**[Open the toolkit](https://sarathmeda19.github.io/openlaser-engineering-toolkit/)** · [Download for offline use](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest) · [Give feedback](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new)

Four open-source tools for engineering students, researchers and designers. Start with a worked example or enter your own values. Calculations run locally in English or German, with no account or installation required.

| Module | Try the example |
| --- | --- |
| [OpenLaser](https://sarathmeda19.github.io/openlaser-engineering-toolkit/OpenLaser.html) | Lower scan speed from 25 to 20 mm/s at 12 W. Line energy rises from 0.48 to 0.60 J/mm. |
| [OpenMechanics](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics) | Double the beam height from 10 to 20 mm. Deflection drops from 1.8 to 0.225 mm. |
| [OpenTolerance](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#tolerance) | Change the shaft upper deviation to +9 µm for a transition fit, or select **Three-part stack** to check an assembly gap. |
| [OpenThermal](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#thermal) | Swap the two fluid temperatures to reverse heat flow through the wall. |

[Laser calculation notes](docs/methods.md) · [Mechanics, tolerance and thermal models](ENGINEERING.md)

**Offline use** · Save [index.html](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest/download/index.html), [OpenLaser.html](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest/download/OpenLaser.html) and [Engineering.html](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest/download/Engineering.html) in the same folder. Open `index.html` to choose a module. The four modules also run without the launcher. OpenLaser has its own file, and the other three share `Engineering.html`.

**Deutsch** · [Werkzeuge öffnen](https://sarathmeda19.github.io/openlaser-engineering-toolkit/?lang=de) und ein Modul auswählen. Alle Berechnungen laufen lokal im Browser. Vor dem Schließen die Ergebnisse exportieren oder drucken.

## OpenMechanics

Try the [beam explorer](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics). The default cantilever carries 100 N at its free end. Find the peak moment at the wall and maximum deflection at the tip. Choose **Mixed**, then move **Inspect section** to compare shear, bending moment and displacement at any section. On smaller screens the topic selector sits just above the heading.

- [Quick check](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/quick) keeps the original two rectangular beam cases and an editable elastic modulus.
- [Stress–strain](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/tension) compares four synthetic material curves. Select **First 1%** to inspect the slope and **Apply to beam** to transfer a material.
- [Axial load](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/axial), [torsion](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/shaft), [buckling](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/buckling) and [Mohr’s circle](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/circle) include diagrams, equations and example inputs.
- [Practice](https://sarathmeda19.github.io/openlaser-engineering-toolkit/Engineering.html#mechanics/practice) gives feedback on ten questions. Your score stays in the current tab while you explore other topics.

These models support learning and preliminary checks. The tensile curves are illustrative and the Euler load is an idealized prediction. Verify material properties, load cases and design requirements independently.

## OpenLaser

Compare single-track laser deposition experiments in a browser or from the command line. Explore how power and speed change the energy per millimetre, then plot your measured track resistance against it.

## Explore the beam

Select **Beam profile**. With the default 12 W and 0.8 mm full 1/e² diameter, the ideal circular Gaussian has peak irradiance 47.746 W/mm². Move the slider to **w**. Only 13.53% of peak irradiance remains at that radius, while 86.47% of the power falls inside the circle. This model describes one plane and is separate from energy per length.

Use **Deutsch** or **English** to switch languages, including the HTML report. The moon button toggles dark mode. Existing run IDs, entered values and CSV column names stay unchanged. German decimal commas are accepted in the form and in semicolon-separated CSVs.

**Deutsch** · Unter **Strahlprofil** zeigt der Regler die Bestrahlungsstärke in einem frei wählbaren Abstand von der Mitte. Der eingegebene Spotdurchmesser ist die volle 1/e²-Breite. Über **Auswertung** lassen sich zwei Versuche vergleichen. Vor dem Schließen als CSV exportieren.

## Try a 30-second experiment

Open the [demo](https://sarathmeda19.github.io/openlaser-engineering-toolkit/OpenLaser.html) and leave laser power at **12 W**. Change **Scan speed** from **25** to **20 mm/s**. Watch the live preview for a 100 mm track with a constant 0.3 g/min powder feed.

| Scan speed | Scan time | Line energy | Powder supplied |
| --- | --- | --- | --- |
| 25 mm/s | 4 s | 0.48 J/mm | 20 mg |
| 20 mm/s | 5 s | 0.60 J/mm | 25 mg |

The slower pass takes 25% longer. At constant power and feed, both energy and powder supplied per millimetre increase by 25%. Resistance remains a measurement. These are synthetic inputs for analysis only.

Select **Reset** to return to the initial values. Try the **Power vs. scan speed** chart to see the two speed groups in the sample log.

## Compare runs and check repeatability

<p align="center">
  <img src="docs/workbench.jpg" width="31%" alt="Line energy and experimental resistance plot">
  <img src="docs/tour.gif" width="31%" alt="Scrolling tour from inputs through run comparison to the heatmap">
  <img src="docs/heatmap.jpg" width="31%" alt="Heatmap of synthetic mean resistance grouped by power and speed">
</p>

1. Choose **Analyze runs** and compare A01 with B01. Check how a 20% drop in speed raises line energy by 25%. Swap the two runs to see the effect of changing the baseline.
2. On the original 12-run example, select **Reset** and enter **81** in Resistance. Keep the 12 W and 25 mm/s defaults. Choose **Add run**.
3. Switch the heatmap to **Resistance SD**. Select the 12 W, 25 mm/s cell to see the two synthetic readings summarized as a mean of 80 Ω with a sample standard deviation of 1.414 Ω. Other cells have one reading each and no sample SD.
4. To check propagated uncertainty, enter **0.36 W**, **1 mm/s** and **0.096 mm** under **Standard uncertainties** at 12 W, 25 mm/s and 0.8 mm. Expect u(line) = 0.024 J/mm and u(area) = 0.078 J/mm². The model assumes independent standard uncertainties. [Review the assumptions](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/docs/methods.md).

## Help improve OpenEngineering Toolkit

Which calculation, measurement or file format would help you most? [Share your experience on GitHub](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new?title=First-use%20feedback%3A%20&body=I%20tried%20the%20example%20%2F%20a%20CSV%20import%20%2F%20the%20CLI%20%28choose%20one%29.%0A%0AWhat%20worked%3A%0A%0AWhere%20I%20got%20stuck%3A%0A%0AOne%20measurement%2C%20unit%20or%20file%20format%20that%20would%20make%20this%20more%20useful%3A%0A%0APlease%20remove%20private%20identifiers%2C%20proprietary%20measurements%20and%20unpublished%20data%20before%20posting.) or [report a reproducible bug](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new). Public feedback is visible to everyone. Use synthetic values and omit any confidential data.

**Version 0.5.0** · [MIT license](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/LICENSE) · [Calculation notes](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/docs/methods.md) · [Example CSV](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/examples/synthetic.csv)

## Work with your own data

For offline use, download [OpenLaser.html](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/latest/download/OpenLaser.html) and open it in a modern browser with JavaScript enabled. The single file includes the example data and calculator.

1. Explore the 12 synthetic trials. Switch the chart between resistance vs. line energy, power vs. scan speed, and powder per length vs. line energy. Select a point to see its run ID and values. Coincident points may overlap. The experiment log shows every run.
2. Select **New dataset** before entering real observations. Give each run a unique ID, supply four positive inputs and optionally record powder feed and resistance. Choose **Add run**. Use **Edit** in the log to correct a record.
3. For batch analysis use **Import CSV**. Confirm replacement only after exporting anything you want to keep. Choose **Load example** to restore the demo.
4. **Export** downloads the saved log as a full-precision CSV or a standalone HTML report. To get a PDF, open the report and use your browser's print dialog. Draft values are excluded. Export your CSV before leaving the page. Reloading starts a fresh session.

The tool does not upload experiment data or store it on a server. Reports and CSV files include your run IDs and measurements. Keep private datasets outside the repository.

## Worked example

For a synthetic pass at 12 W, 20 mm/s, 0.5 mm spot diameter, 100 mm track length and 0.3 g/min powder flow, the duration is 5 s. The nominal incident energy is 60 J, or 0.6 J/mm along the track and 1.2 J/mm² over the swept strip. The feeder supplies 25 mg during travel. Captured mass and electrical resistance require measurements.

These are arithmetic examples. OpenLaser supplies no machine commands, recommended settings, safe exposure limits or predictions of material behavior.

## CSV format

```csv
run,power_W,speed_mm_s,diameter_mm,length_mm,feed_g_min,resistance_ohm
Test-01,12,20,0.5,100,0.3,85
Test-02,12,25,0.5,100,,
```

| Column | Meaning | Rule |
| --- | --- | --- |
| run | Unique, case-sensitive identifier | 1–40 characters, first is a letter or digit |
| power_W | Average incident power in watts | Positive |
| speed_mm_s | Constant traverse speed in mm/s | Positive |
| diameter_mm | Beam diameter at the surface in mm | Positive |
| length_mm | Length of one pass in mm | Positive |
| feed_g_min | Feed rate in grams per minute | Optional, zero or higher |
| resistance_ohm | Measured track resistance in ohms | Optional, zero or higher |
| u_power_W | Standard uncertainty of power in watts | Optional, zero or higher |
| u_speed_mm_s | Standard uncertainty of speed in mm/s | Optional, zero or higher |
| u_diameter_mm | Standard uncertainty of diameter in mm | Optional, zero or higher |

Use UTF-8, comma separators and decimal points, or semicolon separators with decimal commas or points. No thousands separators. Simple quoted values are accepted. IDs may contain letters, digits, spaces, periods, underscores, parentheses and hyphens. Embedded newlines and delimiters are unsupported. The five optional columns may be omitted. Version 0.1 CSVs remain readable. Other headers must match exactly. Output columns are accepted on reimport and recalculated. Limits are 1,000 runs and 2 MB. Missing measurements stay blank. Use a separate note to document open circuits or instrument range errors.

## Command line

Use Node.js 18 or later from the extracted project root. No package installation is needed. Write output to a different file from the input.

```sh
node cli.js examples/synthetic.csv csv > openlaser-results.csv
node cli.js examples/synthetic.csv json > analysis.json
node cli.js examples/synthetic.csv html > openlaser-report.html
```

JSON contains `summary`, `runs` and `groups` for the observed power and speed pairs. The HTML report uses the input basename as its heading label. Errors go to stderr with nonzero exit status.

## Reuse the calculation engine

```js
const { analyze } = require('./src/engine.js')
const result = analyze({
  run: 'Test-01', power_W: 12, speed_mm_s: 20,
  diameter_mm: 0.5, length_mm: 100, feed_g_min: 0.3
})
console.log(result.line_J_mm, result.feed_mg) // 0.6 25
```

## Cite this software

Meda, Sarath Chandra (2026). *OpenEngineering Toolkit* (v0.5.0) [Computer software]. [GitHub release](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/tag/v0.5.0).

Use [CITATION.cff](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/CITATION.cff) for machine-readable metadata. Record the version and your measurement protocol with your results. The synthetic example is for software testing.

## Development

Edit the launcher in `index.html`, the three companion calculators in `Engineering.html` or the OpenLaser sources in `src/`. Then run `node build.js` and `node --test`. The build inlines the CSS, scripts, example and license into one offline file. See [Contributing](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/CONTRIBUTING.md) for checks and suggested improvements.
