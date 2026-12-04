import test from "node:test";
import assert from "node:assert/strict";
import { vocalGuideState } from "../src/vocal-guide.mjs";
test("vocal guidance requires measured low and a higher measured high, without inventing a voice classification", () => {
  assert.equal(vocalGuideState(0, null, null).disabled, true);
  assert.equal(vocalGuideState(0, 48, 48).disabled, false);
  assert.equal(vocalGuideState(1, 48, 48).disabled, true);
  assert.equal(vocalGuideState(1, 48, null).disabled, true);
  assert.equal(vocalGuideState(1, 48, 67).disabled, false);
  assert.equal(vocalGuideState(2, 48, 67).answer, "C3 — G4");
  assert.equal(vocalGuideState(2, null, 67).answer, "");
  assert.equal(vocalGuideState(2, 67, 48).answer, "");
  assert.equal(vocalGuideState(2, NaN, 80).answer, "");
  assert.equal(vocalGuideState(0, -1, 10).disabled, true);
  assert.doesNotMatch(
    vocalGuideState(2, 48, 67).answer,
    /tenor|barítono|soprano|alto/i,
  );
});
