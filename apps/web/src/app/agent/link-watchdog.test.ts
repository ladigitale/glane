import { test } from "node:test";
import assert from "node:assert/strict";
import { LinkWatchdog } from "./link-watchdog.js";

test("fires once after silence, and every touch postpones it", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let fired = 0;
  const w = new LinkWatchdog(60_000, () => fired++);
  w.touch();
  t.mock.timers.tick(50_000);
  w.touch();
  t.mock.timers.tick(50_000);
  assert.equal(fired, 0);
  assert.equal(w.silentForMs(), 50_000);
  t.mock.timers.tick(10_000);
  assert.equal(fired, 1);
  t.mock.timers.tick(120_000);
  assert.equal(fired, 1);
});

test("stop cancels the pending alarm", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let fired = 0;
  const w = new LinkWatchdog(60_000, () => fired++);
  w.touch();
  w.stop();
  t.mock.timers.tick(120_000);
  assert.equal(fired, 0);
});
