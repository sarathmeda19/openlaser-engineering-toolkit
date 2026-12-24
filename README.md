# OpenLaser Engineering Toolkit

**[Try the live demo](https://sarathmeda19.github.io/openlaser-engineering-toolkit/OpenLaser.html)** · [Download the offline app](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/download/v0.1.0/OpenLaser.html) · [Give feedback](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new?title=First-use%20feedback%3A%20&body=I%20tried%20the%20example%20%2F%20a%20CSV%20import%20%2F%20the%20CLI%20%28choose%20one%29.%0A%0AWhat%20worked%3A%0A%0AWhere%20I%20got%20stuck%3A%0A%0AOne%20measurement%2C%20unit%20or%20file%20format%20that%20would%20make%20this%20more%20useful%3A%0A%0APlease%20remove%20private%20identifiers%2C%20proprietary%20measurements%20and%20unpublished%20data%20before%20posting.)

Compare single-track laser deposition experiments in a browser or from the command line. Explore how power and speed change the energy per millimetre, then plot your measured track resistance against it. No installation or sign-in is needed to use the browser app.

## Try a 30-second experiment

Open the [demo](https://sarathmeda19.github.io/openlaser-engineering-toolkit/OpenLaser.html) and leave laser power at **12 W**. Change **Scan speed** from **25** to **20 mm/s**. Watch the live preview for a 100 mm track with a constant 0.3 g/min powder feed.

| Scan speed | Scan time | Line energy | Powder supplied |
| --- | --- | --- | --- |
| 25 mm/s | 4 s | 0.48 J/mm | 20 mg |
| 20 mm/s | 5 s | 0.60 J/mm | 25 mg |

The slower pass takes 25% longer. At constant power and feed, both energy and powder supplied per millimetre increase by 25%. Resistance remains a measurement. These are synthetic inputs for analysis only.

Select **Reset** to return to the initial values. Try the **Power vs. scan speed** chart to see the two speed groups in the sample log.

## Help improve the first release

Which signal or file format would make this useful in your lab? [Share your experience on GitHub](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new?title=First-use%20feedback%3A%20&body=I%20tried%20the%20example%20%2F%20a%20CSV%20import%20%2F%20the%20CLI%20%28choose%20one%29.%0A%0AWhat%20worked%3A%0A%0AWhere%20I%20got%20stuck%3A%0A%0AOne%20measurement%2C%20unit%20or%20file%20format%20that%20would%20make%20this%20more%20useful%3A%0A%0APlease%20remove%20private%20identifiers%2C%20proprietary%20measurements%20and%20unpublished%20data%20before%20posting.) or [report a reproducible bug](https://github.com/sarathmeda19/openlaser-engineering-toolkit/issues/new). Public feedback is visible to everyone. Use synthetic values and omit any confidential data.

**Version 0.1.0** · [MIT license](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/LICENSE) · [Calculation notes](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/docs/methods.md) · [Example CSV](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/examples/synthetic.csv)

## Work with your own data

For offline use, download [OpenLaser.html](https://github.com/sarathmeda19/openlaser-engineering-toolkit/releases/download/v0.1.0/OpenLaser.html) and open it in a modern browser with JavaScript enabled. The single file includes the example data and calculator.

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

Use UTF-8, comma separators and decimal points, or semicolon separators with decimal commas or points. No thousands separators. Simple quoted values are accepted. IDs may contain letters, digits, spaces, periods, underscores, parentheses and hyphens. Embedded newlines and delimiters are unsupported. The last two columns may be omitted. Other headers must match exactly. Output columns are accepted on reimport and recalculated. Limits are 1,000 runs and 2 MB. Missing measurements stay blank. Use a separate note to document open circuits or instrument range errors.

## Command line

Use Node.js 18 or later from the extracted project root. No package installation is needed. Write output to a different file from the input.

```sh
node cli.js examples/synthetic.csv csv > openlaser-results.csv
node cli.js examples/synthetic.csv json > analysis.json
node cli.js examples/synthetic.csv html > openlaser-report.html
```

JSON contains `summary` and `runs`. The HTML report uses the input basename as its heading label. Errors go to stderr with nonzero exit status.

## Reuse the calculation engine

```js
const { analyze } = require('./src/engine.js')
const result = analyze({
  run: 'Test-01', power_W: 12, speed_mm_s: 20,
  diameter_mm: 0.5, length_mm: 100, feed_g_min: 0.3
})
console.log(result.line_J_mm, result.feed_mg) // 0.6 25
```

## Development

Edit the sources in `src/`, then run `node build.js` and `node --test`. The build inlines the CSS, scripts, example and license into one offline file. See [Contributing](https://github.com/sarathmeda19/openlaser-engineering-toolkit/blob/main/CONTRIBUTING.md) for checks and suggested improvements.
