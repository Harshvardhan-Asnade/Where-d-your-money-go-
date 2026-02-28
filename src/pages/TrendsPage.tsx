
import { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { TrendsHeader } from '@/components/trends/TrendsHeader';
import { SpendingCharts } from '@/components/trends/SpendingCharts';
import { CustomPeriodPicker } from '@/components/trends/CustomPeriodPicker';
import { TrendsPeriod, CustomPeriod } from '@/types/expense';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';

export const TrendsPage = () => {
  const [period, setPeriod] = useState<TrendsPeriod>('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customPeriod, setCustomPeriod] = useState<CustomPeriod>('last3months');
  const [isCustomPickerOpen, setIsCustomPickerOpen] = useState(false);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: api.getTransactions,
  });

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    if (period === 'month') {
      startDate = new Date(selectedYear, selectedMonth, 1);
      const endDate = new Date(selectedYear, selectedMonth + 1, 0);
      endDate.setHours(23, 59, 59, 999);

      return transactions.filter((t) => {
        const date = new Date(t.date);
        return date >= startDate && date <= endDate;
      });
    }

    // Custom period
    switch (customPeriod) {
      case 'last7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'last30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'last3months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        break;
      case 'last6months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        break;
      case 'thisyear':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return transactions.filter((t) => new Date(t.date) >= startDate);
  }, [period, selectedMonth, selectedYear, customPeriod, transactions]);

  const stats = useMemo(() => {
    const spent = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((a, b) => a + b.amount, 0);

    const daysInPeriod = period === 'month'
      ? new Date(selectedYear, selectedMonth + 1, 0).getDate()
      : customPeriod === 'last7days' ? 7
        : customPeriod === 'last30days' ? 30
          : customPeriod === 'last3months' ? 90
            : customPeriod === 'last6months' ? 180
              : 365;

    return {
      spent,
      budget: null,
      dailyAvg: spent / daysInPeriod,
    };
  }, [filteredTransactions, period, selectedMonth, selectedYear, customPeriod]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header Skeleton */}
        <div className="bg-card px-4 pt-4 pb-6 rounded-b-[2rem] elevation-1 mb-6 relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="h-6 w-24 bg-muted rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="h-8 w-16 bg-muted rounded-full animate-pulse" />
              <div className="h-8 w-16 bg-muted rounded-full animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="h-4 w-32 bg-muted rounded mb-2 animate-pulse" />
            <div className="h-10 w-48 bg-muted rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Charts Skeleton */}
        <div className="px-4 space-y-6">
          <div className="bg-card p-5 rounded-[1.5rem] elevation-1 animate-pulse border border-border/50">
            <div className="h-5 w-32 bg-muted rounded mb-6" />
            <div className="h-[200px] w-full bg-muted/50 rounded-xl" />
          </div>
          <div className="bg-card p-5 rounded-[1.5rem] elevation-1 animate-pulse border border-border/50">
            <div className="h-5 w-40 bg-muted rounded mb-6" />
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-muted rounded-full shrink-0" />
                  <div className="flex-1 h-3 bg-muted rounded" />
                  <div className="h-3 w-12 bg-muted rounded shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <TrendsHeader
        period={period}
        onPeriodChange={setPeriod}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        customPeriod={customPeriod}
        onCustomPeriodClick={() => setIsCustomPickerOpen(true)}
        spent={stats.spent}
        budget={stats.budget}
        dailyAvg={stats.dailyAvg}
      />

      {filteredTransactions.length === 0 ? (
        <motion.div
          className="flex flex-col items-center justify-center py-24 px-6 text-center lg:max-w-4xl lg:mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 22 }}
        >
          <motion.div
            className="w-24 h-24 mb-6 bg-primary/10 rounded-[2rem] flex items-center justify-center text-5xl"
            animate={{ rotate: [0, -5, 5, -5, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 2, delay: 0.5, ease: 'easeInOut' }}
          >
            📊
          </motion.div>
          <h3 className="text-lg font-bold text-foreground mb-2">No data for this period</h3>
          <p className="text-sm text-muted-foreground max-w-[220px] leading-relaxed">
            Try switching to a different period, or add some transactions to see your spending patterns.
          </p>
        </motion.div>
      ) : (
        <div className="px-4 pb-4 lg:max-w-5xl lg:mx-auto">
          <div className="relative">
            {/* Subtle background glow for the charts container */}
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-[3rem] -z-10" />
            <SpendingCharts
              transactions={filteredTransactions}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
            />
          </div>
        </div>
      )}

      <CustomPeriodPicker
        isOpen={isCustomPickerOpen}
        onClose={() => setIsCustomPickerOpen(false)}
        selectedPeriod={customPeriod}
        onSelect={setCustomPeriod}
      />
    </div>
  );
};
