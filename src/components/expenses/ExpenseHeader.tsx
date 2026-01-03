import { MoreHorizontal, Plus, BarChart3 } from 'lucide-react';
import { months } from '@/data/mockData';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';

interface ExpenseHeaderProps {
  selectedMonth: number;
  selectedYear: number;
  spent: number;
  income: number;
  onMonthClick: () => void;
  onAddMoney?: () => void;
  onAnalytics?: () => void;
  onProfileClick?: () => void;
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
  onAddMoney,
  onAnalytics,
  onProfileClick,
}: ExpenseHeaderProps) => {
  const net = income - spent;
  const { profilePhoto, user } = useAuth();

  // Fallback avatar if no Google photo
  const avatarUrl = profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`;

  return (
    <header className="pt-6 pb-2 px-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Logo width={40} height={40} className="flex-shrink-0" />
          <span className="text-xl font-bold text-primary tracking-tight">Where Did My Money Go</span>
        </div>

        <button
          onClick={onProfileClick}
          className="w-10 h-10 rounded-full bg-cream border-2 border-white overflow-hidden shadow-sm flex-shrink-0 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          aria-label="Open settings"
        >
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
        </button>
      </div>

      {/* Balance Section */}
      <div className="mb-6">
        <p className="text-sm font-bold text-primary/60 tracking-wider uppercase mb-1">Total Balance</p>
        <div className="flex items-baseline text-primary">
          <span className="text-6xl font-normal mr-2">₹</span>
          <h1 className="text-7xl font-bold tracking-tight">
            <CountingNumber value={net} />
          </h1>
          <span className="text-4xl font-normal opacity-60 ml-1">.00</span>
        </div>
      </div>

      {/* Action Buttons Row - Wrapped in Container */}
      <div className="bg-white rounded-[24px] p-2 shadow-md border border-border mb-4">
        <div className="flex items-center gap-2">
          {/* Add Money (Primary) */}
          <button
            onClick={() => onAddMoney ? onAddMoney() : toast.info('Add Money feature coming soon!')}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white px-4 py-3.5 rounded-[20px] shadow-sm hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold text-base">Add Money</span>
          </button>

          {/* Analytics (Secondary) */}
          <button
            onClick={() => onAnalytics ? onAnalytics() : toast.info('Analytics feature coming soon!')}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-primary border-2 border-primary/20 px-4 py-3.5 rounded-[20px] hover:bg-primary/5 hover:border-primary/30 active:scale-95 transition-all"
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-semibold text-base">Analytics</span>
          </button>

          {/* More (Icon Only) */}
          <button
            onClick={() => toast.info('More options coming soon!')}
            className="w-[3.5rem] h-[3.5rem] flex items-center justify-center bg-white text-primary border-2 border-primary/20 rounded-[20px] hover:bg-primary/5 hover:border-primary/30 active:scale-95 transition-all"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
