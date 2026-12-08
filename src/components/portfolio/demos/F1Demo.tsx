import { useMemo, useState } from "react";
import {
  f1AvailableFilters,
  f1Constructors,
  f1Drivers,
  f1Overview,
  f1RecentFormDrivers,
  normalizeWeights,
  predictionRows,
  predictionWeights,
  type FactorKey,
} from "@/data/demos/f1";
import { DemoShell } from "./DemoShell";
import { Field, Stat, StepLabel, fieldClass } from "./controls";

type WeightState = Record<FactorKey, number>;
const initialWeights: WeightState = Object.fromEntries(
  predictionWeights.map((factor) => [factor.key, factor.defaultWeight]),
) as WeightState;

export function F1Demo({ initialOpen = false }: { initialOpen?: boolean }) {
  const [selectedDriver, setSelectedDriver] = useState("All drivers");
  const [selectedConstructor, setSelectedConstructor] = useState("All constructors");
  const [weights, setWeights] = useState<WeightState>(initialWeights);
  const normalizedWeights = useMemo(() => normalizeWeights(weights), [weights]);
  const visibleDrivers =
    selectedDriver === "All drivers"
      ? f1Drivers
      : f1Drivers.filter((driver) => driver.name === selectedDriver);
  const visibleConstructors =
    selectedConstructor === "All constructors"
      ? f1Constructors
      : f1Constructors.filter((constructor) => constructor.name === selectedConstructor);

  function updateWeight(key: FactorKey, value: number) {
    setWeights((current) => ({ ...current, [key]: value }));
  }

  return (
    <DemoShell
      title="F1 data analytics & driver ranking"
      intro="Explore genuine driver and constructor aggregates from the committed dashboard artifacts, with the original five-factor weighting controls preserved."
      initialOpen={initialOpen}
    >
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Driver filter" htmlFor="f1-driver">
          <select
            id="f1-driver"
            data-testid="f1-driver-select"
            className={fieldClass}
            value={selectedDriver}
            onChange={(event) => setSelectedDriver(event.target.value)}
          >
            <option>All drivers</option>
            {f1Drivers.map((driver) => (
              <option key={driver.name}>{driver.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Constructor/team filter" htmlFor="f1-constructor">
          <select
            id="f1-constructor"
            data-testid="f1-constructor-select"
            className={fieldClass}
            value={selectedConstructor}
            onChange={(event) => setSelectedConstructor(event.target.value)}
          >
            <option>All constructors</option>
            {f1AvailableFilters.constructors.map((constructor) => (
              <option key={constructor}>{constructor}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="f1-overview-stats">
        <Stat
          label="Drivers"
          value={f1Overview.totalDrivers.toLocaleString()}
          testId="f1-total-drivers"
          accent
        />
        <Stat
          label="Race starts"
          value={f1Overview.totalRaceStarts.toLocaleString()}
          testId="f1-race-starts"
        />
        <Stat label="Wins" value={f1Overview.totalWins.toLocaleString()} testId="f1-total-wins" />
        <Stat
          label="Podiums"
          value={f1Overview.totalPodiums.toLocaleString()}
          testId="f1-total-podiums"
        />
      </div>

      <div className="mt-8 overflow-x-auto">
        <StepLabel>Driver performance from dashboard snapshot</StepLabel>
        <table className="w-full min-w-[760px] text-left text-sm" data-testid="f1-driver-table">
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b border-border">
              <th className="py-2 font-medium">Driver</th>
              <th className="py-2 font-medium">Race starts</th>
              <th className="py-2 font-medium">Wins</th>
              <th className="py-2 font-medium">Podiums</th>
              <th className="py-2 font-medium">Avg finish</th>
              <th className="py-2 font-medium">Podium rate</th>
            </tr>
          </thead>
          <tbody>
            {visibleDrivers.map((driver) => (
              <tr key={driver.name} className="border-b border-border/60">
                <td className="py-2 font-medium">{driver.name}</td>
                <td className="py-2">{formatValue(driver.raceStarts)}</td>
                <td className="py-2">{formatValue(driver.wins)}</td>
                <td className="py-2">{formatValue(driver.podiums)}</td>
                <td className="py-2">{formatValue(driver.avgFinish)}</td>
                <td className="py-2">
                  {driver.podiumRate === null ? "Unavailable" : `${driver.podiumRate.toFixed(2)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <StepLabel>Recent form · latest five races</StepLabel>
          <div className="overflow-x-auto">
            <table
              className="w-full min-w-[540px] text-left text-sm"
              data-testid="f1-recent-form-table"
            >
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-2 font-medium">Driver</th>
                  <th className="py-2 font-medium">Points</th>
                  <th className="py-2 font-medium">Wins</th>
                  <th className="py-2 font-medium">Avg finish</th>
                  <th className="py-2 font-medium">Last 2 avg</th>
                </tr>
              </thead>
              <tbody>
                {f1RecentFormDrivers.map((driver) => (
                  <tr key={driver.name} className="border-b border-border/60">
                    <td className="py-2">{driver.name}</td>
                    <td className="py-2">{formatValue(driver.recentPoints)}</td>
                    <td className="py-2">{formatValue(driver.recentWins)}</td>
                    <td className="py-2">{formatValue(driver.avgFinish)}</td>
                    <td className="py-2">{formatValue(driver.lastTwoAvgFinish)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <StepLabel>Constructor performance</StepLabel>
          <div className="overflow-x-auto">
            <table
              className="w-full min-w-[500px] text-left text-sm"
              data-testid="f1-constructor-table"
            >
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-2 font-medium">Constructor</th>
                  <th className="py-2 font-medium">Points</th>
                  <th className="py-2 font-medium">Wins</th>
                  <th className="py-2 font-medium">Podiums</th>
                </tr>
              </thead>
              <tbody>
                {visibleConstructors.map((constructor) => (
                  <tr key={constructor.name} className="border-b border-border/60">
                    <td className="py-2">{constructor.name}</td>
                    <td className="py-2">{formatValue(constructor.points)}</td>
                    <td className="py-2">{formatValue(constructor.wins)}</td>
                    <td className="py-2">{formatValue(constructor.podiums)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <StepLabel>Original scoring weights</StepLabel>
          <div className="space-y-4" data-testid="f1-weight-controls">
            {predictionWeights.map((factor) => (
              <label key={factor.key} className="block" data-testid={`f1-weight-${factor.key}`}>
                <div className="flex justify-between text-xs">
                  <span>{factor.label}</span>
                  <span className="font-mono text-muted-foreground">
                    {normalizedWeights[factor.key].toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={weights[factor.key]}
                  data-testid={`f1-weight-slider-${factor.key}`}
                  aria-label={factor.label}
                  onChange={(event) => updateWeight(factor.key, Number(event.target.value))}
                  className="mt-2 w-full accent-primary"
                />
              </label>
            ))}
          </div>
        </div>
        <div>
          <StepLabel>Original and adjusted ranking</StepLabel>
          <div className="space-y-2" data-testid="f1-ranking-list">
            {predictionRows.map((row, index) => (
              <div
                key={row.name}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-muted-foreground">{index + 1}</span>
                  {row.name}
                </span>
                <span className="font-mono text-xs">{row.overallScore.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DemoShell>
  );
}

function formatValue(value: number | null) {
  return value === null
    ? "Unavailable"
    : Number.isInteger(value)
      ? value.toLocaleString()
      : value.toFixed(2);
}
