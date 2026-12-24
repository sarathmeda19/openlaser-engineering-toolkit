# Contributing to OpenEngineering Toolkit

For an issue, describe the browser or Node version, units and smallest synthetic dataset that reproduces the problem. Include the observed and expected outputs and an independent calculation if applicable. Remove identifying, unpublished and proprietary information.

Use a topic branch. Edit the launcher in `index.html`, the three engineering calculators in `Engineering.html` and OpenLaser in `src/`. Keep the laser equations shared by the browser and CLI in `src/engine.js`. Document assumptions, input units, missing-value handling and a worked example for every new calculation. Add regression tests, then run the following from the project root.

```sh
node build.js
node --test
```

Commit the regenerated OpenLaser.html alongside the source. Check the browser flow manually.

- Start with a new dataset. Try speed zero and verify that saving is blocked.
- Enter the worked example from the README and confirm the numbers.
- Add a second run with a blank resistance. Check the chart and summary.
- Export and reimport CSV, edit a reading, and print the HTML report.
- Test keyboard navigation and a narrow phone layout.

Useful contributions include instrument-specific CSV adapters with synthetic fixtures, uncertainty propagation with documented assumptions, and accessibility improvements. Keep data local. Keep calculations separate from machine control.

By contributing, you agree to license your contributions under the project's MIT license.

## First contribution

1. Check the existing issues before starting and describe the small change you propose.
2. Fork the repository. Create a branch in your fork and keep your change focused.
3. For an analysis change, add an independently calculated case to tests/analysis.test.js. For an interface change, include keyboard and small-screen checks.
4. Run both commands above. Keep the regenerated offline file with its sources. Never hand-edit the bundle.
5. Open a pull request against main. Describe what changed, how to reproduce it, the expected numbers and any limitations. Use synthetic data throughout.

For a first test, compare the two speed settings in the README. Check that the heatmap shows no standard deviation for one reading and 1.414 Ω after adding an 81 Ω reading to the 79 Ω group. Check that blank uncertainties stay missing.
