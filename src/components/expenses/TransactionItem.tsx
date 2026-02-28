import { Transaction } from '@/types/expense';
import { Car, Briefcase, Coffee, ShoppingBag, Clapperboard, DollarSign, Pencil, Trash2 } from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';
import { memo, useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { AmountText } from '@/components/ui/AmountText';
import { StatusChip } from '@/components/ui/StatusChip';

let globalSwipeHintPlayed = false;

interface TransactionItemProps {
  transaction: Transaction;
  isLoanVerified?: boolean;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

// Logic to get styles based on category/type
const getStyle = (transaction: Transaction) => {
  // Loan transactions get special dark styling that works in both modes
  if (transaction.type === 'loan') {
    return {
      bg: "bg-foreground",
      iconBg: "bg-background/20",
      iconColor: "text-background",
      amountColor: "text-background",
      dotColor: "bg-amber-400"
    };
  }

  if (transaction.type === 'income') {
    return {
      bg: "bg-emerald-500/15",
      iconBg: "bg-emerald-500/20",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      amountColor: "text-emerald-700 dark:text-emerald-400",
      dotColor: "bg-emerald-500"
    };
  }

  // Specific category mapping
  switch (transaction.category.toLowerCase()) {
    case 'transport':
      return {
        bg: "bg-amber-500/10",
        iconBg: "bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
        amountColor: "text-amber-700 dark:text-amber-400",
        dotColor: "bg-amber-500"
      };
    case 'food':
      return {
        bg: "bg-orange-500/10",
        iconBg: "bg-orange-500/15",
        iconColor: "text-orange-600 dark:text-orange-400",
        amountColor: "text-orange-700 dark:text-orange-400",
        dotColor: "bg-orange-500"
      };
    case 'shopping':
      return {
        bg: "bg-primary/10",
        iconBg: "bg-primary/15",
        iconColor: "text-primary",
        amountColor: "text-primary",
        dotColor: "bg-primary"
      };
    case 'subscription':
      return {
        bg: "bg-purple-500/10",
        iconBg: "bg-purple-500/15",
        iconColor: "text-purple-600 dark:text-purple-400",
        amountColor: "text-purple-700 dark:text-purple-400",
        dotColor: "bg-purple-500"
      };
    case 'health':
    case 'medical':
      return {
        bg: "bg-rose-500/10",
        iconBg: "bg-rose-500/15",
        iconColor: "text-rose-600 dark:text-rose-400",
        amountColor: "text-rose-700 dark:text-rose-400",
        dotColor: "bg-rose-500"
      };
    case 'entertainment':
      return {
        bg: "bg-violet-500/10",
        iconBg: "bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
        amountColor: "text-violet-700 dark:text-violet-400",
        dotColor: "bg-violet-500"
      };
    case 'utilities':
    case 'bills':
      return {
        bg: "bg-sky-500/10",
        iconBg: "bg-sky-500/15",
        iconColor: "text-sky-600 dark:text-sky-400",
        amountColor: "text-sky-700 dark:text-sky-400",
        dotColor: "bg-sky-500"
      };
    case 'travel':
      return {
        bg: "bg-teal-500/10",
        iconBg: "bg-teal-500/15",
        iconColor: "text-teal-600 dark:text-teal-400",
        amountColor: "text-teal-700 dark:text-teal-400",
        dotColor: "bg-teal-500"
      };
    case 'education':
      return {
        bg: "bg-indigo-500/10",
        iconBg: "bg-indigo-500/15",
        iconColor: "text-indigo-600 dark:text-indigo-400",
        amountColor: "text-indigo-700 dark:text-indigo-400",
        dotColor: "bg-indigo-500"
      };
    default:
      return {
        bg: "bg-card border border-border/60",
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
        amountColor: "text-foreground",
        dotColor: "bg-primary/60"
      };
  }
}

const getIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'transport': return Car;
    case 'salary': return Briefcase;
    case 'food': return Coffee;
    case 'shopping': return ShoppingBag;
    case 'subscription': return Clapperboard;
    default: return DollarSign;
  }
}

export const TransactionItem = memo(({ transaction, isLoanVerified = false, onClick, onEdit, onDelete }: TransactionItemProps) => {
  const styles = getStyle(transaction);
  const Icon = getIcon(transaction.category);
  const [isRevealed, setIsRevealed] = useState(false);
  const actionWidth = 200;

  const isLoanTaken = transaction.type === 'loan' && transaction.category.toLowerCase().includes('taken');
  const sign = transaction.type === 'income' || isLoanTaken ? '+' : '-';
  const loanLabel = isLoanTaken ? 'Loan Taken' : 'Loan Given';
  const personName = transaction.person || 'Unknown person';
  const personLabel = isLoanTaken ? `From ${personName}` : `To ${personName}`;
  const transactionDate = parseISO(transaction.date);
  const formattedDateTime = format(transactionDate, 'dd MMM yyyy');

  const x = useMotionValue(0);
  const opacity = useTransform(x, [-actionWidth, 0], [1, 0]);

  // Swipe hint animation — plays once on first item to teach swipe gesture
  useEffect(() => {
    if (globalSwipeHintPlayed) return;
    const alreadyHinted = sessionStorage.getItem('swipeHinted');
    if (alreadyHinted) return;

    globalSwipeHintPlayed = true;
    const timer = setTimeout(() => {
      x.set(-32);
      setTimeout(() => {
        x.set(0);
        sessionStorage.setItem('swipeHinted', '1');
      }, 400);
    }, 1200);

    return () => clearTimeout(timer);
  }, [x]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number } }) => {
    if (info.offset.x < -50) {
      setIsRevealed(true);
    } else {
      setIsRevealed(false);
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { stiffness: 300, damping: 20, mass: 0.8 }
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[28px]">
      {/* Action Buttons */}
      <motion.div
        className="absolute right-0 top-0 bottom-0 flex items-center gap-0 z-0"
        style={{ opacity }}
      >
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
            setIsRevealed(false);
          }}
          className="h-full w-[100px] bg-blue-500 flex items-center justify-center gap-1.5 text-white text-sm font-semibold transition-colors hover:bg-blue-600 rounded-l-[20px]"
          whileTap={{ scale: 0.95 }}
        >
          <Pencil className="w-4 h-4" />
          Edit
        </motion.button>
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
            setIsRevealed(false);
          }}
          className="h-full w-[100px] bg-red-500 flex items-center justify-center gap-1.5 text-white text-sm font-semibold transition-colors hover:bg-red-600 rounded-r-[28px]"
          whileTap={{ scale: 0.95 }}
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </motion.button>
      </motion.div>

      {/* Swipeable Transaction Card */}
      <motion.div
        variants={itemVariants}
        drag="x"
        dragConstraints={{ left: -actionWidth, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        style={{ x }}
        animate={{ x: isRevealed ? -actionWidth : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={onClick}
        className={cn(
          "interactive-card rounded-[28px] p-4 flex items-center gap-3 elevation-1 hover:elevation-2 state-layer overflow-hidden transition-smooth relative z-10",
          styles.bg
        )}
      >
        {/* Icon */}
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-xl",
          styles.iconBg,
          styles.iconColor
        )}>
          <Icon className="w-6 h-6" strokeWidth={2} />
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className={cn("font-bold text-base leading-tight truncate", styles.iconColor)}>
              {transaction.title}
            </p>
            {transaction.type === 'loan' && (
              <StatusChip
                variant={isLoanVerified ? 'accepted' : 'pending'}
                label={isLoanVerified ? 'Verified' : 'Pending'}
                className="shrink-0 scale-90 origin-left"
              />
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Type dot indicator */}
            <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", styles.dotColor)} />
            <p className={cn(
              "text-xs font-medium opacity-80",
              transaction.type === 'loan' ? "text-white/80" : "text-muted-foreground"
            )}>
              {transaction.type === 'loan' ? loanLabel : transaction.category}
            </p>
            <span className={cn(
              "text-[10px] opacity-40",
              transaction.type === 'loan' ? "text-white/80" : "text-muted-foreground"
            )}>•</span>
            <p className={cn(
              "text-xs font-medium opacity-80",
              transaction.type === 'loan' ? "text-white/80" : "text-muted-foreground"
            )}>
              {transaction.type === 'loan' ? personLabel : formattedDateTime}
            </p>
          </div>
        </div>

        {/* Amount */}
        <div className="text-right flex-shrink-0 pl-2">
          <AmountText
            value={transaction.amount}
            sign={sign}
            size="lg"
            className={cn("font-bold tracking-tight justify-end", styles.amountColor)}
          />
        </div>
      </motion.div>
    </div>
  );
});
