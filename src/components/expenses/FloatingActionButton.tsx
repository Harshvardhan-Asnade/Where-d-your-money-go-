import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface FloatingActionButtonProps {
  onClick: () => void;
}

export const FloatingActionButton = ({ onClick }: FloatingActionButtonProps) => {
  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={{ scale: 1.05, rotate: 10 }}
      whileTap={{ scale: 0.90, rotate: -10 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 15
      }}
      className="fixed bottom-6 right-6 z-50 w-20 h-20 bg-secondary text-secondary-foreground rounded-[2.5rem] flex items-center justify-center shadow-2xl border-4 border-background md:left-auto md:right-auto md:ml-[14rem]"
      aria-label="Add new transaction"
    >
      <Plus className="w-10 h-10" strokeWidth={3} />
    </motion.button>
  );
};
