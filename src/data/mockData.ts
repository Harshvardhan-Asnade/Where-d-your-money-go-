import { Transaction, Category, Goal } from '@/types/expense';

export const categories: Category[] = [
  { id: '1', name: 'Food', emoji: '🍽️', color: 'category-food' },
  { id: '2', name: 'Work', emoji: '💼', color: 'category-work' },
  { id: '3', name: 'Transport', emoji: '🚗', color: 'category-transport' },
  { id: '4', name: 'Shopping', emoji: '🛒', color: 'category-shopping' },
  { id: '5', name: 'Entertainment', emoji: '🎬', color: 'category-entertainment' },
];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    title: 'Peanut',
    emoji: '🥜',
    person: 'Sreekar',
    category: 'Food',
    amount: 30.00,
    date: '2026-01-30',
    type: 'expense',
  },
  {
    id: '2',
    title: 'Sweet potato',
    emoji: '',
    person: 'Sreekar',
    category: 'Food',
    amount: 20.00,
    date: '2026-01-30',
    type: 'expense',
  },
  {
    id: '3',
    title: 'Freaky',
    emoji: '',
    person: 'Sreekar',
    category: 'Food',
    amount: 20.00,
    date: '2026-01-30',
    type: 'expense',
  },
  {
    id: '4',
    title: 'Fruit',
    emoji: '',
    person: 'Sreekar',
    category: 'Food',
    amount: 30.00,
    date: '2026-01-02',
    type: 'expense',
  },
  {
    id: '5',
    title: 'Eggs',
    emoji: '',
    person: 'Sreekar',
    category: 'Food',
    amount: 48.00,
    date: '2026-01-02',
    type: 'expense',
  },
  {
    id: '6',
    title: 'Deepak',
    emoji: '',
    person: 'Deepak',
    category: 'Work',
    amount: 300.00,
    date: '2026-01-15',
    type: 'expense',
  },
  {
    id: '7',
    title: 'Clothes',
    emoji: '👕',
    person: 'Satwik',
    category: 'Shopping',
    amount: 55.00,
    date: '2026-01-10',
    type: 'expense',
  },
];

export const mockGoals: Goal[] = [];

export const goalIcons = [
  '🏖️', '🚗', '🏠', '💍', '🎓', '💰', '🎮', '👶',
  '🐕', '✈️', '📱', '👗', '💻', '🎸', '⌚', '👟'
];

export const goalColors = [
  '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4',
  '#78350F', '#64748B', '#F97316', '#1D4ED8', '#059669', '#EAB308'
];

export const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
