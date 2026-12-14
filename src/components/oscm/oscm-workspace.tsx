"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, Sparkles } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  absoluteError,
  calculateCapacity,
  movingAverage,
  simulateInventory,
} from "@/lib/oscm/calculations";
import {
  illustrativeIceCreamDemand,
  openingIceCreamInventory,
  originalIceCreamForecast,
} from "@/lib/oscm/scenario-data";

const revisedForecast = movingAverage([14, 15, 16]);
const actualDaySevenDemand = illustrativeIceCreamDemand[6];
const originalCapacity = calculateCapacity(0);
const originalInventory = simulateInventory(100);
const demandChartData = illustrativeIceCreamDemand.map((demand, index) => ({
  day: index + 1,
  "Actual demand": demand,
  "Original forecast": originalIceCreamForecast,
  "Updated forecast": index === 6 ? revisedForecast : null,
}));

function SectionHeading({
  number,
  title,
  question,
}: {
  number: string;
  title: string;
  question: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start gap-x-4 gap-y-2">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-700 text-lg font-bold text-white">
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h2>
        <p className="mt-1 text-lg text-slate-600">{question}</p>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="min-w-0 border-l-4 border-blue-600 pl-4">
      <dt className="text-sm font-semibold text-slate-600 sm:text-base">
        {label}
      </dt>
      <dd className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
        {value}
        {unit && <span className="ml-1 text-lg font-semibold">{unit}</span>}
      </dd>
    </div>
  );
}

export function OscmWorkspace() {
  const [capacityTransfer, setCapacityTransfer] = useState(0);
  const [forecastUpdated, setForecastUpdated] = useState(false);
  const [dailyReplenishment, setDailyReplenishment] = useState(100);
  const [focusMode, setFocusMode] = useState(false);

  const capacity = useMemo(
    () => calculateCapacity(capacityTransfer),
    [capacityTransfer],
  );
  const inventory = useMemo(
    () => simulateInventory(dailyReplenishment),
    [dailyReplenishment],
  );
  const selectedForecast = forecastUpdated
    ? revisedForecast
    : originalIceCreamForecast;
  const selectedForecastError = absoluteError(
    actualDaySevenDemand,
    selectedForecast,
  );
  const originalForecastError = absoluteError(
    actualDaySevenDemand,
    originalIceCreamForecast,
  );
  const selectedFulfilment = Math.round((inventory.fulfilled / 45) * 100);
  const originalFulfilment = Math.round(
    (originalInventory.fulfilled / 45) * 100,
  );
  const selectedForecastErrorLabel = `${selectedForecastError} ${selectedForecastError === 1 ? "unit" : "units"}`;

  const reset = useCallback(() => {
    setCapacityTransfer(0);
    setForecastUpdated(false);
    setDailyReplenishment(100);
    setFocusMode(false);
    document.documentElement.classList.remove("oscm-presentation");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((current) => {
      const next = !current;
      document.documentElement.classList.toggle("oscm-presentation", next);
      return next;
    });
  }, []);

  useEffect(() => {
    return () => document.documentElement.classList.remove("oscm-presentation");
  }, []);

  const applyRevisedStrategy = () => {
    setCapacityTransfer(150);
    setForecastUpdated(true);
    setDailyReplenishment(0);
  };

  const inventoryChartData = [
    {
      day: "Opening",
      "Original strategy": openingIceCreamInventory,
      "Selected strategy": openingIceCreamInventory,
    },
    ...inventory.days.map((day, index) => ({
      day: `Day ${index + 1}`,
      "Original strategy": originalInventory.days[index].closing,
      "Selected strategy": day.closing,
    })),
  ];

  const capacityChartData = capacity.rows.map((row) => ({
    product: row.product,
    "Allocated capacity": row.allocated,
    "Required capacity": row.required,
  }));

  const results = [
    [
      "Capacity utilization",
      `${originalCapacity.utilization}%`,
      `${capacity.utilization}%`,
    ],
    [
      "Unmet workload",
      `${originalCapacity.unmet} hours`,
      `${capacity.unmet} hours`,
    ],
    [
      "Forecast error",
      `${originalForecastError} units`,
      selectedForecastErrorLabel,
    ],
    [
      "Closing inventory",
      `${originalInventory.closing} units`,
      `${inventory.closing} units`,
    ],
    ["Demand fulfilment", `${originalFulfilment}%`, `${selectedFulfilment}%`],
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-5 sm:px-7 sm:py-8 lg:px-10">
        <header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[.14em] text-red-700 uppercase">
                Amul IntelliChain · Operations and Supply Chain Management
              </p>
              <h1 className="mt-2 max-w-5xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Amul’s 2020 Supply Chain Disruption
              </h1>
              <p className="mt-3 text-lg text-slate-600 sm:text-xl">
                Explore how capacity, forecasts and inventory can respond when
                demand changes.
              </p>
            </div>
            <Button
              variant="outline"
              className="shrink-0"
              onClick={toggleFocusMode}
              aria-pressed={focusMode}
            >
              {focusMode ? (
                <Minimize2 className="mr-2 size-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="mr-2 size-4" aria-hidden="true" />
              )}
              {focusMode ? "Exit focus mode" : "Focus mode"}
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-900">
              Historical reports · April 2020
            </span>
            <span className="text-sm text-slate-600">
              Simulation figures below are illustrative teaching data.
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
              <p className="text-sm font-semibold text-blue-950 sm:text-base">
                Milk procurement
              </p>
              <p className="mt-1 text-3xl font-bold text-blue-900 sm:text-4xl">
                +15%
              </p>
              <p className="text-sm text-blue-950">year on year</p>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 sm:p-5">
              <p className="text-sm font-semibold text-red-950 sm:text-base">
                Ice cream sales
              </p>
              <p className="mt-1 text-3xl font-bold text-red-900 sm:text-4xl">
                −85%
              </p>
              <p className="text-sm text-red-950">reported decline</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
              <p className="text-sm font-semibold text-amber-950 sm:text-base">
                Pouched milk sales
              </p>
              <p className="mt-1 text-3xl font-bold text-amber-950 sm:text-4xl">
                140 → 125
              </p>
              <p className="text-sm text-amber-950">
                lakh litres per day · March to April
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-5xl text-base leading-relaxed text-slate-800 sm:text-lg">
            Rising milk procurement and changing product demand required Amul to
            reconsider its operational decisions.
          </p>
        </header>

        <section
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          aria-labelledby="capacity-heading"
        >
          <SectionHeading
            number="1"
            title="Capacity Planning"
            question="Can Amul use existing resources more efficiently?"
          />
          <div className="grid min-w-0 gap-7 lg:grid-cols-[minmax(280px,.7fr)_minmax(0,1.3fr)] lg:items-center">
            <div className="min-w-0 space-y-5">
              <div>
                <label
                  htmlFor="capacity-slider"
                  className="block text-lg font-bold"
                >
                  Move hours from ice cream to butter
                </label>
                <p className="mt-1 text-slate-600">
                  Transfer {capacityTransfer} of 150 resource-hours
                </p>
                <input
                  id="capacity-slider"
                  aria-label="Resource-hours transferred from ice cream to butter"
                  className="mt-4 w-full accent-blue-700"
                  type="range"
                  min="0"
                  max="150"
                  step="1"
                  value={capacityTransfer}
                  onChange={(event) =>
                    setCapacityTransfer(Number(event.target.value))
                  }
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>0 hours</span>
                  <span>150 hours</span>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
                <Metric
                  label="Used capacity"
                  value={`${capacity.used}`}
                  unit="hours"
                />
                <Metric
                  label="Utilization"
                  value={`${capacity.utilization}`}
                  unit="%"
                />
                <Metric
                  label="Idle capacity"
                  value={`${capacity.idle}`}
                  unit="hours"
                />
                <Metric
                  label="Unmet workload"
                  value={`${capacity.unmet}`}
                  unit="hours"
                />
              </dl>
              <p className="rounded-xl bg-emerald-50 p-4 text-base leading-relaxed font-semibold text-emerald-950">
                Reallocating compatible idle resources can improve utilization
                without increasing total capacity.
              </p>
            </div>
            <div className="min-w-0 rounded-2xl bg-slate-50 p-3 sm:p-5">
              <h3
                id="capacity-heading"
                className="px-2 text-lg font-bold sm:text-xl"
              >
                Allocated and required resource-hours
              </h3>
              <p className="px-2 text-sm text-slate-600">
                Illustrative hours per planning period · 1,000 total available
              </p>
              <div className="mt-3 h-[300px] min-w-0 sm:h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={capacityChartData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="product" tick={{ fontSize: 15 }} />
                    <YAxis width={48} tick={{ fontSize: 14 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 14, paddingTop: 10 }} />
                    <Bar
                      dataKey="Allocated capacity"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="Required capacity"
                      fill="#d97706"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="px-2 pb-2 text-sm text-slate-600">
                Capacity Utilization = Used Capacity / Total Available Capacity
                × 100
              </p>
            </div>
          </div>
          <p className="mt-5 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-600">
            Teaching assumption: only compatible resources, such as transferable
            labour or packaging resources, can move between activities.
            Dedicated manufacturing equipment may not be interchangeable. Milk
            and butter workload figures are illustrative; the historical
            procurement change is not a material-balance constraint.
          </p>
        </section>

        <section
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          aria-labelledby="forecast-heading"
        >
          <SectionHeading
            number="2"
            title="Demand Forecasting"
            question="How should Amul respond to the sudden decline in demand?"
          />
          <div className="grid min-w-0 gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)] lg:items-center">
            <div className="min-w-0 rounded-2xl bg-slate-50 p-3 sm:p-5">
              <h3
                id="forecast-heading"
                className="px-2 text-lg font-bold sm:text-xl"
              >
                Illustrative ice cream demand · units
              </h3>
              <p className="px-2 text-sm text-slate-600">
                Lockdown begins after Day 3
              </p>
              <div className="mt-3 h-[300px] min-w-0 sm:h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={demandChartData}
                    margin={{ top: 18, right: 18, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="day"
                      domain={[1, 7]}
                      ticks={[1, 2, 3, 4, 5, 6, 7]}
                      tickFormatter={(day: number) => `Day ${day}`}
                      tick={{ fontSize: 14 }}
                    />
                    <YAxis
                      width={40}
                      domain={[0, 110]}
                      tick={{ fontSize: 14 }}
                    />
                    <Tooltip labelFormatter={(day) => `Day ${day}`} />
                    <Legend wrapperStyle={{ fontSize: 14, paddingTop: 10 }} />
                    <ReferenceLine
                      x={3.5}
                      stroke="#d97706"
                      strokeDasharray="6 5"
                      label={{
                        value: "Lockdown",
                        position: "insideTopRight",
                        fill: "#92400e",
                        fontSize: 13,
                      }}
                    />
                    <Line
                      dataKey="Actual demand"
                      stroke="#2563eb"
                      strokeWidth={4}
                      dot={{ r: 5 }}
                    />
                    <Line
                      dataKey="Original forecast"
                      stroke="#c2410c"
                      strokeWidth={3}
                      strokeDasharray="8 6"
                      dot={false}
                    />
                    {forecastUpdated && (
                      <Line
                        dataKey="Updated forecast"
                        stroke="#15803d"
                        strokeWidth={5}
                        dot={{ r: 8 }}
                        connectNulls={false}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="min-w-0 space-y-5">
              <Button
                onClick={() => setForecastUpdated(true)}
                disabled={forecastUpdated}
                className="min-h-12 px-6 text-base"
              >
                {forecastUpdated ? "Forecast Updated" : "Update Forecast"}
              </Button>
              <div className="grid grid-cols-2 gap-y-5">
                <Metric label="Original forecast" value="100" unit="units" />
                <Metric
                  label="Actual demand"
                  value={`${actualDaySevenDemand}`}
                  unit="units"
                />
                <Metric
                  label="Selected forecast"
                  value={`${selectedForecast}`}
                  unit="units"
                />
                <Metric
                  label="Absolute error"
                  value={`${selectedForecastError}`}
                  unit={selectedForecastError === 1 ? "unit" : "units"}
                />
              </div>
              <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                <p className="font-semibold text-slate-800">
                  Moving Average = Sum of Recent Demand / Number of Observations
                </p>
                <p className="mt-2 text-lg font-bold text-emerald-800">
                  (14 + 15 + 16) / 3 = 15 units
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Absolute Error = |Actual Demand − Forecast Demand|
                </p>
              </div>
              <p className="rounded-xl bg-blue-50 p-4 text-base leading-relaxed font-semibold text-blue-950">
                Update forecasts when market conditions change; recent
                observations can reveal a new demand pattern.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                One illustrative Day 7 test observation, not evidence of general
                forecasting performance.
              </p>
            </div>
          </div>
        </section>

        <section
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          aria-labelledby="inventory-heading"
        >
          <SectionHeading
            number="3"
            title="Inventory Management"
            question="How can Amul prevent unnecessary inventory accumulation?"
          />
          <div className="grid min-w-0 gap-7 lg:grid-cols-[minmax(280px,.7fr)_minmax(0,1.3fr)] lg:items-center">
            <div className="min-w-0 space-y-5">
              <div>
                <label
                  htmlFor="replenishment-slider"
                  className="block text-lg font-bold"
                >
                  Daily replenishment
                </label>
                <p className="mt-1 text-slate-600">
                  Selected policy: {dailyReplenishment} units per day
                </p>
                <input
                  id="replenishment-slider"
                  aria-label="Daily replenishment in units"
                  className="mt-4 w-full accent-blue-700"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={dailyReplenishment}
                  onChange={(event) =>
                    setDailyReplenishment(Number(event.target.value))
                  }
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>0 units/day</span>
                  <span>100 units/day · original</span>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
                <Metric
                  label="Closing inventory"
                  value={`${inventory.closing}`}
                  unit="units"
                />
                <Metric
                  label="Stock coverage"
                  value={`${inventory.coverage}`}
                  unit="days"
                />
                <Metric
                  label="Demand fulfilment"
                  value={`${selectedFulfilment}`}
                  unit="%"
                />
                <Metric
                  label="Demand served"
                  value={`${inventory.fulfilled}`}
                  unit="of 45 units"
                />
              </dl>
              <div className="rounded-xl bg-emerald-50 p-4 text-base leading-relaxed font-semibold text-emerald-950">
                A temporary replenishment reduction avoids adding{" "}
                {originalInventory.totalReplenishment -
                  inventory.totalReplenishment}{" "}
                units over this period while maintaining customer fulfilment in
                the simulation.
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-slate-50 p-3 sm:p-5">
              <h3
                id="inventory-heading"
                className="px-2 text-lg font-bold sm:text-xl"
              >
                Inventory path · units
              </h3>
              <p className="px-2 text-sm text-slate-600">
                Opening stock and daily closing inventory · 3 days
              </p>
              <div className="mt-3 h-[300px] min-w-0 sm:h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={inventoryChartData}
                    margin={{ top: 12, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fontSize: 14 }} />
                    <YAxis width={48} tick={{ fontSize: 14 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 14, paddingTop: 10 }} />
                    <Line
                      dataKey="Original strategy"
                      stroke="#c2410c"
                      strokeWidth={4}
                      dot={{ r: 5 }}
                    />
                    <Line
                      dataKey="Selected strategy"
                      stroke="#2563eb"
                      strokeWidth={4}
                      dot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="px-2 pb-2 text-sm text-slate-700">
                Closing Inventory = Opening Inventory + Replenishment − Actual
                Sales
              </p>
            </div>
          </div>
          <p className="mt-5 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-600">
            Assumptions: 300 opening units, 15 units of daily demand, 100
            units/day original replenishment and a 3-day period. Resume
            replenishment as stock approaches an appropriate reorder point. No
            specific expiry or monetary savings are assumed.
          </p>
        </section>

        <section
          id="oscm-results"
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          aria-labelledby="results-heading"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold tracking-[.14em] text-emerald-800 uppercase">
                Results · live comparison
              </p>
              <h2
                id="results-heading"
                className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl"
              >
                Original and selected strategy
              </h2>
              <p className="mt-1 text-slate-600">
                The selected column updates as you change the demonstrations
                above.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={applyRevisedStrategy} className="min-h-11">
                <Sparkles className="mr-2 size-4" aria-hidden="true" />
                Apply Revised Strategy
              </Button>
              <Button variant="outline" onClick={reset} className="min-h-11">
                <RotateCcw className="mr-2 size-4" aria-hidden="true" />
                Reset Simulation
              </Button>
            </div>
          </div>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[600px] text-left text-base sm:text-lg">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-4 py-3 font-bold sm:px-5">Metric</th>
                  <th className="px-4 py-3 font-bold sm:px-5">
                    Original Strategy
                  </th>
                  <th className="px-4 py-3 font-bold text-blue-900 sm:px-5">
                    Selected Strategy
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map(([metric, original, selected]) => (
                  <tr key={metric} className="border-t border-slate-200">
                    <th scope="row" className="px-4 py-3 font-semibold sm:px-5">
                      {metric}
                    </th>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">
                      {original}
                    </td>
                    <td className="px-4 py-3 font-bold text-blue-900 sm:px-5">
                      {selected}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 rounded-2xl bg-slate-950 p-5 text-lg leading-relaxed font-semibold text-white sm:text-xl">
            Forecasting determines what is needed. Capacity planning determines
            what can be produced. Inventory management determines what should be
            stored.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            The three teaching scenarios illustrate separate decisions, not a
            fully integrated dairy production optimization model. Nothing here
            claims that Amul implemented IntelliChain or achieved these
            simulated results.
          </p>
        </section>

        <footer className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold">Historical references</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed sm:grid-cols-3">
            <li>
              <a
                className="font-medium text-blue-800 underline underline-offset-2"
                href="https://www.devdiscourse.com/article/business/1013596-milk-procurement-up-sales-falling-due-to-lockdown-gcmmf"
                target="_blank"
                rel="noreferrer"
              >
                Devdiscourse · procurement and sales during lockdown
              </a>
            </li>
            <li>
              <a
                className="font-medium text-blue-800 underline underline-offset-2"
                href="https://indianexpress.com/article/india/gujarat-50-jump-in-sales-of-gcmmf-product-during-lockdown-6368597/"
                target="_blank"
                rel="noreferrer"
              >
                The Indian Express · GCMMF product sales during lockdown
              </a>
            </li>
            <li>
              <a
                className="font-medium text-blue-800 underline underline-offset-2"
                href="https://economictimes.indiatimes.com/markets/expert-view/procurement-of-milk-from-farmers-up-15-in-april-rs-sodhi/articleshow/75218909.cms"
                target="_blank"
                rel="noreferrer"
              >
                The Economic Times · milk procurement up 15%
              </a>
            </li>
          </ul>
          <p className="mt-4 border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-500">
            Historical reports describe April 2020 context. Operational
            quantities, workloads, forecasts and inventory outcomes in this
            simulator are illustrative assumptions for classroom discussion
            only.
          </p>
        </footer>
      </div>
    </div>
  );
}
