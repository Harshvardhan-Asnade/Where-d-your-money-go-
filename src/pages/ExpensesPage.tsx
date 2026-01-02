import { useState, useMemo } from 'react';
import { ExpenseHeader } from '@/components/expenses/ExpenseHeader';
import { TransactionList } from '@/components/expenses/TransactionList';
import { MonthPicker } from '@/components/expenses/MonthPicker';
import { AddTransactionModal } from '@/components/expenses/AddTransactionModal';
import { FloatingActionButton } from '@/components/expenses/FloatingActionButton';
import { Transaction } from '@/types/expense';
import { mockTransactions } from '@/data/mockData';

export const ExpensesPage = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [selectedMonth, setSelectedMonth] = useState(0); // January
  const [selectedYear, setSelectedYear] = useState(2026);
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
    });
  }, [transactions, selectedMonth, selectedYear]);

  const { spent, income } = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, t) => {
        if (t.type === 'expense') {
          acc.spent += t.amount;
        } else {
          acc.income += t.amount;
        }
        return acc;
      },
      { spent: 0, income: 0 }
    );
  }, [filteredTransactions]);

  const handleAddTransaction = (newTransaction: Omit<Transaction, 'id' | 'date'>) => {
    const transaction: Transaction = {
      ...newTransaction,
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions([transaction, ...transactions]);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <ExpenseHeader
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        spent={spent}
        income={income}
        onMonthClick={() => setIsMonthPickerOpen(true)}
      />

      <TransactionList
        transactions={filteredTransactions}
        onAddClick={() => setIsAddModalOpen(true)}
      />

      <FloatingActionButton onClick={() => setIsAddModalOpen(true)} />

      <MonthPicker
        isOpen={isMonthPickerOpen}
        onClose={() => setIsMonthPickerOpen(false)}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        onSelect={(month, year) => {
          setSelectedMonth(month);
          setSelectedYear(year);
        }}
      />

      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddTransaction}
      />
    </div>
  );
};
