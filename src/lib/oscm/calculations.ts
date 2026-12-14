export type CapacityProduct = "Milk" | "Butter" | "Ice cream";

export function calculateCapacity(transfer: number) {
  const safeTransfer = Math.max(0, Math.min(170, transfer));
  const rows = [
    { product: "Milk" as const, allocated: 500, required: 500 },
    { product: "Butter" as const, allocated: 300 + safeTransfer, required: 450 },
    { product: "Ice cream" as const, allocated: 200 - safeTransfer, required: 30 },
  ].map((row) => ({ ...row, used: Math.min(row.allocated, row.required) }));
  const used = rows.reduce((sum, row) => sum + row.used, 0);
  const unmet = rows.reduce((sum, row) => sum + Math.max(0, row.required - row.allocated), 0);
  return { rows, used, utilization: used / 10, idle: 1000 - used, unmet };
}

export function movingAverage(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function absoluteError(actual: number, forecast: number) {
  return Math.abs(actual - forecast);
}

export function simulateInventory(replenishment: number) {
  let opening = 300;
  let fulfilled = 0;
  const days = Array.from({ length: 3 }, (_, index) => {
    const available = opening + replenishment;
    const sales = Math.min(available, 15);
    const closing = Math.max(0, available - sales);
    fulfilled += sales;
    const day = { day: `Day ${index + 1}`, opening, closing, replenishment, sales };
    opening = closing;
    return day;
  });
  return {
    days,
    closing: opening,
    totalReplenishment: replenishment * 3,
    fulfilled,
    coverage: opening / 15,
  };
}
