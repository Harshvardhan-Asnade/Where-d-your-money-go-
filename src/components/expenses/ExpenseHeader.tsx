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
    <header className="pt-6 pb-2 section-padding px-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between section-margin">
        <div className="flex items-center gap-3">
          <Logo width={40} height={40} className="flex-shrink-0" />
          <span className="text-xl font-bold text-primary tracking-tight">Where Did My Money Go</span>
        </div>

        <div className="flex items-center gap-2">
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

      <div className="section-margin">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold text-primary/60 tracking-wider uppercase">Period Balance</p>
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

        <div className="text-primary mt-1 flex items-end gap-3">
          <AnimatedAmountText
            value={net}
            size="xl"
          />
          {last7DayTotals && last7DayTotals.length >= 2 && (
            <MiniSparkline
              data={last7DayTotals}
              positive={net >= 0}
              className="mb-1 opacity-80"
              width={72}
              height={28}
            />
          )}
        </div>
      </div>

      {/* Action Buttons Row - Wrapped in Container */}
      <div className="bg-white rounded-[24px] p-2 shadow-sm border border-border mb-4">
        <div className="flex items-center gap-2">
          {/* Add Money (Primary) */}
          <button
            onClick={() => onAddMoney ? onAddMoney() : toast.info('Add Money feature coming soon!')}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white px-4 py-3.5 rounded-[20px] shadow-sm hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold text-sm sm:text-base">Add Money</span>
          </button>

          {/* Analytics (Secondary) */}
          <button
            onClick={() => onAnalytics ? onAnalytics() : toast.info('Analytics feature coming soon!')}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-primary border-2 border-primary/20 px-4 py-3.5 rounded-[20px] hover:bg-primary/5 hover:border-primary/30 active:scale-95 transition-all"
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-semibold text-sm sm:text-base">Analytics</span>
          </button>

          {/* More (Dropdown) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="w-[3.5rem] h-[3.5rem] flex items-center justify-center bg-white text-primary border-2 border-primary/20 rounded-[20px] hover:bg-primary/5 hover:border-primary/30 active:scale-95 transition-all outline-none"
                aria-label="More options"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onExport} className="cursor-pointer">
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onNotifications} className="cursor-pointer">
                <Bell className="w-4 h-4 mr-2" />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
