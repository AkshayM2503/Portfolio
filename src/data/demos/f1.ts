/**
 * Genuine values transcribed from the committed F1 dashboard screenshots.
 *
 * The original 14 CSV files, PostgreSQL tables, and SQL views are not present
 * in this repository. We therefore retain only exact values visible in the
 * project artifacts and keep unavailable fields null instead of fabricating
 * drivers, teams, races, seasons, or model factors.
 */
export type F1DriverMetric = {
  name: string;
  raceStarts: number | null;
  wins: number | null;
  podiums: number | null;
  avgFinish: number | null;
  podiumRate: number | null;
  recentPoints: number | null;
  recentWins: number | null;
  recentAvgFinish: number | null;
};

export const f1Drivers: F1DriverMetric[] = [
  { name: "Lewis Hamilton", raceStarts: 345, wins: 104, podiums: 200, avgFinish: 4.94, podiumRate: 57.97, recentPoints: 80, recentWins: 1, recentAvgFinish: 3 },
  { name: "Michael Schumacher", raceStarts: 308, wins: 91, podiums: 155, avgFinish: 6.88, podiumRate: 50.32, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Max Verstappen", raceStarts: 198, wins: 61, podiums: 107, avgFinish: 5.75, podiumRate: 54.04, recentPoints: 88, recentWins: 2, recentAvgFinish: 2.8 },
  { name: "Sebastian Vettel", raceStarts: 300, wins: 53, podiums: 122, avgFinish: 7.09, podiumRate: 40.67, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Alain Prost", raceStarts: 202, wins: 51, podiums: 106, avgFinish: 7.5, podiumRate: 52.48, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Ayrton Senna", raceStarts: 162, wins: 41, podiums: 80, avgFinish: 8.26, podiumRate: 49.38, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Fernando Alonso", raceStarts: 393, wins: 32, podiums: 106, avgFinish: 8.44, podiumRate: 26.97, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Nigel Mansell", raceStarts: 192, wins: 31, podiums: 59, avgFinish: 11.24, podiumRate: 30.73, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Jackie Stewart", raceStarts: 100, wins: 27, podiums: 43, avgFinish: 7.41, podiumRate: 43, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Jim Clark", raceStarts: 73, wins: 25, podiums: 32, avgFinish: 7.1, podiumRate: 43.84, recentPoints: null, recentWins: null, recentAvgFinish: null },
  { name: "Niki Lauda", raceStarts: 174, wins: 25, podiums: 54, avgFinish: 10.91, podiumRate: 31.03, recentPoints: null, recentWins: null, recentAvgFinish: null },
];

export const f1RecentFormDrivers = [
  { name: "Max Verstappen", recentPoints: 88, recentWins: 2, avgFinish: 2.8, lastTwoAvgFinish: 3.5 },
  { name: "Lewis Hamilton", recentPoints: 80, recentWins: 1, avgFinish: 3, lastTwoAvgFinish: 2 },
  { name: "Oscar Piastri", recentPoints: 71, recentWins: 1, avgFinish: 3.8, lastTwoAvgFinish: 2.5 },
  { name: "Lando Norris", recentPoints: 70, recentWins: 0, avgFinish: 5.8, lastTwoAvgFinish: 2.5 },
  { name: "George Russell", recentPoints: 57, recentWins: 1, avgFinish: 7, lastTwoAvgFinish: 13.5 },
] as const;

export const f1Constructors = [
  { name: "Ferrari", points: 10792, wins: 246, podiums: 829 },
  { name: "Mercedes", points: 7523, wins: 127, podiums: 294 },
  { name: "Red Bull", points: 7488, wins: 120, podiums: 277 },
  { name: "McLaren", points: 6731, wins: 181, podiums: 498 },
  { name: "Williams", points: 3628, wins: 114, podiums: 314 },
] as const;

export const f1Overview = {
  totalDrivers: 859,
  totalRaceStarts: 26539,
  totalWins: 1117,
  totalPodiums: 3364,
  totalConstructors: 211,
  totalRaces: 1125,
  averageFinish: 12.81,
  seasonRange: "Unavailable in the committed dashboard snapshot",
} as const;

export const predictionWeights = [
  { key: "circuit", label: "Circuit performance", defaultWeight: 30 },
  { key: "form", label: "Recent form", defaultWeight: 30 },
  { key: "qualifying", label: "Qualifying performance", defaultWeight: 15 },
  { key: "racecraft", label: "Racecraft", defaultWeight: 15 },
  { key: "strategy", label: "Strategy", defaultWeight: 10 },
] as const;

export type FactorKey = (typeof predictionWeights)[number]["key"];
export type PredictionRow = {
  name: string;
  overallScore: number;
  factorScores: Partial<Record<FactorKey, number>>;
};

export const predictionRows: PredictionRow[] = [
  { name: "Max Verstappen", overallScore: 67.48, factorScores: { circuit: 53.48, form: 85.6 } },
  { name: "Lewis Hamilton", overallScore: 66.33, factorScores: { circuit: 59.23, form: 80.82 } },
  { name: "Ayrton Senna", overallScore: 52.55, factorScores: { circuit: 48.26, form: 43.5 } },
  { name: "Jean-Marc Gounon", overallScore: 50.25, factorScores: { circuit: 40.67, form: 43.5 } },
  { name: "Jean-Denis Délétraz", overallScore: 49.45, factorScores: { circuit: 38, form: 43.5 } },
];

export const f1AvailableFilters = {
  seasons: [] as string[],
  circuits: [] as string[],
  constructors: f1Constructors.map((constructor) => constructor.name),
};

export function normalizeWeights(rawWeights: Record<FactorKey, number>) {
  const total = Object.values(rawWeights).reduce((sum, weight) => sum + weight, 0);
  return predictionWeights.reduce(
    (normalized, factor) => ({
      ...normalized,
      [factor.key]: total === 0 ? 0 : (rawWeights[factor.key] / total) * 100,
    }),
    {} as Record<FactorKey, number>,
  );
}

export function hasCompleteFactorData(row: PredictionRow) {
  return predictionWeights.every((factor) => row.factorScores[factor.key] !== undefined);
}