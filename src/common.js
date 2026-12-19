const { sin, cos, sqrt, abs, pow, min, max, floor, PI, exp } = Math;
const tau = 2 * PI;
const openingDrop=1/3, templeCue=35.35, bellLead=.64;
const mix = (start, end, part) => start + (end - start) * part;
const clamp = (number, start = 0, end = 1) => min(end, max(start, number));
const wrapStop = value => ((value % stops.length) + stops.length) % stops.length;
const stopAt = value => stops[wrapStop(value)];
const stopGap = value => wrapStop(value + stops.length / 2) - stops.length / 2;

function smooth(start, end, value) {
  const part = clamp((value - start) / (end - start));
  return part * part * (3 - 2 * part);
}

function stream(seed) {
  let state = seed;
  return (start = 0, end = 1) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return mix(start, end, state / 4294967296);
  };
}
