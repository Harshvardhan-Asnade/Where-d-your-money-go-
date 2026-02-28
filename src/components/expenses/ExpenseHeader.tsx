import { MoreHorizontal, Plus, BarChart3, ChevronLeft, ChevronRight, Download, Bell } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { months } from '@/data/mockData';
import { toast } from 'sonner';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';
import { AmountText } from '@/components/ui/AmountText';
import { AnimatedAmountText } from '@/components/ui/AnimatedAmountText';
import { MiniSparkline } from '@/components/ui/MiniSparkline';

interface ExpenseHeaderProps {
  selectedMonth: number;
  selectedYear: number;
  spent: number;
  income: number;
  last7DayTotals?: number[];
  onMonthClick?: () => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onAddMoney?: () => void;
  onAnalytics?: () => void;
  onProfileClick?: () => void;
  onExport?: () => void;
  onNotifications?: () => void;
  unreadNotifications?: number;
}

export const ExpenseHeader = ({
  selectedMonth,
  selectedYear,
  spent,
  income,
  last7DayTotals,
  onPrevMonth,
  onNextMonth,
  onAddMoney,
  onAnalytics,
  onProfileClick,
  onExport,
  onNotifications,
  unreadNotifications = 0,
}: ExpenseHeaderProps) => {
  const net = income - spent;
  const { profilePhoto, user } = useAuth();

  // Fallback avatar if no Google photo
  const avatarUrl = profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`;

  return (
    <header className="pt-6 pb-2 lg:pt-10 lg:pb-6 px-6">
      <div className="lg:max-w-5xl lg:mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Logo width={40} height={40} className="flex-shrink-0" />
            <span className="text-xl font-bold text-primary tracking-tight font-display">Where Did My Money Go</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onNotifications}
              className="relative w-10 h-10 rounded-full bg-white border border-border shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              aria-label="Open notifications"
            >
              <Bell className="w-5 h-5 text-primary" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </span>
              )}
            </button>

            <button
              onClick={onProfileClick}
              className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 hover:scale-105 active:scale-95 transition-transform cursor-pointer shadow-sm"
              style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))', padding: '2px' }}
              aria-label="Open settings"
            >
              <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover rounded-full" />
            </button>
          </div>
        </div>

        <div className="mb-8 lg:mb-12">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-primary/60 tracking-[0.2em] uppercase">Period Balance</p>
            <div className="flex items-center gap-1 bg-white rounded-full px-2 py-1 shadow-sm border border-border">
              <button onClick={onPrevMonth} className="p-1 hover:bg-muted rounded-full transition-colors">
                <ChevronLeft className="w-4 h-4 text-primary" />
              </button>
              <span className="text-xs sm:text-sm font-semibold text-primary min-w-[90px] text-center">
                {months[selectedMonth].substring(0, 3)} {selectedYear}
              </span>
              <button onClick={onNextMonth} className="p-1 hover:bg-muted rounded-full transition-colors">
                <ChevronRight className="w-4 h-4 text-primary" />
              </button>
            </div>
          </div>

          <div className="text-primary mt-1 flex items-end gap-3 flex-wrap">
            <AnimatedAmountText
              value={net}
              size="xl"
              className="text-4xl sm:text-5xl lg:text-7xl lg:mb-2"
            />
            {last7DayTotals && last7DayTotals.length >= 2 && (
              <div className="mb-2 lg:mb-4">
                <MiniSparkline
                  data={last7DayTotals}
                  positive={net >= 0}
                  className="opacity-90"
                  width={96}
                  height={36}
                />
                <p className="text-[10px] font-bold text-primary/40 text-center uppercase tracking-tighter mt-1">7D Trend</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Row - Wrapped in Container */}
        <div className="bg-white/50 backdrop-blur-sm rounded-[32px] p-2 shadow-sm border border-border/50 mb-6 lg:mb-0 max-w-2xl">
          <div className="flex items-center gap-3">
            {/* Add Money (Primary) */}
            <button
              onClick={() => onAddMoney ? onAddMoney() : toast.info('Add Money feature coming soon!')}
              className="flex-1 flex items-center justify-center gap-2 bg-primary text-white px-6 py-4 rounded-[24px] shadow-lg shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all group"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              <span className="font-bold text-sm sm:text-base">Add Transaction</span>
            </button>

            {/* Analytics (Secondary) */}
            <button
              onClick={() => onAnalytics ? onAnalytics() : toast.info('Analytics feature coming soon!')}
              className="flex-1 flex items-center justify-center gap-2 bg-white text-primary border-2 border-primary/10 px-6 py-4 rounded-[24px] hover:bg-primary/5 hover:border-primary/20 active:scale-95 transition-all"
            >
              <BarChart3 className="w-5 h-5" />
              <span className="font-bold text-sm sm:text-base">View Trends</span>
            </button>

            {/* More (Dropdown) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-[4rem] h-[4rem] flex items-center justify-center bg-white text-primary border-2 border-primary/10 rounded-[24px] hover:bg-primary/5 hover:border-primary/20 active:scale-95 transition-all outline-none"
                  aria-label="More options"
                >
                  <MoreHorizontal className="w-6 h-6" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl elevation-3 border-none">
                <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">Manage Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1 bg-muted" />
                <DropdownMenuItem onClick={onExport} className="cursor-pointer rounded-xl py-3 px-3 hover:bg-primary/5 focus:bg-primary/5 focus:text-primary transition-colors">
                  <Download className="w-4 h-4 mr-3 text-primary/70" />
                  <span className="font-semibold">Export Transaction Data</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNotifications} className="cursor-pointer rounded-xl py-3 px-3 hover:bg-primary/5 focus:bg-primary/5 focus:text-primary transition-colors">
                  <Bell className="w-4 h-4 mr-3 text-primary/70" />
                  <span className="font-semibold">View All Notifications</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};
