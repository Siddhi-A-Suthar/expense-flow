import { Utensils, ShoppingBag, Plane, Home, Film, HeartPulse, GraduationCap, Receipt, Ellipsis,
  Wallet, Laptop, Briefcase, TrendingUp, Gift } from 'lucide-react';
import { fromDate } from './dateUtils';

export const CATEGORIES = {
  expense: ['Food', 'Shopping', 'Travel', 'Rent', 'Entertainment', 'Health', 'Education', 'Bills', 'Other'],
  income: ['Salary', 'Freelancing', 'Business', 'Investment', 'Bonus', 'Other'],
};
export const CATEGORY_ICONS = { Food: Utensils, Shopping: ShoppingBag, Travel: Plane, Rent: Home,
  Entertainment: Film, Health: HeartPulse, Education: GraduationCap, Bills: Receipt, Other: Ellipsis,
  Salary: Wallet, Freelancing: Laptop, Business: Briefcase, Investment: TrendingUp, Bonus: Gift };
export const CURRENCIES = { INR: 'en-IN', USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB' };

// [monthsAgo, day, title, amount, type, category]
const ROWS = [
  [0, 1, 'Monthly salary', 65000, 'income', 'Salary'], [0, 2, 'House rent', 18000, 'expense', 'Rent'],
  [0, 4, 'Groceries', 3200, 'expense', 'Food'], [0, 6, 'Freelance logo', 12000, 'income', 'Freelancing'],
  [0, 9, 'Clothes shopping', 2000, 'expense', 'Shopping'], [0, 11, 'Electricity bill', 1800, 'expense', 'Bills'],
  [0, 14, 'Movie night', 900, 'expense', 'Entertainment'], [0, 14, 'Dinner out', 1400, 'expense', 'Food'],
  [1, 1, 'Monthly salary', 65000, 'income', 'Salary'], [1, 3, 'House rent', 18000, 'expense', 'Rent'],
  [1, 8, 'Train tickets', 4500, 'expense', 'Travel'], [1, 15, 'Doctor visit', 1200, 'expense', 'Health'],
  [1, 20, 'Online course', 3500, 'expense', 'Education'], [1, 25, 'Dividend', 4000, 'income', 'Investment'],
  [2, 1, 'Monthly salary', 65000, 'income', 'Salary'], [2, 3, 'House rent', 18000, 'expense', 'Rent'],
  [2, 12, 'Groceries', 4100, 'expense', 'Food'], [2, 22, 'Bonus', 10000, 'income', 'Bonus'],
];
export const demoTransactions = () => {
  const now = new Date();
  return ROWS.map(([ago, day, title, amount, type, category], i) => {
    const date = fromDate(new Date(now.getFullYear(), now.getMonth() - ago, day));
    return { id: i + 1, title, amount, type, category, date, description: '', createdAt: new Date().toISOString() };
  });
};
