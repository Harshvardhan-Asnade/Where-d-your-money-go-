import { ChevronLeft, ChevronRight, ChevronDown, Wallet, AlertCircle, Calendar } from 'lucide-react';
import { TrendsPeriod, CustomPeriod } from '@/types/expense';
import { months } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/context/CurrencyContext';

interface TrendsHeaderProps {
  period: TrendsPeriod;
  onPeriodChange: (period: TrendsPeriod) => void;
  selectedMonth: number;
  selectedYear: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  customPeriod: CustomPeriod;
  onCustomPeriodClick: () => void;
  spent: number;
  budget: number | null;
  dailyAvg: number;
}

export const TrendsHeader = ({
  period,
  onPeriodChange,
  selectedMonth,
  selectedYear,
  onPrevMonth,
  onNextMonth,
  customPeriod,
  onCustomPeriodClick,
  spent,
  budget,
  dailyAvg,
}: TrendsHeaderProps) => {
  const { currency, formatAmount } = useCurrency();
  const customPeriodLabels: Record<CustomPeriod, string> = {
    last7days: 'Last 7 Days',
    last30days: 'Last 30 Days',
    last3months: 'Last 3 Months',
    last6months: 'Last 6 Months',
    thisyear: 'This Year',
  };

  return (
    <div className="bg-card px-4 pt-4 pb-4">
      {/* Period Toggle */}
      <div className="flex gap-2 p-1 bg-muted rounded-full mb-4">
        <button
          onClick={() => onPeriodChange('month')}
          className={cn(
            "flex-1 py-2.5 rounded-full font-medium transition-colors",
            period === 'month'
              ? "bg-card text-foreground card-shadow"
              : "text-muted-foreground"
          )}
        >
          Month
        </button>
        <button
          onClick={() => onPeriodChange('custom')}
          className={cn(
            "flex-1 py-2.5 rounded-full font-medium transition-colors",
            period === 'custom'
              ? "bg-card text-foreground card-shadow"
              : "text-muted-foreground"
          )}
        >
          Custom
        </button>
      </div>

      {/* Month/Period Selector */}
      {period === 'month' ? (
        <div className="flex items-center justify-center gap-4 mb-4">
          <button onClick={onPrevMonth} className="p-2">
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <span className="font-semibold text-primary">
            {months[selectedMonth]} {selectedYear}
          </span>
          <button onClick={onNextMonth} className="p-2">
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      ) : (
        <button
          onClick={onCustomPeriodClick}
          className="w-full flex items-center justify-center gap-2 py-3 bg-muted rounded-xl mb-4 text-primary font-medium"
        >
          {customPeriodLabels[customPeriod]}
          <ChevronDown className="w-4 h-4" />
        </button>
      )}

      {/* Stats Cards */}
      <div className="flex gap-3">
        <div className="flex-1 bg-secondary/50 rounded-[24px] p-3 text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-secondary rounded-2xl flex items-center justify-center">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
          <p className="text-xs text-muted-foreground">Spent</p>
          <p className="font-bold text-primary">{currency.symbol} {spent.toFixed(2)}</p>
        </div>

        <div className="flex-1 bg-destructive/10 rounded-[24px] p-3 text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-destructive/20 rounded-2xl flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-destructive" />
          </div>
          <p className="text-xs text-muted-foreground">Budget</p>
          <p className="font-bold text-destructive">{budget ? `${currency.symbol} ${budget}` : 'Not set'}</p>
        </div>

        <div className="flex-1 bg-warning/10 rounded-[24px] p-3 text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-warning/20 rounded-2xl flex items-center justify-center">
            <Calendar className="w-5 h-5 text-warning" />
          </div>
          <p className="text-xs text-muted-foreground">Daily Avg</p>
          <p className="font-bold text-foreground">{currency.symbol} {dailyAvg.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};
