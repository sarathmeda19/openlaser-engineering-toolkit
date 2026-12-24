# Contributing to OpenLaser

For an issue, describe the browser or Node version, units and smallest synthetic dataset that reproduces the problem. Include the observed and expected outputs and an independent calculation if applicable. Remove identifying, unpublished and proprietary information.

For changes, use a topic branch and keep the shared equations in src/engine.js. Document assumptions, input units, missing-value handling and a worked example for every new calculation. Add regression tests, then run the following from the project root.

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

Useful contributions include instrument-specific CSV adapters with synthetic fixtures, uncertainty propagation with documented assumptions, and accessibility improvements. Keep data local. The project is for post-processing only.

By contributing, you agree to license your contributions under the project's MIT license.
