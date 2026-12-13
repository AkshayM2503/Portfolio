import { useState } from "react";
import { Button } from "@/components/ui/button";
import { countries, grossSales, productSales, money, estimateProfit } from "@/data/demos/ecommerce";
import { DemoShell } from "./DemoShell";
import { Field, fieldClass } from "./controls";

export function EcommerceDemo({ initialOpen = false }: { initialOpen?: boolean }) {
  const [country, setCountry] = useState(countries[0].name);
  const [cost, setCost] = useState(60);
  const market = countries.find(c => c.name === country) ?? countries[0];
  const result = estimateProfit(cost);
  const metrics = [
    ["536,641", "Cleaned transaction records"],
    ["£10.63M", "Gross merchandise sales"],
    ["38", "Countries"],
    ["65.58%", "Repeat customer rate"],
  ];
  return (
    <DemoShell initialOpen={initialOpen} title="E-commerce analytics explorer" intro="Explore market performance and see how product costs affect profitability.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map(([value, label]) => (
          <div key={label} className="rounded-md border border-border p-3">
            <p className="font-display text-xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-border p-4">
          <h3 className="mb-4 font-display text-lg font-semibold">Market performance</h3>
          <Field label="Select a country" htmlFor="ecommerce-country">
            <select id="ecommerce-country" className={fieldClass} value={country} onChange={e => setCountry(e.target.value)}>
              {countries.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <dl className="mt-4 space-y-3 text-sm" aria-live="polite">
            <div className="flex justify-between gap-2"><dt>Gross sales</dt><dd className="font-semibold">{money(market.sales)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Sales invoices</dt><dd>{market.invoices.toLocaleString('en-GB')}</dd></div>
            <div className="flex justify-between gap-2"><dt>Average invoice value</dt><dd>{money(market.sales / market.invoices)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Share of gross sales</dt><dd>{(market.sales / grossSales * 100).toFixed(2)}%</dd></div>
          </dl>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width: `${market.sales / grossSales * 100}%`}} /></div>
        </div>
        <div className="rounded-md border border-border p-4">
          <h3 className="font-display text-lg font-semibold">Profitability simulator</h3>
          <p className="mb-4 text-xs text-muted-foreground">Estimated costs · 20 selected products</p>
          <Field label={`Assumed cost of sales: ${cost}%`} htmlFor="ecommerce-cost">
            <input id="ecommerce-cost" type="range" min={50} max={70} step={1} value={cost} onChange={e => setCost(Number(e.target.value))} className="w-full accent-primary" />
          </Field>
          <div className="mt-2 flex flex-wrap gap-2">
            {[50, 60, 70].map(n => <Button key={n} size="sm" variant="outline" aria-pressed={cost === n} onClick={() => setCost(n)} className={cost === n ? "border-primary bg-primary/15" : undefined}>{n}%</Button>)}
          </div>
          <dl className="mt-4 space-y-3 text-sm" aria-live="polite">
            <div className="flex justify-between gap-2"><dt>Gross sales</dt><dd>{money(productSales)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Estimated costs</dt><dd>{money(result.cost)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Estimated gross profit</dt><dd className="font-semibold text-primary">{money(result.profit)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Gross margin</dt><dd>{result.margin}%</dd></div>
          </dl>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted"><div className="bg-primary" style={{width: `${result.margin}%`}} /></div>
        </div>
      </div>
    </DemoShell>
  );
}
