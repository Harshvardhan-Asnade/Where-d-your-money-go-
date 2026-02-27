import { Transaction } from '@/types/expense';
import { TransactionItem } from './TransactionItem';
import { useMemo } from 'react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';

interface TransactionListProps {
  transactions: Transaction[];
  onAddClick: () => void;
  onTransactionClick: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  loanVerificationMap?: Record<string, boolean>;
}

export const TransactionList = ({
  transactions,
  onAddClick,
  onTransactionClick,
  onDeleteTransaction,
  loanVerificationMap = {},
}: TransactionListProps) => {
  const { formatAmount } = useCurrency();

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};

    transactions.forEach(t => {
      const date = parseISO(t.date);
      let key = format(date, 'd MMMM yyyy');

      if (isToday(date)) key = "TODAY";
      else if (isYesterday(date)) key = "YESTERDAY";
      else key = key.toUpperCase();

      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });

    return groups;
  }, [transactions]);

  return (
    <div className="pb-32">
      {Object.entries(groupedTransactions).map(([date, items], groupIndex) => {
        const total = items.reduce((sum, t) => {
          const isLoanTaken = t.type === 'loan' && t.category.toLowerCase().includes('taken');
          const isPositive = t.type === 'income' || isLoanTaken;
          return sum + (isPositive ? t.amount : -t.amount);
        }, 0);

        return (
          <motion.div
            key={date}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={{
              visible: { transition: { staggerChildren: 0.05, delayChildren: groupIndex * 0.1 } }
            }}
          >
            {/* Header with Day Total Pill */}
            <div className="flex items-center justify-between px-6 py-4 mt-2">
              <h3 className="text-sm font-bold text-muted-foreground/80 tracking-widest">{date}</h3>
              <div className="bg-[#E0EBE9] px-3 py-1 rounded-lg">
                <span className="text-xs font-bold text-primary/70">
                  Day Total: {total >= 0 ? '+' : '-'} {formatAmount(Math.abs(total))}
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="px-4 space-y-4">
              {items.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  isLoanVerified={!!loanVerificationMap[transaction.id]}
                  onClick={() => onTransactionClick(transaction)}
                  onEdit={() => onTransactionClick(transaction)}
                  onDelete={() => onDeleteTransaction(transaction.id)}
                />
              ))}
            </div>
          </motion.div>
        );
      })}

      {transactions.length === 0 && (
        <motion.div
          className="flex flex-col items-center justify-center py-24 px-6 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 22 }}
        >
          <motion.div
            className="w-24 h-24 mb-6 bg-primary/10 rounded-[2rem] flex items-center justify-center text-5xl"
            animate={{ rotate: [0, -6, 6, -6, 0] }}
            transition={{ duration: 1.8, delay: 0.5, ease: "easeInOut" }}
          >
            🧾
          </motion.div>
          <h3 className="text-lg font-bold text-foreground mb-2">No transactions yet</h3>
          <p className="text-sm text-muted-foreground mb-8 max-w-[220px] leading-relaxed">
            Tap the button below to record your first expense or income.
          </p>
          <button
            onClick={onAddClick}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold shadow-md hover:bg-primary/90 active:scale-95 transition-all"
          >
            Add your first transaction
          </button>
        </motion.div>
      )}
    </div>
  );
};
