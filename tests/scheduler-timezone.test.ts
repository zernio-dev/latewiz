import assert from "node:assert/strict";
import { test } from "node:test";
import { getDateInTimezone, resolveScheduledTime } from "../src/lib/timezones";

test("resolves the selected Istanbul time in different browser zones", () => {
  const originalTZ = process.env.TZ;
  try {
    for (const browserZone of ["Europe/London", "America/Los_Angeles", "Asia/Tokyo"]) {
      process.env.TZ = browserZone;
      const selectedDate = new Date(2027, 0, 7);
      const scheduled = resolveScheduledTime(selectedDate, "09:00", "Europe/Istanbul");
      assert.equal(scheduled?.toISOString(), "2027-01-07T06:00:00.000Z", browserZone);
    }
  } finally {
    if (originalTZ === undefined) delete process.env.TZ;
    else process.env.TZ = originalTZ;
  }
});

test("uses the selected zone's calendar date at midnight", () => {
  const instant = new Date("2027-01-06T21:30:00.000Z");
  assert.equal(getDateInTimezone(instant, "Europe/Istanbul"), "2027-01-07");
  assert.equal(getDateInTimezone(instant, "Europe/London"), "2027-01-06");
});

test("respects daylight-saving offsets and rejects skipped times", () => {
  assert.equal(
    resolveScheduledTime(new Date(2027, 6, 1), "09:00", "America/New_York")?.toISOString(),
    "2027-07-01T13:00:00.000Z",
  );
  assert.equal(resolveScheduledTime(new Date(2027, 2, 14), "02:30", "America/New_York"), undefined);
});

test("rejects missing times and unknown time zones", () => {
  const date = new Date(2027, 0, 7);
  assert.equal(resolveScheduledTime(date, "", "Europe/Istanbul"), undefined);
  assert.equal(resolveScheduledTime(date, "09:00", "Unknown/Zone"), undefined);
});
