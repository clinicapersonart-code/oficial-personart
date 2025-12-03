// Define content types and interfaces

export enum ViewMode {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  DATA = 'DATA'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64 data URI
  isError?: boolean;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  category?: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}

// Recharts requires specific array shapes
export type ChartData = ChartDataPoint[];
