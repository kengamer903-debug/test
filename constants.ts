import { DataRow } from './types';

export const SAMPLE_DATA: DataRow[] = [
  { Date: '2023-01-01', Product: 'Widget A', Category: 'Electronics', Region: 'North', Sales: 1200, Units: 50, Profit: 300 },
  { Date: '2023-01-02', Product: 'Widget B', Category: 'Electronics', Region: 'South', Sales: 800, Units: 20, Profit: 150 },
  { Date: '2023-01-03', Product: 'Gadget X', Category: 'Home', Region: 'East', Sales: 1500, Units: 75, Profit: 450 },
  { Date: '2023-01-04', Product: 'Widget A', Category: 'Electronics', Region: 'West', Sales: 1100, Units: 45, Profit: 280 },
  { Date: '2023-01-05', Product: 'Tool Z', Category: 'Hardware', Region: 'North', Sales: 500, Units: 100, Profit: 50 },
  { Date: '2023-01-06', Product: 'Gadget X', Category: 'Home', Region: 'South', Sales: 1600, Units: 80, Profit: 480 },
  { Date: '2023-01-07', Product: 'Widget B', Category: 'Electronics', Region: 'East', Sales: 900, Units: 25, Profit: 180 },
  { Date: '2023-01-08', Product: 'Tool Z', Category: 'Hardware', Region: 'West', Sales: 550, Units: 110, Profit: 55 },
  { Date: '2023-01-09', Product: 'Widget A', Category: 'Electronics', Region: 'North', Sales: 1300, Units: 55, Profit: 330 },
  { Date: '2023-01-10', Product: 'Gadget X', Category: 'Home', Region: 'South', Sales: 1450, Units: 70, Profit: 420 },
  { Date: '2023-01-11', Product: 'Widget C', Category: 'Electronics', Region: 'East', Sales: 2200, Units: 40, Profit: 800 },
  { Date: '2023-01-12', Product: 'Tool Y', Category: 'Hardware', Region: 'West', Sales: 700, Units: 30, Profit: 200 },
];

export const AI_PROMPT_TEMPLATE = `
You are a data analyst. I will provide you with a JSON summary of a dataset. 
Please analyze it and provide 3 short, actionable insights or interesting trends.
Focus on high values, low values, correlations, or anomalies.
Return the response as a JSON array of objects with keys: "title" (string), "content" (string), "type" (one of "positive", "negative", "neutral").

Dataset Summary:
`;
