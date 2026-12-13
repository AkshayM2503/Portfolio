
import { useState } from "react";
import { ExternalLink, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getProjectBySlug,
  isValidDashboardEmbedUrl,
} from "@/data/projects";
import { DemoShell } from "./DemoShell";
import { Field, fieldClass } from "./controls";

const models = [
  {
    id: "random-forest",
    name: "Random Forest",
    type: "Traditional Machine Learning",
    r2: 0.8972,
    mae: 0.4364,
    rmse: 0.6295,
    accuracy: 0.7736,
    macroF1: 0.7598,
  },
  {
    id: "xgboost",
    name: "XGBoost",
    type: "Gradient Boosting",
    r2: 0.9199,
    mae: 0.4180,
    rmse: 0.5556,
    accuracy: 0.7799,
    macroF1: 0.7694,
  },
  {
    id: "dual-head-gnn",
    name: "Dual-Head GNN",
    type: "Graph Neural Network",
    r2: 0.8443,
    mae: 0.5985,
    rmse: 0.7744,
    accuracy: 0.7547,
    macroF1: 0.7351,
  },
];

const datasetMetrics = [
  ["1,128", "Molecules"],
  ["0.9199", "Best regression R²"],
  ["77.99%", "Best classification accuracy"],
  ["96.20%", "Initial GAN validity"],
];

const graphMetrics = [
  ["Total nodes", "14,991"],
  ["Total edges", "30,856"],
  ["Node features", "28"],
  ["Edge features", "7"],
  ["Average atoms per molecule", "13.29"],
  ["Maximum atoms per molecule", "55"],
];

const generationMetrics = [
  ["Requested samples", "500"],
  ["Initially valid samples", "481"],
  ["Initial validity rate", "96.20%"],
  ["Unique valid outputs", "65"],
  ["Connected valid outputs", "0"],
  ["Novelty against training set", "100%"],
  ["Novelty against test set", "100%"],
];

const connectedGanMetrics = [
  ["Training epochs", "100"],
  ["Average generated atoms", "12.8"],
  ["Valence penalty", "0.20"],
  ["Generator loss", "0.86"],
  ["Critic loss", "-1.14"],
];

function percentage(value: number) {
  return `${(value * 100).toFixed(2)}%`;
}

export function SolubilityDemo({
  initialOpen = false,
}: {
  initialOpen?: boolean;
}) {
  const [selectedModel, setSelectedModel] = useState("xgboost");

  const model =
    models.find((item) => item.id === selectedModel) ?? models[1];

  const dashboardUrl =
    getProjectBySlug("chemical-solubility-prediction")
      ?.dashboardEmbedUrl ?? "";

  const hasLiveDashboard =
    isValidDashboardEmbedUrl(dashboardUrl);

  return (
    <DemoShell
      initialOpen={initialOpen}
      title="Molecular solubility analytics explorer"
      intro="Compare machine learning and graph neural network performance, explore molecular graph statistics, and examine molecular generation results."
    >

      {/* Overview metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {datasetMetrics.map(([value, label]) => (
          <div
            key={label}
            className="rounded-md border border-border bg-background p-3"
          >
            <p className="font-display text-xl font-semibold">
              {value}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Model performance explorer */}
      <div className="mt-6">
        <h3 className="font-display text-lg font-semibold">
          Model performance explorer
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          Select a model to examine its regression and
          classification performance.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">

          {/* Model selection */}
          <div className="rounded-md border border-border bg-background p-4">
            <Field
              label="Select machine learning model"
              htmlFor="solubility-model"
            >
              <select
                id="solubility-model"
                className={fieldClass}
                value={selectedModel}
                onChange={(event) =>
                  setSelectedModel(event.target.value)
                }
              >
                {models.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="mt-4">
              <p className="text-xs text-muted-foreground">
                Model architecture
              </p>

              <p className="mt-1 text-sm font-semibold">
                {model.type}
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>Regression R²</span>
                <span className="font-semibold">
                  {model.r2.toFixed(4)}
                </span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{
                    width: `${model.r2 * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>Classification accuracy</span>
                <span className="font-semibold">
                  {percentage(model.accuracy)}
                </span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-secondary transition-all duration-300"
                  style={{
                    width: `${model.accuracy * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Selected model metrics */}
          <div
            className="rounded-md border border-border bg-background p-4"
            aria-live="polite"
          >
            <p className="text-xs text-muted-foreground">
              Experimental model performance
            </p>

            <h4 className="mt-2 font-display text-lg font-semibold">
              {model.name}
            </h4>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt>Regression R²</dt>
                <dd className="font-semibold">
                  {model.r2.toFixed(4)}
                </dd>
              </div>

              <div className="flex justify-between gap-2">
                <dt>Mean Absolute Error</dt>
                <dd className="font-semibold">
                  {model.mae.toFixed(4)}
                </dd>
              </div>

              <div className="flex justify-between gap-2">
                <dt>Root Mean Squared Error</dt>
                <dd className="font-semibold">
                  {model.rmse.toFixed(4)}
                </dd>
              </div>

              <div className="flex justify-between gap-2">
                <dt>Classification accuracy</dt>
                <dd className="font-semibold">
                  {percentage(model.accuracy)}
                </dd>
              </div>

              <div className="flex justify-between gap-2">
                <dt>Macro F1-score</dt>
                <dd className="font-semibold">
                  {model.macroF1.toFixed(4)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Comparative model performance */}
      <div className="mt-6 rounded-md border border-border bg-background p-4">
        <h3 className="font-display text-lg font-semibold">
          Model comparison
        </h3>

        <p className="mt-1 text-xs text-muted-foreground">
          Comparative regression and classification results.
        </p>

        <div className="mt-5 space-y-5">
          {models.map((item) => (
            <div key={item.id}>
              <p className="mb-2 text-sm font-semibold">
                {item.name}
              </p>

              <div className="space-y-2">
                <div className="grid grid-cols-[5rem_1fr_4rem] items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    R²
                  </span>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${item.r2 * 100}%`,
                      }}
                    />
                  </div>

                  <span className="text-right text-xs font-medium">
                    {item.r2.toFixed(4)}
                  </span>
                </div>

                <div className="grid grid-cols-[5rem_1fr_4rem] items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Accuracy
                  </span>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-secondary"
                      style={{
                        width: `${item.accuracy * 100}%`,
                      }}
                    />
                  </div>

                  <span className="text-right text-xs font-medium">
                    {percentage(item.accuracy)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-2 py-3 font-medium">Model</th>
                <th className="px-2 py-3 font-medium">R²</th>
                <th className="px-2 py-3 font-medium">MAE</th>
                <th className="px-2 py-3 font-medium">RMSE</th>
                <th className="px-2 py-3 font-medium">Accuracy</th>
                <th className="px-2 py-3 font-medium">Macro F1</th>
              </tr>
            </thead>

            <tbody>
              {models.map((item) => (
                <tr
                  key={item.id}
                  className={`border-b border-border last:border-0 ${
                    item.id === selectedModel
                      ? "bg-primary/10"
                      : ""
                  }`}
                >
                  <td className="px-2 py-3 font-medium">
                    {item.name}
                  </td>

                  <td className="px-2 py-3">
                    {item.r2.toFixed(4)}
                  </td>

                  <td className="px-2 py-3">
                    {item.mae.toFixed(4)}
                  </td>

                  <td className="px-2 py-3">
                    {item.rmse.toFixed(4)}
                  </td>

                  <td className="px-2 py-3">
                    {percentage(item.accuracy)}
                  </td>

                  <td className="px-2 py-3">
                    {item.macroF1.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Molecular graph statistics and generation */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">

        <div className="rounded-md border border-border bg-background p-4">
          <h3 className="font-display text-lg font-semibold">
            Molecular graph statistics
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Delaney ESOL molecular graph representations.
          </p>

          <dl className="mt-4 space-y-3 text-sm">
            {graphMetrics.map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3"
              >
                <dt className="text-muted-foreground">
                  {label}
                </dt>

                <dd className="font-semibold">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-md border border-border bg-background p-4">
          <h3 className="font-display text-lg font-semibold">
            Molecular generation
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Initial GAN experimental results.
          </p>

          <dl className="mt-4 space-y-3 text-sm">
            {generationMetrics.map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3"
              >
                <dt className="text-muted-foreground">
                  {label}
                </dt>

                <dd className="font-semibold">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Connectivity-focused GAN */}
      <div className="mt-6 rounded-md border border-border bg-background p-4">
        <h3 className="font-display text-lg font-semibold">
          Connectivity-focused GAN
        </h3>

        <p className="mt-1 text-xs text-muted-foreground">
          Training diagnostics from the connectivity-focused
          molecular generation experiment.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {connectedGanMetrics.map(([label, value]) => (
            <div
              key={label}
              className="rounded-md border border-border p-3"
            >
              <p className="font-display text-lg font-semibold">
                {value}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {label}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Molecular connectivity was identified as a limitation
          of the initial GAN. Connectivity-focused training
          and valence penalties were investigated, but these
          training diagnostics do not establish final molecular
          validity or connectivity.
        </p>
      </div>

      {/* Experimental results disclaimer */}
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        This interactive explorer presents precomputed experimental
        results and does not perform live molecular inference.
      </p>

      {/* Live dashboard banner — same layout as Fraud Detection */}
      <div className="mt-6 flex flex-col gap-4 rounded-lg border border-primary/30 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-start gap-3">
          <FlaskConical
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />

          <div>
            <p className="text-sm font-semibold text-foreground">
              Explore the full ML project
            </p>

            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Molecular solubility prediction, model evaluation,
              and molecular generation.
            </p>
          </div>
        </div>

        {hasLiveDashboard ? (
          <Button
            asChild
            size="sm"
            className="shrink-0"
          >
            <a
              href={dashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Live Dashboard
              <ExternalLink
                aria-hidden="true"
                className="size-4"
              />
            </a>
          </Button>
        ) : (
          <Button
            size="sm"
            className="shrink-0"
            disabled
            title="Live dashboard URL has not been configured"
          >
            Open Live Dashboard
            <ExternalLink
              aria-hidden="true"
              className="size-4"
            />
          </Button>
        )}
      </div>

    </DemoShell>
  );
}
