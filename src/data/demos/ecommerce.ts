// Selected aggregates from the Online Retail analytics project.
export const grossSales = 10631048.74;
export const productSales = 1206077.46;
export const money = (value: number) => value.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' });
export const countries = [
  { name: 'United Kingdom', invoices: 18018, sales: 8990682.03 },
  { name: 'Netherlands', invoices: 94, sales: 285446.34 },
  { name: 'Ireland (EIRE)', invoices: 288, sales: 283140.52 },
  { name: 'Germany', invoices: 457, sales: 228678.40 },
  { name: 'France', invoices: 392, sales: 209625.37 },
  { name: 'Australia', invoices: 57, sales: 138453.81 },
];
export function estimateProfit(costPercent: number) {
  const cost = productSales * costPercent / 100;
  return { cost, profit: productSales - cost, margin: 100 - costPercent };
}
