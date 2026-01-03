import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { CategorySelectionModal } from './CategorySelectionModal';
import { categories } from '@/data/mockData';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (transaction: {
    title: string;
    person: string;
    category: string;
    amount: number;
    type: 'expense' | 'income' | 'loan';
    hint?: string;
  }) => void;
}

export const AddTransactionModal = ({ isOpen, onClose, onAdd }: AddTransactionModalProps) => {
  const [title, setTitle] = useState('');
  const [person, setPerson] = useState('');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income' | 'loan'>('expense');
  const [hint, setHint] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAddingPerson, setIsAddingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');

  const queryClient = useQueryClient();

  // Fetch persons for dropdown
  const { data: persons = [] } = useQuery({
    queryKey: ['persons'],
    queryFn: api.getPersons,
  });

  // Create person mutation
  const createPersonMutation = useMutation({
    mutationFn: api.createPerson,
    onSuccess: (newPerson) => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      setPerson(newPerson.name);
      setIsAddingPerson(false);
      setNewPersonName('');
      toast.success('Person added successfully');
    },
    onError: () => {
      toast.error('Failed to add person');
    },
  });

  // Auto-set category to "Loan" when type is loan
  useEffect(() => {
    if (type === 'loan') {
      setCategory('Loan');
    } else if (category === 'Loan') {
      setCategory('Food'); // Reset to default if switching away from loan
    }
  }, [type]);

  const handleSubmit = () => {
    if (!title || !amount) return;

    // For loan type, person is required
    if (type === 'loan' && !person) {
      toast.error('Please select a person for loan transaction');
      return;
    }

    onAdd({
      title,
      person: type === 'loan' ? person : '', // Only include person for loan type
      category,
      amount: parseFloat(amount),
      type,
      hint: hint || undefined,
    });

    // Reset form
    setTitle('');
    setPerson('');
    setCategory('Food');
    setAmount('');
    setHint('');
    setType('expense');
  };

  const handleAddNewPerson = () => {
    if (!newPersonName.trim()) {
      toast.error('Please enter a person name');
      return;
    }
    createPersonMutation.mutate(newPersonName.trim());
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

            <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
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

              {/* Description */}
              <div>
                <label className="text-sm text-foreground/80 pl-1 font-semibold">Description</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What did you spend on?"
                  className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base"
                />
              </div>

              {/* Person Field (Only for Loan) */}
              {type === 'loan' && (
                <div>
                  <label className="text-sm text-foreground/80 pl-1 font-semibold">Person</label>
                  {!isAddingPerson ? (
                    <div className="relative mt-1">
                      <select
                        value={person}
                        onChange={(e) => {
                          if (e.target.value === '__add_new__') {
                            setIsAddingPerson(true);
                          } else {
                            setPerson(e.target.value);
                          }
                        }}
                        className="w-full p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base appearance-none cursor-pointer"
                      >
                        <option value="">Select a person</option>
                        {persons.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                        <option value="__add_new__">+ Add new person</option>
                      </select>
                    </div>
                  ) : (
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={newPersonName}
                        onChange={(e) => setNewPersonName(e.target.value)}
                        placeholder="Enter person name"
                        className="flex-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base"
                        autoFocus
                      />
                      <button
                        onClick={handleAddNewPerson}
                        disabled={createPersonMutation.isPending}
                        className="px-6 bg-primary text-white rounded-2xl font-semibold hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-50"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          setIsAddingPerson(false);
                          setNewPersonName('');
                        }}
                        className="px-6 bg-muted text-foreground rounded-2xl font-semibold hover:bg-muted/80 active:scale-95 transition-all"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Category (Hidden for Loan) */}
              {type !== 'loan' && (
                <div>
                  <label className="text-sm text-foreground/80 pl-1 font-semibold">Category</label>
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-left flex items-center gap-3"
                  >
                    <span className="text-2xl">{category ? categories.find(c => c.name === category)?.emoji : '📁'}</span>
                    <span className="text-base text-foreground">{category || 'Select category'}</span>
                  </button>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="text-sm text-foreground/80 pl-1 font-semibold">Amount</label>
                <div className="flex items-center gap-2 mt-1 p-4 bg-muted/50 rounded-2xl focus-within:ring-2 focus-within:ring-primary transition-all">
                  <span className="text-2xl font-medium text-foreground">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="flex-1 bg-transparent outline-none text-2xl font-medium"
                  />
                </div>
              </div>

              {/* Hint */}
              <div>
                <label className="text-sm text-foreground/80 pl-1 font-semibold">Hint <span className="text-muted-foreground font-normal">(optional)</span></label>
                <input
                  type="text"
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  placeholder="Add a note or context..."
                  className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base"
                />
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

          {/* Category Selection Modal */}
          <CategorySelectionModal
            isOpen={isCategoryModalOpen}
            onClose={() => setIsCategoryModalOpen(false)}
            onSelect={setCategory}
            selectedCategory={category}
          />
        </>
      )}
    </AnimatePresence>
  );
};
