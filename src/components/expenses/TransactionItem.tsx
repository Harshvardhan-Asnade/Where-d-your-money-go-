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
  // Loan transactions get special black styling
  if (transaction.type === 'loan') {
    return {
      bg: "bg-black",
      iconBg: "bg-white/20",
      iconColor: "text-white",
      amountColor: "text-white"
    };
  }

  if (transaction.type === 'income') {
    return {
      bg: "bg-[#B8D8BF]", // Sage Green
      iconBg: "bg-[#E8F3EB]",
      iconColor: "text-[#0D3E36]",
      amountColor: "text-[#0D3E36]"
    };
  }

  // Specific category mapping
  switch (transaction.category.toLowerCase()) {
    case 'transport':
      return {
        bg: "bg-[#FFF6E5]", // Cream
        iconBg: "bg-amber-50",
        iconColor: "text-amber-700",
        amountColor: "text-amber-700"
      };
    case 'food':
      return {
        bg: "bg-white",
        iconBg: "bg-orange-50",
        iconColor: "text-orange-600",
        amountColor: "text-[#0D3E36]"
      };
    case 'shopping':
      return {
        bg: "bg-[#EAFBF7]",
        iconBg: "bg-white",
        iconColor: "text-[#0D3E36]",
        amountColor: "text-[#0D3E36]"
      };
    case 'subscription':
      return {
        bg: "bg-purple-50",
        iconBg: "bg-purple-100",
        iconColor: "text-purple-600",
        amountColor: "text-purple-700"
      };
    case 'health':
    case 'medical':
      return {
        bg: "bg-rose-50",
        iconBg: "bg-rose-100",
        iconColor: "text-rose-600",
        amountColor: "text-rose-700"
      };
    case 'entertainment':
      return {
        bg: "bg-violet-50",
        iconBg: "bg-violet-100",
        iconColor: "text-violet-600",
        amountColor: "text-violet-700"
      };
    case 'utilities':
    case 'bills':
      return {
        bg: "bg-sky-50",
        iconBg: "bg-sky-100",
        iconColor: "text-sky-600",
        amountColor: "text-sky-700"
      };
    case 'travel':
      return {
        bg: "bg-teal-50",
        iconBg: "bg-teal-100",
        iconColor: "text-teal-600",
        amountColor: "text-teal-700"
      };
    case 'education':
      return {
        bg: "bg-indigo-50",
        iconBg: "bg-indigo-100",
        iconColor: "text-indigo-600",
        amountColor: "text-indigo-700"
      };
    default:
      return {
        bg: "bg-white",
        iconBg: "bg-[#88E2C8]/30",
        iconColor: "text-[#0D3E36]",
        amountColor: "text-[#0D3E36]"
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
  const [hasHinted, setHasHinted] = useState(false);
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
  }, []);

  const handleDragEnd = (_event: any, info: any) => {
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
    <div className="relative overflow-hidden rounded-[32px]">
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
          className="h-full w-[100px] bg-blue-500 flex items-center justify-center gap-1.5 text-white text-sm font-semibold transition-colors hover:bg-blue-600"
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
          className="h-full w-[100px] bg-red-500 flex items-center justify-center gap-1.5 text-white text-sm font-semibold transition-colors hover:bg-red-600 rounded-r-[32px]"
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
          "interactive-card rounded-[32px] p-5 flex items-center gap-4 elevation-1 hover:elevation-2 state-layer overflow-hidden transition-smooth relative z-10",
          styles.bg
        )}
      >
        {/* Icon */}
        <div className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 text-xl",
          styles.iconBg,
          styles.iconColor
        )}>
          <Icon className="w-7 h-7" strokeWidth={2} />
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className={cn("font-bold text-lg leading-tight truncate", styles.iconColor)}>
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
