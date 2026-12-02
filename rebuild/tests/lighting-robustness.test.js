"use strict";

const assert = require("assert");
const { detectColor } = require("../src/camera/color-detector");

function applyLighting(rgb, factor) {
  return rgb.map(channel =>
    Math.max(0, Math.min(255, Math.round(channel * factor)))
  );
}

function applyColorCast(rgb, redFactor, greenFactor, blueFactor) {
  return [
    Math.min(255, Math.round(rgb[0] * redFactor)),
    Math.min(255, Math.round(rgb[1] * greenFactor)),
    Math.min(255, Math.round(rgb[2] * blueFactor))
  ];
}

const samples = [
  { rgb: [220, 35, 35], expected: "red" },
  { rgb: [235, 125, 25], expected: "orange" },
  { rgb: [235, 215, 35], expected: "yellow" },
  { rgb: [35, 190, 65], expected: "green" },
  { rgb: [35, 85, 210], expected: "blue" }
];

let passed = 0;

for (const sample of samples) {
  for (const factor of [0.65, 0.85, 1, 1.15]) {
    const adjusted = applyLighting(sample.rgb, factor);

    assert.strictEqual(
      detectColor(...adjusted),
      sample.expected,
      `Brightness failure: ${sample.expected}, ${adjusted}`
    );

    passed++;
  }
}

console.log("PASS: Brightness variation checks");

for (const sample of samples) {
  const warm = applyColorCast(sample.rgb, 1.1, 1.0, 0.8);
  const cool = applyColorCast(sample.rgb, 0.85, 1.0, 1.15);

  assert.strictEqual(detectColor(...warm), sample.expected);
  assert.strictEqual(detectColor(...cool), sample.expected);

  passed += 2;
}

console.log("PASS: Warm and cool lighting checks");

assert.strictEqual(detectColor(5, 5, 5), "unknown");
console.log("PASS: Dark pixel rejection");

assert.throws(() => detectColor(-1, 0, 0));
assert.throws(() => detectColor(256, 0, 0));
assert.throws(() => detectColor(NaN, 0, 0));
console.log("PASS: Invalid RGB rejection");

console.log(`\n${passed} lighting variation checks passed.`);
console.log("All lighting robustness tests passed.");
