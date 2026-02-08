import { DataRow, ColumnAnalysis } from '../types';

export const detectColumnTypes = (data: DataRow[]): ColumnAnalysis[] => {
  if (data.length === 0) return [];
  
  const headers = Object.keys(data[0]);
  
  return headers.map(header => {
    const sampleValues = data.slice(0, 10).map(row => row[header]);
    const isNumber = sampleValues.every(val => !isNaN(Number(val)) && val !== '');
    
    // Simple date detection
    const isDate = sampleValues.every(val => {
        const d = new Date(String(val));
        return !isNaN(d.getTime()) && String(val).includes('-');
    });

    let type: 'string' | 'number' | 'date' = 'string';
    if (isNumber) type = 'number';
    else if (isDate) type = 'date';

    const analysis: ColumnAnalysis = { name: header, type };

    if (type === 'number') {
      const nums = data.map(d => Number(d[header]));
      analysis.min = Math.min(...nums);
      analysis.max = Math.max(...nums);
    } else {
      const unique = new Set(data.map(d => String(d[header])));
      analysis.uniqueValues = unique.size;
    }

    return analysis;
  });
};

// Robust CSV parser to handle quoted strings containing commas
export const parseCSV = (text: string): DataRow[] => {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let insideQuotes = false;

  // Normalize line endings
  const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalizedText.length; i++) {
    const char = normalizedText[i];
    const nextChar = normalizedText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
         currentField += '"';
         i++; // Skip escaped quote
      } else {
         insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\n' && !insideQuotes) {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }
  // Push last field/row if exists
  if (currentField || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
  }

  // Remove empty rows
  const cleanRows = rows.filter(r => r.length > 0 && (r.length > 1 || r[0] !== ''));

  if (cleanRows.length < 2) return [];

  const headers = cleanRows[0].map(h => h.trim());
  const result: DataRow[] = [];

  for(let i=1; i<cleanRows.length; i++) {
      const row = cleanRows[i];
      // Allow for some loose matching if last column is empty
      if (row.length >= headers.length) {
          const obj: DataRow = {};
          headers.forEach((h, idx) => {
              const val = row[idx] ? row[idx].trim() : '';
              const numVal = Number(val);
              obj[h] = (val !== '' && !isNaN(numVal)) ? numVal : val;
          });
          result.push(obj);
      }
  }
  return result;
};

export const aggregateByColumn = (data: DataRow[], groupCol: string, valueCol: string): { name: string; value: number }[] => {
    const agg: Record<string, number> = {};
    data.forEach(row => {
        const key = String(row[groupCol]);
        const val = Number(row[valueCol]) || 0;
        agg[key] = (agg[key] || 0) + val;
    });

    return Object.entries(agg)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value); // Descending
};
