import assert from "node:assert/strict";
import test from "node:test";
import { planRoute } from "./route-planner.ts";
import { computeLegMinutes } from "./travel-time.ts";

test("planRoute returns 1 leg and 0 transfers for same-line route CEN -> TSW", () => {
  const plan = planRoute("CEN", "TSW");
  assert.ok(plan !== null, "Expected a route plan");
  assert.equal(plan.legs.length, 1);
  assert.equal(plan.transfers, 0);
  assert.equal(plan.legs[0].line, "TWL");
  assert.equal(plan.legs[0].fromStation, "CEN");
  assert.equal(plan.legs[0].toStation, "TSW");
});

test("planRoute returns ordered multi-leg plan with transfers for interchange route", () => {
  const plan = planRoute("KET", "TSW");
  assert.ok(plan !== null, "Expected a route plan");
  assert.ok(plan.transfers >= 1, "Expected at least one transfer");
  assert.ok(plan.legs.length >= 2, "Expected at least two legs");
  assert.equal(plan.legs[0].fromStation, "KET");
  assert.equal(plan.legs[plan.legs.length - 1].toStation, "TSW");
  for (let i = 0; i < plan.legs.length - 1; i++) {
    assert.equal(plan.legs[i].toStation, plan.legs[i + 1].fromStation);
  }
});

test("planRoute returns zero-leg plan when origin equals destination", () => {
  const plan = planRoute("ADM", "ADM");
  assert.ok(plan !== null, "Expected a route plan");
  assert.equal(plan.legs.length, 0);
  assert.equal(plan.transfers, 0);
  assert.equal(plan.totalMinutes, 0);
});

test("computeLegMinutes derives median ttnt diff across two stations and returns null when unmatched", () => {
  const scheduleFrom = {
    data: {
      "TWL-CEN": {
        UP: [
          { seq: "1", dest: "TSW", ttnt: "2", time: "2026-12-20 15:02:00" },
          { seq: "2", dest: "TSW", ttnt: "5", time: "2026-12-20 15:05:00" },
        ],
      },
    },
  };
  const scheduleTo = {
    data: {
      "TWL-ADM": {
        UP: [
          { seq: "1", dest: "TSW", ttnt: "5", time: "2026-12-20 15:05:00" },
          { seq: "2", dest: "TSW", ttnt: "8", time: "2026-12-20 15:08:00" },
        ],
      },
    },
  };

  assert.equal(
    computeLegMinutes("TWL", "CEN", "ADM", "UP", scheduleFrom, scheduleTo, 1),
    3,
  );

  const unmatchedTo = {
    data: {
      "TWL-ADM": {
        UP: [{ seq: "9", dest: "TSW", ttnt: "1", time: "2026-12-20 16:00:00" }],
      },
    },
  };
  assert.equal(
    computeLegMinutes("TWL", "CEN", "ADM", "UP", scheduleFrom, unmatchedTo, 1),
    null,
  );
});
