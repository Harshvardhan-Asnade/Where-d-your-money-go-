import { useState } from 'react';
import { X } from 'lucide-react';
import { categories } from '@/data/mockData';
import { cn } from '@/lib/utils';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (transaction: {
    title: string;
    person: string;
    category: string;
    amount: number;
    type: 'expense' | 'income';
  }) => void;
}

export const AddTransactionModal = ({ isOpen, onClose, onAdd }: AddTransactionModalProps) => {
  const [title, setTitle] = useState('');
  const [person, setPerson] = useState('');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');

  if (!isOpen) return null;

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
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/30 z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed bottom-0 left-0 right-0 bg-card rounded-t-3xl z-50 animate-slide-up">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-lg font-bold">Add Transaction</h3>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-muted-foreground" />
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
          </div>

          {/* Title */}
          <div>
            <label className="text-sm text-muted-foreground">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Groceries"
              className="w-full mt-1 p-3 bg-muted rounded-lg outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Person */}
          <div>
            <label className="text-sm text-muted-foreground">Person</label>
            <input
              type="text"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              placeholder="e.g., John"
              className="w-full mt-1 p-3 bg-muted rounded-lg outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-sm text-muted-foreground">Category</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.name)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    category === cat.name
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {cat.emoji} {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="text-sm text-muted-foreground">Amount</label>
            <div className="flex items-center gap-2 mt-1 p-3 bg-muted rounded-lg">
              <span className="text-lg font-medium">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="flex-1 bg-transparent outline-none text-lg"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-semibold mt-4"
          >
            Add Transaction
          </button>
        </div>
      </div>
    </>
  );
};
