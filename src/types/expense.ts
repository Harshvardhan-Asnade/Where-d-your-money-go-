export interface Transaction {
  id: string;
  title: string;
  emoji?: string;
  person: string;
  category: string;
  amount: number;
  date: string;
  type: 'expense' | 'income' | 'loan';
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
  isDefault?: boolean;
  userId?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  month: string; // Format: "2026-01"
  userId?: string;
  period?: string;
}

export interface Goal {
  id: string;
  name: string;
  emoji: string;
  targetAmount: number;
  currentAmount: number;
  color: string;
}

export interface Person {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
}

export type TabType = 'expenses' | 'buckets' | 'trends' | 'timeline' | 'network' | 'settings';
export type BucketTab = 'budgets' | 'goals';
export type TrendsPeriod = 'month' | 'custom';
export type CustomPeriod = 'last7days' | 'last30days' | 'last3months' | 'last6months' | 'thisyear';
