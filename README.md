# OpenLaser Engineering Toolkit

Analyze single-track laser deposition experiments in a browser or from the command line. OpenLaser connects power, travel speed, spot diameter and powder delivery to measured electrical resistance. It runs locally with no dependencies.

**Version 0.1.0** · [MIT license](LICENSE) · [Calculation notes](docs/methods.md) · [Example CSV](examples/synthetic.csv)

## Start in your browser

Download the project, extract it and open **OpenLaser.html** in a modern browser with JavaScript enabled. The file is self-contained and works offline.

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

Edit the sources in `src/`, then run `node build.js` and `node --test`. The build inlines the CSS, scripts, example and license into one offline file. See [Contributing](CONTRIBUTING.md) for checks and suggested improvements.
