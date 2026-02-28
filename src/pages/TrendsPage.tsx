
import { useState, useMemo, useEffect } from 'react';
import { TrendsHeader } from '@/components/trends/TrendsHeader';
import { SpendingCharts } from '@/components/trends/SpendingCharts';
import { CustomPeriodPicker } from '@/components/trends/CustomPeriodPicker';
import { TrendsPeriod, CustomPeriod } from '@/types/expense';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { getErrorMessage } from '@/lib/errors';
import { PageState } from '@/components/page/PageState';
import { InlineError } from '@/components/page/InlineError';
import { PageHeader } from '@/components/page/PageHeader';
import { BarChart3 } from 'lucide-react';
import { months } from '@/data/mockData';

interface TrendsPageProps {
  onModalStateChange?: (isOpen: boolean) => void;
}

export const TrendsPage = ({ onModalStateChange }: TrendsPageProps = {}) => {
  const [period, setPeriod] = useState<TrendsPeriod>('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customPeriod, setCustomPeriod] = useState<CustomPeriod>('last3months');
  const [isCustomPickerOpen, setIsCustomPickerOpen] = useState(false);

  const {
    data: transactions = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['transactions'],
    queryFn: api.getTransactions,
  });

  useEffect(() => {
    onModalStateChange?.(isCustomPickerOpen);
    return () => onModalStateChange?.(false);
  }, [isCustomPickerOpen, onModalStateChange]);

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

  // Derive a human-readable period chip label
  const periodLabel = useMemo(() => {
    if (period === 'month') {
      return `${months[selectedMonth]} ${selectedYear}`;
    }
    const labels: Record<string, string> = {
      last7days: 'Last 7 days',
      last30days: 'Last 30 days',
      last3months: 'Last 3 months',
      last6months: 'Last 6 months',
      thisyear: 'This year',
    };
    return labels[customPeriod] ?? 'Custom period';
  }, [period, selectedMonth, selectedYear, customPeriod]);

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

  const handlePeriodChange = (nextPeriod: TrendsPeriod) => {
    setPeriod(nextPeriod);
    if (nextPeriod === 'custom') {
      setIsCustomPickerOpen(true);
    }
  };

  return (
    <div className="app-page-shell app-safe-bottom">
      <PageHeader
        title="Trends"
        subtitle="Analyze your spending patterns"
        icon={<BarChart3 className="w-6 h-6 text-primary" />}
      />
      <TrendsHeader
        period={period}
        onPeriodChange={handlePeriodChange}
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

      {isError ? (
        <div className="app-page-content lg:max-w-5xl lg:mx-auto">
          <InlineError
            message={getErrorMessage(error, "Couldn't load trend data")}
            onRetry={() => refetch()}
          />
        </div>
      ) : isLoading ? (
        <div className="app-page-content lg:max-w-5xl lg:mx-auto">
          <PageState
            variant="loading"
            title="Loading spending trends"
            description="Crunching your latest transaction data."
          />
        </div>
      ) : filteredTransactions.length === 0 ? (
        <motion.div
          className="app-page-content flex flex-col items-center justify-center py-16 text-center lg:max-w-4xl lg:mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 22 }}
        >
          <PageState
            variant="empty"
            title="No data for this period"
            description="Switch the period or add transactions to unlock trend insights."
            actionLabel="Choose custom period"
            onAction={() => {
              setPeriod('custom');
              setIsCustomPickerOpen(true);
            }}
          />
        </motion.div>
      ) : (
        <div className="app-page-content pb-4 lg:max-w-5xl lg:mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="rounded-2xl border border-border/60 bg-card px-3 py-2 text-sm text-muted-foreground">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
            </div>
            <div className="flex items-center gap-1.5 rounded-2xl bg-primary/10 border border-primary/10 px-3 py-2 text-sm font-semibold text-primary">
              <BarChart3 className="w-3.5 h-3.5" />
              {periodLabel}
            </div>
          </div>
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
        onSelect={(selected) => {
          setCustomPeriod(selected);
          setPeriod('custom');
        }}
      />
    </div>
  );
};
