// Shared types for API data.

export interface Money {
  amount: number;
  currency: string;
  amountUsd: number;
}

export interface Stats {
  count: number;
  min: number;
  max: number;
  average: number;
  median: number;
}

export interface FieldError {
  field: string;
  message: string;
}
