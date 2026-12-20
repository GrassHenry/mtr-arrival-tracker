import assert from "node:assert/strict";
import test from "node:test";
import { getStationsForLine, resolveStationName } from "./mtr-data.ts";

test("getStationsForLine('TWL') starts with CEN and ends with TSW", () => {
  const stations = getStationsForLine("TWL");
  assert.ok(stations.length > 0, "TWL should return at least one station");
  assert.equal(stations[0].code, "CEN");
  assert.equal(stations[stations.length - 1].code, "TSW");
});

test("resolveStationName('ADM') returns Admiralty", () => {
  const name = resolveStationName("ADM");
  assert.equal(name, "Admiralty");
});

test("resolveStationName falls back to the raw code for unknown stations", () => {
  assert.equal(resolveStationName("ZZZ"), "ZZZ");
});
