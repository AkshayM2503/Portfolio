import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getWeatherCityMetrics,
  weatherCities,
  weatherDateRange,
  weatherLeadTimeMetrics,
  weatherLeadTimes,
  weatherOverview,
  weatherRollingSeries,
  type WeatherCity,
  type WeatherLeadTime,
} from "@/data/demos/weather";
import { DemoShell } from "./DemoShell";
import { Field, Stat, fieldClass, StepLabel } from "./controls";
import { useTheme } from "@/lib/theme";

const chartColors = { primary: "#8B5CF6", secondary: "#06B6D4" };

export function WeatherDemo({ initialOpen = false }: { initialOpen?: boolean }) {
  const [selectedCities, setSelectedCities] = useState<WeatherCity[]>([...weatherCities]);
  const [leadTime, setLeadTime] = useState<WeatherLeadTime>("All");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const cityMetrics = useMemo(
    () => getWeatherCityMetrics(selectedCities, leadTime),
    [selectedCities, leadTime],
  );
  const chartCityMetrics = useMemo(
    () =>
      cityMetrics.filter(
        (metric): metric is typeof metric & { mae: number } => metric.mae !== null,
      ),
    [cityMetrics],
  );
  const leadTimeChartData = useMemo(() => {
    const entries = Object.entries(weatherLeadTimeMetrics).map(([name, values]) => ({
      name,
      ...values,
    }));
    return leadTime === "All" ? entries : entries.filter((item) => item.name === leadTime);
  }, [leadTime]);
  const leadMetric = leadTime === "All" ? null : weatherLeadTimeMetrics[leadTime];

  function toggleCity(city: WeatherCity) {
    setSelectedCities((current) =>
      current.includes(city) ? current.filter((item) => item !== city) : [...current, city],
    );
  }

  return (
    <DemoShell
      title="Forecast accuracy explorer"
      intro="Compare the genuine weather dashboard snapshot across its ten Indian cities and published forecast horizons."
      initialOpen={initialOpen}
    >
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Field label="Cities to compare" htmlFor="weather-cities">
          <div
            id="weather-cities"
            className="grid grid-cols-2 gap-2 rounded-md border border-input bg-background/50 p-3 sm:grid-cols-3"
            data-testid="weather-city-filter"
          >
            {weatherCities.map((city) => (
              <label key={city} className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  data-testid={`weather-city-${city.toLowerCase()}`}
                  checked={selectedCities.includes(city)}
                  onChange={() => toggleCity(city)}
                  className="accent-primary"
                />
                {city}
              </label>
            ))}
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Field label="Forecast lead time" htmlFor="weather-lead">
            <select
              id="weather-lead"
              data-testid="weather-lead-select"
              className={fieldClass}
              value={leadTime}
              onChange={(event) => setLeadTime(event.target.value as WeatherLeadTime)}
            >
              {weatherLeadTimes.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field
            label="Available verification range"
            htmlFor="weather-date-range"
            hint="Only one genuine date range is present in the committed dashboard artifact."
          >
            <select
              id="weather-date-range"
              data-testid="weather-date-range-select"
              className={fieldClass}
              value={weatherDateRange}
              disabled
            >
              <option>{weatherDateRange}</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="weather-overview-stats">
        <Stat
          label="Verified rows"
          value={weatherOverview.verifiedRows.toLocaleString()}
          testId="weather-verified-rows"
          accent
        />
        <Stat
          label="Overall MAE"
          value={`${weatherOverview.overallMae.toFixed(3)} °C`}
          testId="weather-overall-mae"
        />
        <Stat
          label="Overall RMSE"
          value={`${weatherOverview.overallRmse.toFixed(3)} °C`}
          testId="weather-overall-rmse"
        />
        <Stat
          label="Cities covered"
          value={weatherOverview.citiesCovered}
          testId="weather-cities-covered"
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <StepLabel>City comparison · MAE</StepLabel>
          {chartCityMetrics.length > 0 ? (
            <div className="h-72 w-full" data-testid="weather-city-mae-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartCityMetrics}
                  layout="vertical"
                  margin={{ top: 8, right: 12, left: 12, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.1)"}
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    unit=" °C"
                    tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="city"
                    width={76}
                    tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 11 }}
                  />
                  <Tooltip formatter={(value: number) => [`${value.toFixed(3)} °C`, "MAE"]} />
                  <Bar dataKey="mae" name="MAE" fill={chartColors.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              message={
                selectedCities.length === 0
                  ? "Select at least one city to compare."
                  : "No MAE data available for the selected cities and lead time."
              }
              testId="weather-city-empty-state"
            />
          )}
        </div>
        <div>
          <StepLabel>Forecast error by lead time</StepLabel>
          <div className="h-72 w-full" data-testid="weather-lead-time-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leadTimeChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.1)"}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 10 }}
                />
                <YAxis unit=" °C" tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 11 }} />
                <Tooltip formatter={(value: number) => [`${value.toFixed(3)} °C`, "MAE"]} />
                <Bar
                  dataKey="mae"
                  name="MAE"
                  fill={chartColors.secondary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {leadMetric && (
            <p
              className="mt-2 text-xs text-muted-foreground"
              data-testid="weather-selected-lead-metric"
            >
              Selected horizon: {leadTime} · {leadMetric.mae.toFixed(3)} °C MAE
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 overflow-x-auto">
        <StepLabel>City comparison table</StepLabel>
        <table
          className="w-full min-w-[660px] text-left text-sm"
          data-testid="weather-city-comparison-table"
        >
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b border-border">
              <th className="py-2 font-medium">City</th>
              <th className="py-2 font-medium">MAE</th>
              <th className="py-2 font-medium">Forecast lead time</th>
              <th className="py-2 font-medium">Verification range</th>
            </tr>
          </thead>
          <tbody>
            {cityMetrics.map((metric) => (
              <tr key={metric.city} className="border-b border-border/60">
                <td className="py-2 font-medium">{metric.city}</td>
                <td className={metric.mae === null ? "py-2 text-muted-foreground" : "py-2"}>
                  {metric.mae === null ? "Unavailable" : `${metric.mae.toFixed(3)} °C`}
                </td>
                <td className="py-2">
                  {leadTime === "All" ? "All published horizons" : leadTime}
                </td>
                <td className="py-2">{weatherDateRange}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8">
        <StepLabel>Rolling accuracy snapshot</StepLabel>
        <div className="h-64 w-full" data-testid="weather-rolling-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={[...weatherRollingSeries]}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.1)"}
              />
              <XAxis
                dataKey="date"
                tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 11 }}
              />
              <YAxis unit=" °C" tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 11 }} />
              <Tooltip formatter={(value: number) => [`${value.toFixed(3)} °C`, "MAE"]} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="rolling7Mae"
                name="7-day rolling MAE"
                stroke={chartColors.primary}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="rolling30Mae"
                name="30-day rolling MAE"
                stroke={chartColors.secondary}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DemoShell>
  );
}

function EmptyState({ message, testId }: { message: string; testId: string }) {
  return (
    <p
      className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground"
      data-testid={testId}
    >
      {message}
    </p>
  );
}