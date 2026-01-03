import { Transaction } from '@/types/expense';
import { Car, Briefcase, Coffee, ShoppingBag, Clapperboard, DollarSign, Pencil, Trash2 } from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface TransactionItemProps {
  transaction: Transaction;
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

  // Specific category mapping from image reference logic
  switch (transaction.category.toLowerCase()) {
    case 'transport':
      return {
        bg: "bg-[#FFF6E5]", // Cream
        iconBg: "bg-white",
        iconColor: "text-[#4A3B32]", // Brownish
        amountColor: "text-[#4A3B32]"
      };
    case 'food':
      return {
        bg: "bg-white",
        iconBg: "bg-[#FFF6E5]",
        iconColor: "text-[#4A3B32]",
        amountColor: "text-[#0D3E36]"
      };
    case 'shopping':
      return {
        bg: "bg-[#EAFBF7]", // Very light mint
        iconBg: "bg-white",
        iconColor: "text-[#0D3E36]",
        amountColor: "text-[#0D3E36]"
      };
    default: // Subscriptions, etc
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

export const TransactionItem = ({ transaction, onClick, onEdit, onDelete }: TransactionItemProps) => {
  const styles = getStyle(transaction);
  const Icon = getIcon(transaction.category);
  const [isRevealed, setIsRevealed] = useState(false);

  const x = useMotionValue(0);
  const opacity = useTransform(x, [-100, 0], [1, 0]);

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
          className="h-full px-8 bg-blue-500 flex items-center justify-center text-white transition-colors hover:bg-blue-600"
          whileTap={{ scale: 0.95 }}
        >
          <Pencil className="w-6 h-6" />
        </motion.button>
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
            setIsRevealed(false);
          }}
          className="h-full px-8 bg-red-500 flex items-center justify-center text-white transition-colors hover:bg-red-600 rounded-r-[32px]"
          whileTap={{ scale: 0.95 }}
        >
          <Trash2 className="w-6 h-6" />
        </motion.button>
      </motion.div>

      {/* Swipeable Transaction Card */}
      <motion.div
        variants={itemVariants}
        drag="x"
        dragConstraints={{ left: -160, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        style={{ x }}
        animate={{ x: isRevealed ? -160 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={cn(
          "rounded-[32px] p-5 flex items-center gap-5 cursor-pointer shadow-sm transition-colors duration-300 relative z-10",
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
          <p className={cn("font-bold text-lg leading-tight", styles.iconColor)}>
            {transaction.title}
          </p>
          <p className={cn(
            "text-sm font-medium mt-0.5 opacity-80",
            transaction.type === 'loan' ? "text-white/80" : "text-muted-foreground"
          )}>
            {transaction.type === 'loan'
              ? `Loan • ${transaction.person}`
              : `${transaction.category} • ${transaction.date.split('T')[1]?.slice(0, 5) || "10:00 AM"}`
            }
          </p>
        </div>

        {/* Amount */}
        <div className="text-right flex-shrink-0">
          <p className={cn(
            "font-bold text-2xl tracking-tight",
            styles.amountColor
          )}>
            {transaction.type === 'expense' ? '-' : '+'} ₹{Math.abs(transaction.amount)}
          </p>
        </div>
      </motion.div>
    </div>
  );
};
