
import type { ComponentType } from "react";
import { WeatherDemo } from "./WeatherDemo";
import { F1Demo } from "./F1Demo";
import { EcommerceDemo } from "./EcommerceDemo";
import { FraudDemo } from "./FraudDemo";
import { MedConnectDemo } from "./MedConnectDemo";
import { SolubilityDemo } from "./SolubilityDemo";

type ProjectDemoProps = {
  initialOpen?: boolean;
};

const demosBySlug: Record<
  string,
  ComponentType<ProjectDemoProps>
> = {
  "weather-forecast-accuracy-analytics": WeatherDemo,
  "formula-1-analytics-driver-prediction": F1Demo,
  "e-commerce-analytics": EcommerceDemo,
  "fraud-detection-system": FraudDemo,
  "chemical-solubility-prediction": SolubilityDemo,
  "smart-medicine-dispensing-atm": MedConnectDemo,
};

export function ProjectDemo({
  slug,
  initialOpen = false,
}: {
  slug: string;
  initialOpen?: boolean;
}) {
  const Demo = demosBySlug[slug];

  return Demo ? <Demo initialOpen={initialOpen} /> : null;
}
