import { Transaction } from '@/types/expense';
import { TransactionItem } from './TransactionItem';
import { SlidersHorizontal, Plus } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onAddClick: () => void;
}

export const TransactionList = ({ transactions, onAddClick }: TransactionListProps) => {
  return (
    <div className="px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold">Recent Transactions</h2>
          <button className="p-1">
            <SlidersHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <button
          onClick={onAddClick}
          className="flex items-center gap-1 text-primary font-semibold"
        >
          Add Transaction
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {transactions.map((transaction) => (
          <TransactionItem key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </div>
  );
};
