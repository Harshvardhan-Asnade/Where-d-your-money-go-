import { Transaction } from '@/types/expense';
import { UtensilsCrossed } from 'lucide-react';

interface TransactionItemProps {
  transaction: Transaction;
}

export const TransactionItem = ({ transaction }: TransactionItemProps) => {
  return (
    <div className="bg-card rounded-xl p-4 card-shadow flex items-center gap-4">
      {/* Icon */}
      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
        <UtensilsCrossed className="w-6 h-6 text-primary" />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-primary truncate">
          {transaction.title} {transaction.emoji}
        </p>
        <p className="text-sm font-medium text-foreground">{transaction.person}</p>
        <p className="text-xs text-muted-foreground">{transaction.category}</p>
      </div>

      {/* Amount & Date */}
      <div className="text-right flex-shrink-0">
        <p className="font-bold text-foreground">
          ₹ {transaction.amount.toFixed(2)}
        </p>
        <p className="text-xs text-muted-foreground">{transaction.date}</p>
      </div>
    </div>
  );
};
