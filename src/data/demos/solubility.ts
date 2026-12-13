
export const datasetStats = {
  name: "Delaney ESOL",
  molecules: 1128,
  nodeFeatures: 28,
  edgeFeatures: 7,
  totalNodes: 14991,
  totalEdges: 30856,
  minAtoms: 1,
  maxAtoms: 55,
  averageAtoms: 13.29,
};

export const solubilityModels = [
  {
    id: "random-forest",
    name: "Random Forest",
    type: "Traditional Machine Learning",
    regression: {
      r2: 0.8972,
      mae: 0.4364,
      rmse: 0.6295,
    },
    classification: {
      accuracy: 0.7736,
      macroF1: 0.7598,
    },
  },
  {
    id: "xgboost",
    name: "XGBoost",
    type: "Gradient Boosting",
    regression: {
      r2: 0.9199,
      mae: 0.4180,
      rmse: 0.5556,
    },
    classification: {
      accuracy: 0.7799,
      macroF1: 0.7694,
    },
  },
  {
    id: "dual-head-gnn",
    name: "Dual-Head GNN",
    type: "Graph Neural Network",
    regression: {
      r2: 0.8443,
      mae: 0.5985,
      rmse: 0.7744,
    },
    classification: {
      accuracy: 0.7547,
      macroF1: 0.7351,
    },
  },
] as const;

export const generationMetrics = {
  requested: 500,
  valid: 481,
  validity: 0.962,
  connectedValid: 0,
  uniqueValid: 65,
  noveltyAgainstTrain: 1.0,
  noveltyAgainstTest: 1.0,
};

export const connectedGanMetrics = {
  epochs: 100,
  averageAtoms: 12.8,
  valencePenalty: 0.20,
  generatorLoss: 0.86,
  criticLoss: -1.14,
};

export const formatPercentage = (value: number) =>
  `${(value * 100).toFixed(2)}%`;
