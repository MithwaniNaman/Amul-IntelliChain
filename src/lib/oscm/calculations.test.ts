import assert from "node:assert/strict";
import test from "node:test";

import {
  absoluteError,
  calculateCapacity,
  movingAverage,
  simulateInventory,
} from "./calculations";

test("original and revised capacity plans match the teaching scenario", () => {
  assert.deepEqual(
    [
      calculateCapacity(0).used,
      calculateCapacity(0).utilization,
      calculateCapacity(0).idle,
      calculateCapacity(0).unmet,
    ],
    [830, 83, 170, 150],
  );
  assert.deepEqual(
    [
      calculateCapacity(150).used,
      calculateCapacity(150).utilization,
      calculateCapacity(150).idle,
      calculateCapacity(150).unmet,
    ],
    [980, 98, 20, 0],
  );
});

test("capacity transfer is bounded from 0 to 150 hours", () => {
  assert.deepEqual(calculateCapacity(-10), calculateCapacity(0));
  assert.deepEqual(calculateCapacity(500), calculateCapacity(150));
  assert.equal(calculateCapacity(150).rows[2].allocated, 50);
});

test("moving average and absolute forecast error are deterministic", () => {
  assert.equal(movingAverage([14, 15, 16]), 15);
  assert.equal(absoluteError(16, 100), 84);
  assert.equal(absoluteError(16, 15), 1);
});

test("inventory policies preserve stock, fulfil demand, and never go negative", () => {
  const oldPolicy = simulateInventory(100);
  const revised = simulateInventory(0);
  assert.deepEqual(
    oldPolicy.days.map((day) => day.closing),
    [385, 470, 555],
  );
  assert.equal(oldPolicy.coverage, 37);
  assert.deepEqual(
    revised.days.map((day) => day.closing),
    [285, 270, 255],
  );
  assert.equal(revised.coverage, 17);
  for (const policy of [
    oldPolicy,
    revised,
    simulateInventory(100),
    simulateInventory(-10),
  ]) {
    assert.equal(policy.fulfilled, 45);
    assert.ok(policy.days.every((day) => day.closing >= 0));
    assert.ok(
      policy.days.every(
        (day) => day.opening + day.replenishment - day.sales === day.closing,
      ),
    );
  }
  assert.deepEqual(simulateInventory(150), simulateInventory(100));
});
