import { ChevronDown, Plus, TrendingDown } from 'lucide-react';
import { months } from '@/data/mockData';

interface ExpenseHeaderProps {
  selectedMonth: number;
  selectedYear: number;
  spent: number;
  income: number;
  onMonthClick: () => void;
}

export const ExpenseHeader = ({
  selectedMonth,
  selectedYear,
  spent,
  income,
  onMonthClick,
}: ExpenseHeaderProps) => {
  const net = income - spent;

  return (
    <header className="gradient-header text-primary-foreground px-4 pt-4 pb-8 rounded-b-3xl">
      {/* Month Selector */}
      <button
        onClick={onMonthClick}
        className="mx-auto flex items-center gap-2 bg-primary-foreground/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
      >
        <span className="font-medium">
          {months[selectedMonth]} {selectedYear}
        </span>
        <ChevronDown className="w-4 h-4" />
      </button>

      {/* Spent / Income */}
      <div className="flex justify-center gap-8 mb-4">
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider opacity-80">Spent</p>
          <p className="text-2xl font-bold">₹{spent.toFixed(2)}</p>
        </div>
        <div className="w-px bg-primary-foreground/30" />
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider opacity-80">Income</p>
          <p className="text-2xl font-bold">₹{income.toFixed(2)}</p>
        </div>
      </div>

      {/* Set Budget Button */}
      <button className="mx-auto flex items-center gap-2 bg-primary-foreground/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
        <Plus className="w-4 h-4" />
        <span className="text-sm">Tap to set monthly budget</span>
      </button>

      {/* Net Display */}
      <div className="mx-auto flex items-center gap-2 bg-primary-foreground/15 backdrop-blur-sm px-4 py-1.5 rounded-full w-fit">
        <span className="text-sm font-medium">NET</span>
        <span className="font-bold">₹{Math.abs(net)}</span>
        <TrendingDown className="w-4 h-4" />
      </div>
    </header>
  );
};
