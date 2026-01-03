import { Transaction, Category, Goal } from '@/types/expense';

export const categories: Category[] = [
  { id: '1', name: 'Clothes', emoji: '👕', color: 'category-clothes' },
  { id: '2', name: 'Accommodation', emoji: '🛏️', color: 'category-accommodation' },
  { id: '3', name: 'Apple Pay', emoji: '💳', color: 'category-applepay' },
  { id: '4', name: 'Business', emoji: '💼', color: 'category-business' },
  { id: '5', name: 'Car Wash', emoji: '🚗', color: 'category-carwash' },
  { id: '6', name: 'Education', emoji: '🎓', color: 'category-education' },
  { id: '7', name: 'Entertainment', emoji: '🎬', color: 'category-entertainment' },
  { id: '8', name: 'Fitness', emoji: '💪', color: 'category-fitness' },
  { id: '9', name: 'Food', emoji: '🍽️', color: 'category-food' },
  { id: '10', name: 'Fuel', emoji: '⛽', color: 'category-fuel' },
  { id: '11', name: 'Gas', emoji: '💧', color: 'category-gas' },
  { id: '12', name: 'Gift', emoji: '🎁', color: 'category-gift' },
  { id: '13', name: 'Health', emoji: '❄️', color: 'category-health' },
  { id: '14', name: 'Home', emoji: '🏠', color: 'category-home' },
  { id: '15', name: 'Investment', emoji: '📊', color: 'category-investment' },
  { id: '16', name: 'Loan', emoji: '💸', color: 'category-loan' },
  { id: '17', name: 'Other', emoji: '⋯', color: 'category-other' },
  { id: '18', name: 'Personal', emoji: '✂️', color: 'category-personal' },
  { id: '19', name: 'Refund', emoji: '🔄', color: 'category-refund' },
  { id: '20', name: 'Salary', emoji: '💰', color: 'category-salary' },
  { id: '21', name: 'Shopping', emoji: '🛒', color: 'category-shopping' },
  { id: '22', name: 'Transport', emoji: '🚌', color: 'category-transport' },
  { id: '23', name: 'Travel', emoji: '✈️', color: 'category-travel' },
  { id: '24', name: 'Utilities', emoji: '⚡', color: 'category-utilities' },
  { id: '25', name: 'Work', emoji: '🔧', color: 'category-work' },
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
