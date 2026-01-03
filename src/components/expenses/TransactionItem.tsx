import { Transaction } from '@/types/expense';
import { Car, Briefcase, Coffee, ShoppingBag, Clapperboard, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  onClick?: () => void;
}

// Logic to get styles based on category/type
const getStyle = (transaction: Transaction) => {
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

export const TransactionItem = ({ transaction, onClick }: TransactionItemProps) => {
  const styles = getStyle(transaction);
  const Icon = getIcon(transaction.category);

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
    <motion.div
      variants={itemVariants}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "rounded-[32px] p-5 flex items-center gap-5 cursor-pointer shadow-sm transition-colors duration-300",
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
        <p className="text-sm font-medium text-muted-foreground mt-0.5 opacity-80">
          {transaction.category} • {transaction.date.split('T')[1]?.slice(0, 5) || "10:00 AM"}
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
  );
};
