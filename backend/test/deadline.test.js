import assert from "node:assert/strict";
import test from "node:test";
import { isDeadlinePast, startOfUtcDay } from "../src/utils/deadline.js";

test("deadline remains valid throughout its UTC calendar date", () => {
  const now = new Date("2026-12-03T22:30:00.000Z");
  const deadlineToday = new Date("2026-12-03T00:00:00.000Z");
  const deadlineYesterday = new Date("2026-12-02T23:59:59.999Z");

  assert.equal(isDeadlinePast(deadlineToday, now), false);
  assert.equal(isDeadlinePast(deadlineYesterday, now), true);
  assert.equal(
    startOfUtcDay(now).toISOString(),
    "2026-12-03T00:00:00.000Z",
  );
});
