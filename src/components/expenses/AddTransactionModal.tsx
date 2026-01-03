import { useState } from 'react';
import { X } from 'lucide-react';
import { categories } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (transaction: {
    title: string;
    person: string;
    category: string;
    amount: number;
    type: 'expense' | 'income' | 'loan';
  }) => void;
}

export const AddTransactionModal = ({ isOpen, onClose, onAdd }: AddTransactionModalProps) => {
  const [title, setTitle] = useState('');
  const [person, setPerson] = useState('');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income' | 'loan'>('expense');

  const handleSubmit = () => {
    if (!title || !person || !amount) return;

    onAdd({
      title,
      person,
      category,
      amount: parseFloat(amount),
      type,
    });

    setTitle('');
    setPerson('');
    setCategory('Food');
    setAmount('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/30 z-50 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 25,
              mass: 0.8
            }}
            className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[28px] z-50 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-md md:rounded-[28px] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:shadow-2xl"
          >
            {/* Drag Handle */}
            <div className="w-12 h-1 bg-muted-foreground/20 rounded-full mx-auto mt-4 mb-2" />

            <div className="px-4 pb-2 border-b border-border/0 flex items-center justify-between">
              <h3 className="text-xl font-normal">Add Transaction</h3>
              <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-muted rounded-lg">
                <button
                  onClick={() => setType('expense')}
                  className={cn(
                    "flex-1 py-2 rounded-md font-medium transition-colors",
                    type === 'expense'
                      ? "bg-card text-foreground card-shadow"
                      : "text-muted-foreground"
                  )}
                >
                  Expense
                </button>
                <button
                  onClick={() => setType('income')}
                  className={cn(
                    "flex-1 py-2 rounded-md font-medium transition-colors",
                    type === 'income'
                      ? "bg-card text-foreground card-shadow"
                      : "text-muted-foreground"
                  )}
                >
                  Income
                </button>
                <button
                  onClick={() => setType('loan')}
                  className={cn(
                    "flex-1 py-2 rounded-md font-medium transition-colors",
                    type === 'loan'
                      ? "bg-card text-foreground card-shadow"
                      : "text-muted-foreground"
                  )}
                >
                  Loan
                </button>
              </div>

              {/* Title */}
              <div>
                <label className="text-sm text-foreground/80 pl-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Groceries"
                  className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Person */}
              <div>
                <label className="text-sm text-foreground/80 pl-1">Person</label>
                <input
                  type="text"
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                  placeholder="e.g., John"
                  className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-sm text-foreground/80 pl-1">Category</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.name)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-sm font-medium transition-all active:scale-95",
                        category === cat.name
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted/50 text-foreground hover:bg-muted"
                      )}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="text-sm text-foreground/80 pl-1">Amount</label>
                <div className="flex items-center gap-2 mt-1 p-4 bg-muted/50 rounded-2xl focus-within:ring-2 focus-within:ring-primary transition-all">
                  <span className="text-2xl font-medium text-foreground">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="flex-1 bg-transparent outline-none text-2xl font-medium"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                className="w-full bg-primary text-primary-foreground py-4 rounded-full text-lg font-medium mt-6 shadow-lg active:scale-[0.98] transition-all"
              >
                Add Transaction
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
