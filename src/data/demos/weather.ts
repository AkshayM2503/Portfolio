export const weatherCities = [
  "Kochi",
  "Pune",
  "Bengaluru",
  "Chennai",
  "Mumbai",
  "Kolkata",
  "Ahmedabad",
  "Hyderabad",
  "Delhi",
  "Jaipur",
] as const;

export type WeatherCity = (typeof weatherCities)[number];

export const weatherDateRange = "28–30 October 2026";
export const weatherLeadTimes = ["All", "0–24 hours", "24–48 hours", "48–72 hours"] as const;
export type WeatherLeadTime = (typeof weatherLeadTimes)[number];
export type PublishedLeadTime = Exclude<WeatherLeadTime, "All">;

export type WeatherCityMetric = {
  city: WeatherCity;
  mae: number;
  rollingMae: number | null;
  rmse: number | null;
  byLeadTime: Record<PublishedLeadTime, number | null>;
};

export const weatherOverview = {
  verifiedRows: 4485,
  overallMae: 1.054,
  overallRmse: 1.463,
  citiesCovered: 10,
} as const;

export const weatherCityMetrics: WeatherCityMetric[] = [
  {
    city: "Kochi",
    mae: 0.505,
    rollingMae: 0.393,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.505, "24–48 hours": 0.542, "48–72 hours": 0.732 },
  },
  {
    city: "Pune",
    mae: 0.81,
    rollingMae: 0.674,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.810, "24–48 hours": 0.709, "48–72 hours": 0.838 },
  },
  {
    city: "Bengaluru",
    mae: 0.864,
    rollingMae: 0.748,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.864, "24–48 hours": 0.763, "48–72 hours": 1.206 },
  },
  {
    city: "Chennai",
    mae: 0.878,
    rollingMae: 0.87,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.878, "24–48 hours": 0.834, "48–72 hours": 1.589 },
  },
  {
    city: "Mumbai",
    mae: 0.883,
    rollingMae: 0.734,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.883, "24–48 hours": 0.870, "48–72 hours": 1.606 },
  },
  {
    city: "Kolkata",
    mae: 0.928,
    rollingMae: null,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.928, "24–48 hours": 0.878, "48–72 hours": 1.648 },
  },
  {
    city: "Ahmedabad",
    mae: 0.973,
    rollingMae: 0.897,
    rmse: null,
    byLeadTime: { "0–24 hours": 0.973, "24–48 hours": 1.272, "48–72 hours": 1.875 },
  },
  {
    city: "Hyderabad",
    mae: 1.099,
    rollingMae: 1.005,
    rmse: null,
    byLeadTime: { "0–24 hours": 1.099, "24–48 hours": 1.300, "48–72 hours": 2.167 },
  },
  {
    city: "Delhi",
    mae: 1.76,
    rollingMae: null,
    rmse: null,
    byLeadTime: { "0–24 hours": 1.760, "24–48 hours": 1.984, "48–72 hours": 3.030 },
  },
  {
    city: "Jaipur",
    mae: 1.883,
    rollingMae: null,
    rmse: null,
    byLeadTime: { "0–24 hours": 1.883, "24–48 hours": 2.256, "48–72 hours": 3.106 },
  },
];

export const weatherLeadTimeMetrics: Record<
  PublishedLeadTime,
  { mae: number; rollingMae: number }
> = {
  "0–24 hours": { mae: 0.8, rollingMae: 0.753 },
  "24–48 hours": { mae: 1.124, rollingMae: 1.025 },
  "48–72 hours": { mae: 1.795, rollingMae: 1.795 },
};

export const weatherRollingSeries = [
  { date: "28 Oct", rolling7Mae: 0.713, rolling30Mae: 0.713 },
  { date: "29 Oct", rolling7Mae: 0.756, rolling30Mae: 0.756 },
  { date: "30 Oct", rolling7Mae: 1.241, rolling30Mae: 1.241 },
] as const;

export function getWeatherCityMetrics(
  selectedCities: WeatherCity[],
  leadTime: WeatherLeadTime = "All",
) {
  return weatherCityMetrics
    .filter((metric) => selectedCities.includes(metric.city))
    .map((metric) => ({
      ...metric,
      mae: leadTime === "All" ? metric.mae : metric.byLeadTime[leadTime],
    }));
}