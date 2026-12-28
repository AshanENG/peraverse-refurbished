// Independent implementation of the collaborating heatmap team's documented EMA.
// See docs/PROVENANCE.md for the reference and initialization difference.
module.exports = function estimate(values) {
  if (values.length < 13) return null;
  let level = values.slice(0, 12).reduce((sum, value) => sum + value, 0) / 12;
  let delta = 0;
  for (const sample of values.slice(12)) {
    delta = ((sample - level) * 2) / 13;
    level += delta;
  }
  return Math.max(0, Math.round(level + delta * 0.25));
};
