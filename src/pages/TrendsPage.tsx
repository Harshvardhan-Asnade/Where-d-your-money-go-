
import { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { TrendsHeader } from '@/components/trends/TrendsHeader';
import { SpendingCharts } from '@/components/trends/SpendingCharts';
import { CustomPeriodPicker } from '@/components/trends/CustomPeriodPicker';
import { TrendsPeriod, CustomPeriod } from '@/types/expense';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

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
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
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

      <SpendingCharts
        transactions={filteredTransactions}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />

      <CustomPeriodPicker
        isOpen={isCustomPickerOpen}
        onClose={() => setIsCustomPickerOpen(false)}
        selectedPeriod={customPeriod}
        onSelect={setCustomPeriod}
      />
    </div>
  );
};
