import {
  availableCapacityHours,
  dailyIceCreamDemand,
  inventorySimulationDays,
  openingIceCreamInventory,
} from "./scenario-data";

export type CapacityProduct = "Milk" | "Butter" | "Ice cream";

export function calculateCapacity(transfer: number) {
  const safeTransfer = Math.max(0, Math.min(150, transfer));
  const rows = [
    { product: "Milk" as const, allocated: 500, required: 500 },
    {
      product: "Butter" as const,
      allocated: 300 + safeTransfer,
      required: 450,
    },
    {
      product: "Ice cream" as const,
      allocated: 200 - safeTransfer,
      required: 30,
    },
  ].map((row) => ({ ...row, used: Math.min(row.allocated, row.required) }));
  const used = rows.reduce((sum, row) => sum + row.used, 0);
  const unmet = rows.reduce(
    (sum, row) => sum + Math.max(0, row.required - row.allocated),
    0,
  );
  return {
    rows,
    used,
    utilization: (used / availableCapacityHours) * 100,
    idle: availableCapacityHours - used,
    unmet,
  };
}

export function movingAverage(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function absoluteError(actual: number, forecast: number) {
  return Math.abs(actual - forecast);
}

export function simulateInventory(replenishment: number) {
  const dailyReplenishment = Math.max(0, Math.min(100, replenishment));
  let opening = openingIceCreamInventory;
  let fulfilled = 0;
  const days = Array.from({ length: inventorySimulationDays }, (_, index) => {
    const available = opening + dailyReplenishment;
    const sales = Math.min(available, dailyIceCreamDemand);
    const closing = Math.max(0, available - sales);
    fulfilled += sales;
    const day = {
      day: `Day ${index + 1}`,
      opening,
      closing,
      replenishment: dailyReplenishment,
      sales,
    };
    opening = closing;
    return day;
  });
  return {
    days,
    closing: opening,
    totalReplenishment: dailyReplenishment * 3,
    fulfilled,
    coverage: opening / dailyIceCreamDemand,
  };
}
