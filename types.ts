
export interface DataRow {
  [key: string]: string | number;
}

export interface ColumnAnalysis {
  name: string;
  type: 'string' | 'number' | 'date';
  uniqueValues?: number;
  min?: number;
  max?: number;
}

export interface Dataset {
  name: string;
  data: DataRow[];
  columns: string[];
  analysis: ColumnAnalysis[];
}

export interface Insight {
  title: string;
  content: string;
  type: 'positive' | 'negative' | 'neutral';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
