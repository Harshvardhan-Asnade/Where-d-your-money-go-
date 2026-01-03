import { Menu, Eye, MoreHorizontal, Plus, BarChart3 } from 'lucide-react';
import { months } from '@/data/mockData';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

interface ExpenseHeaderProps {
  selectedMonth: number;
  selectedYear: number;
  spent: number;
  income: number;
  onMonthClick: () => void;
}

const CountingNumber = ({ value }: { value: number }) => {
  const spring = useSpring(0, { bounce: 0, duration: 1000 });
  const display = useTransform(spring, (current) =>
    Math.floor(Math.abs(current)).toLocaleString('en-IN')
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

export const ExpenseHeader = ({
  selectedMonth,
  selectedYear,
  spent,
  income,
  onMonthClick,
}: ExpenseHeaderProps) => {
  const net = income - spent;

  return (
    <header className="pt-6 pb-2 px-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <button className="p-2 -ml-2 text-primary">
          <Menu className="w-8 h-8" strokeWidth={2.5} />
        </button>

        <div className="flex items-center gap-4">
          <button className="text-primary">
            <Eye className="w-6 h-6" strokeWidth={2.5} />
          </button>
          <div className="w-10 h-10 rounded-full bg-cream border-2 border-white overflow-hidden shadow-sm">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* Balance Section */}
      <div className="mb-8">
        <p className="text-sm font-bold text-primary/60 tracking-wider uppercase mb-1">Total Balance</p>
        <div className="flex items-baseline text-primary">
          <span className="text-6xl font-normal mr-2">₹</span>
          <h1 className="text-7xl font-bold tracking-tight">
            <CountingNumber value={net} />
          </h1>
          <span className="text-4xl font-normal opacity-60 ml-1">.00</span>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
        {/* Add Money (Dark) */}
        <button className="flex items-center gap-2 bg-primary text-white pl-4 pr-6 py-4 rounded-full shadow-lg active:scale-95 transition-transform flex-shrink-0">
          <Plus className="w-6 h-6" />
          <span className="font-semibold text-lg">Add Money</span>
        </button>

        {/* Analytics (Light) */}
        <button className="flex items-center gap-2 bg-white text-primary border border-border pl-4 pr-6 py-4 rounded-full shadow-sm active:scale-95 transition-transform flex-shrink-0">
          <BarChart3 className="w-6 h-6" />
          <span className="font-semibold text-lg">Analytics</span>
        </button>

        {/* More (Circle) */}
        <button className="w-[3.75rem] h-[3.75rem] flex items-center justify-center bg-white border border-border rounded-full shadow-sm active:scale-95 transition-transform flex-shrink-0">
          <MoreHorizontal className="w-6 h-6 text-primary" />
        </button>
      </div>
    </header>
  );
};
