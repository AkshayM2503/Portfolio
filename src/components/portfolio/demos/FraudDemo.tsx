import { useState } from "react";
import { ExternalLink, ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FRAUD_DASHBOARD_URL, fraudDataset, fraudRate, transactionTypes, samplePresets, evaluateTransaction, type SampleTransaction, type TransactionType } from "@/data/demos/fraud";
import { DemoShell } from "./DemoShell";
import { Field, fieldClass } from "./controls";

const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const fields = [
  ["amount", "Transaction amount"],
  ["oldbalanceOrg", "Origin balance before"],
  ["newbalanceOrig", "Origin balance after"],
  ["oldbalanceDest", "Destination balance before"],
  ["newbalanceDest", "Destination balance after"],
] as const;
type NumericKey = typeof fields[number][0];
const toInputs = (tx: SampleTransaction) => Object.fromEntries(fields.map(([key]) => [key, String(tx[key])])) as Record<NumericKey, string>;

export function FraudDemo({ initialOpen = false }: { initialOpen?: boolean } = {}) {
  const [type, setType] = useState<TransactionType>(samplePresets[0].tx.type);
  const [inputs, setInputs] = useState(toInputs(samplePresets[0].tx));
  const [selected, setSelected] = useState<number | null>(0);
  const valid = fields.every(([key]) => inputs[key].trim() !== "" && Number.isFinite(Number(inputs[key])) && Number(inputs[key]) >= 0);
  const tx = { type, ...Object.fromEntries(fields.map(([key]) => [key, Number(inputs[key])])) } as SampleTransaction;
  const result = valid ? evaluateTransaction(tx) : null;
  const metrics = [
    ["Total transactions", format.format(fraudDataset.transactions)],
    ["Fraudulent", format.format(fraudDataset.fraudulent)],
    ["Legitimate", format.format(fraudDataset.legitimate)],
    ["Fraud rate", `${fraudRate.toFixed(3)}%`],
  ];
  return (
    <DemoShell title="Financial transaction fraud detection" intro="Explore how transaction attributes and account balances can reveal suspicious financial activity in a large-scale machine learning project." initialOpen={initialOpen}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(([label, value]) => <div key={label} className="rounded-md border border-border bg-background p-4"><p className="font-display text-xl font-semibold tabular-nums sm:text-2xl">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
      </div>
      <div className="mt-6">
        <h3 className="font-display text-lg font-semibold">Transaction risk explorer</h3>
        <p className="mt-1 text-sm text-muted-foreground">Choose a sample or edit the values to explore balance-based risk indicators.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {samplePresets.map((preset, i) => <Button key={preset.label} size="sm" variant="outline" aria-pressed={selected === i} className={selected === i ? "border-primary bg-primary/15" : undefined} onClick={() => { setType(preset.tx.type); setInputs(toInputs(preset.tx)); setSelected(i); }}>{preset.label}</Button>)}
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Field label="Transaction type" htmlFor="fraud-type"><select id="fraud-type" className={fieldClass} value={type} onChange={e => { setType(e.target.value as TransactionType); setSelected(null); }}>{transactionTypes.map(t => <option key={t}>{t}</option>)}</select></Field>
            {fields.map(([key, label]) => <Field key={key} label={label} htmlFor={`fraud-${key}`}><input id={`fraud-${key}`} type="number" min="0" step="any" className={fieldClass} value={inputs[key]} onChange={e => { setInputs(prev => ({ ...prev, [key]: e.target.value })); setSelected(null); }} /></Field>)}
          </div>
          <div className="rounded-md border border-border bg-background p-4" aria-live="polite">
            <p className="text-xs font-medium text-muted-foreground">Illustrative risk assessment · Rule-based preview</p>
            {!result ? <p role="alert" className="mt-3 text-sm text-destructive">Enter valid non-negative amounts and balances.</p> : !result.applicable ? <p className="mt-3 text-sm text-muted-foreground">These balance checks apply to transfers and cash-outs. Select either type to explore the indicators.</p> : <>
              <div className={`mt-3 flex items-center gap-2 rounded-md border p-3 ${result.count ? "border-destructive/40 bg-destructive/10" : "border-secondary/40 bg-secondary/10"}`}>
                {result.count ? <AlertTriangle className="size-5 text-destructive" aria-hidden="true" /> : <CheckCircle2 className="size-5 text-secondary" aria-hidden="true" />}
                <div><p className="font-semibold">{result.count ? "Risk indicators detected" : "No selected indicators detected"}</p><p className="text-xs text-muted-foreground">{result.count} of {result.indicators.length} checks triggered</p></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-muted-foreground">Origin discrepancy</p><p className="font-semibold tabular-nums">{format.format(result.originGap)}</p></div><div><p className="text-xs text-muted-foreground">Destination discrepancy</p><p className="font-semibold tabular-nums">{format.format(result.destinationGap)}</p></div></div>
              <ul className="mt-4 space-y-2">{result.indicators.map(i => <li key={i.label} className="flex items-center justify-between gap-2 text-sm"><span>{i.label}</span><span className={i.active ? "text-destructive" : "text-muted-foreground"}>{i.active ? "Flagged" : "Clear"}</span></li>)}</ul>
            </>}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-primary/30 bg-primary/10 p-4">
        <div className="flex items-start gap-3"><ShieldCheck aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">Explore the full ML project</h3><p className="mt-1 text-sm text-muted-foreground">Data analysis, feature engineering and model evaluation.</p></div></div>
        <Button asChild><a href={FRAUD_DASHBOARD_URL} target="_blank" rel="noopener noreferrer">Open Live Dashboard <ExternalLink aria-hidden="true" className="size-4" /></a></Button>
      </div>
    </DemoShell>
  );
}
