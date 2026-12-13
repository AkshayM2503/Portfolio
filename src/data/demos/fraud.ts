// Dataset summary from the project data-quality audit, not live inference.
export const FRAUD_DASHBOARD_URL = "https://akshay-fraud-detection.streamlit.app/";
export const fraudDataset = {
  transactions: 6_362_620,
  fraudulent: 8_213,
  legitimate: 6_354_407,
  features: 11,
} as const;
export const transactionTypes = ["CASH_IN", "CASH_OUT", "DEBIT", "PAYMENT", "TRANSFER"] as const;
export const fraudRate = 100 * fraudDataset.fraudulent / fraudDataset.transactions;
export const fraudPipeline = [
  { title: "Data validation", description: "Schema, numerical integrity and transaction balance checks." },
  { title: "Exploratory analysis", description: "Transaction patterns, class imbalance and fraud distributions." },
  { title: "Feature engineering", description: "Transaction attributes and balance-derived features." },
  { title: "Model development", description: "Data splitting, preprocessing, training and evaluation." },
  { title: "Deployment", description: "Interactive Streamlit application for exploring the project." },
] as const;

export type TransactionType = typeof transactionTypes[number];
export type SampleTransaction = { type: TransactionType; amount: number; oldbalanceOrg: number; newbalanceOrig: number; oldbalanceDest: number; newbalanceDest: number };
export const samplePresets: { label: string; tx: SampleTransaction }[] = [
  { label: 'Routine transfer', tx: { type: 'TRANSFER', amount: 250, oldbalanceOrg: 5000, newbalanceOrig: 4750, oldbalanceDest: 1000, newbalanceDest: 1250 } },
  { label: 'Account depletion', tx: { type: 'TRANSFER', amount: 90000, oldbalanceOrg: 90000, newbalanceOrig: 0, oldbalanceDest: 1000, newbalanceDest: 91000 } },
  { label: 'Balance mismatch', tx: { type: 'CASH_OUT', amount: 12000, oldbalanceOrg: 12000, newbalanceOrig: 0, oldbalanceDest: 5000, newbalanceDest: 5000 } },
];
export function evaluateTransaction(tx: SampleTransaction) {
  const applicable = tx.type === 'TRANSFER' || tx.type === 'CASH_OUT';
  const originGap = Math.abs(tx.oldbalanceOrg - tx.amount - tx.newbalanceOrig);
  const destinationGap = Math.abs(tx.oldbalanceDest + tx.amount - tx.newbalanceDest);
  const indicators = [
    { label: 'Origin balance mismatch', active: applicable && originGap > 0.01 },
    { label: 'Destination balance mismatch', active: applicable && destinationGap > 0.01 },
    { label: 'Origin account depleted', active: applicable && tx.oldbalanceOrg > 0 && tx.newbalanceOrig === 0 && tx.amount > 0 },
    { label: 'Amount exceeds origin balance', active: applicable && tx.amount > tx.oldbalanceOrg },
  ];
  return { applicable, originGap, destinationGap, indicators, count: indicators.filter(i => i.active).length };
}
