import { useState, useEffect } from 'react';
import { X, Plus, Users, Calendar, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { CategorySelectionModal } from './CategorySelectionModal';
import { categories } from '@/data/mockData';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useCurrency } from '@/context/CurrencyContext';
import { isFeatureEnabled } from '@/lib/featureFlags';
import { FormField } from '@/components/ui/FormField';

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
    loanVerified?: boolean;
  }) => void;
}

export const AddTransactionModal = ({ isOpen, onClose, onAdd }: AddTransactionModalProps) => {
  const [title, setTitle] = useState('');
  const [person, setPerson] = useState('');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income' | 'loan'>('expense');
  const [loanDirection, setLoanDirection] = useState<'given' | 'taken'>('given');
  const [loanVerified, setLoanVerified] = useState(false);
  const [hint, setHint] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAddingPerson, setIsAddingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { currency } = useCurrency();

  // Shared loan state
  const [isSharedLoan, setIsSharedLoan] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const networkEnabled = isFeatureEnabled('shared_network_chat_v1');

  const queryClient = useQueryClient();

  // Fetch persons for dropdown
  const { data: persons = [] } = useQuery({
    queryKey: ['persons'],
    queryFn: api.getPersons,
  });

  // Fetch friends for shared loan dropdown
  const { data: friends = [] } = useQuery({
    queryKey: ['friends'],
    queryFn: api.getFriends,
    enabled: networkEnabled && type === 'loan',
  });

  // Shared loan mutation
  const createSharedLoan = useMutation({
    mutationFn: api.createLoanRequest,
    onSuccess: () => {
      toast.success('Shared loan request sent!');
      resetForm();
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error?.message || 'Failed to create shared loan');
    },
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
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add person');
    },
  });

  // Auto-set category based on loan direction when type is loan
  useEffect(() => {
    if (type === 'loan') {
      setCategory(loanDirection === 'given' ? 'Loan Given' : 'Loan Taken');
    } else if (category === 'Loan' || category === 'Loan Given' || category === 'Loan Taken') {
      setCategory('Food'); // Reset to default if switching away from loan
      setLoanVerified(false);
    }
  }, [type, loanDirection, category]);

  const resetForm = () => {
    setTitle('');
    setPerson('');
    setCategory('Food');
    setAmount('');
    setHint('');
    setType('expense');
    setLoanDirection('given');
    setLoanVerified(false);
    setIsSharedLoan(false);
    setSelectedFriendId('');
    setDueDate('');
    setErrors({});
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const parsedAmount = Number(amount);

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }

    if (type === 'loan') {
      if (isSharedLoan && !selectedFriendId) {
        newErrors.friend = 'Please select a connected friend';
      } else if (!isSharedLoan && !person) {
        newErrors.person = 'Please select or add a person';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    const normalizedTitle = title.trim();
    const parsedAmount = Number(amount);

    // Shared loan path
    if (type === 'loan' && isSharedLoan) {
      createSharedLoan.mutate({
        counterparty_id: selectedFriendId,
        amount: parsedAmount,
        direction: loanDirection === 'given' ? 'gave' : 'took',
        note: hint.trim() || undefined,
        due_date: dueDate || undefined,
      });
      return;
    }

    // Local loan / expense / income path
    onAdd({
      title: normalizedTitle,
      person: type === 'loan' ? person : '',
      category,
      amount: parsedAmount,
      type,
      hint: hint.trim() || undefined,
      loanVerified: type === 'loan' ? loanVerified : undefined,
    });

    resetForm();
  };

  const submitLabel = type === 'expense' ? 'Add Expense' : type === 'income' ? 'Add Income' : 'Add Loan';
  const amountValue = Number(amount);
  const isSubmitDisabled =
    !title.trim() ||
    !amount ||
    Number.isNaN(amountValue) ||
    amountValue <= 0 ||
    (type === 'loan' && !isSharedLoan && !person) ||
    (type === 'loan' && isSharedLoan && !selectedFriendId) ||
    createSharedLoan.isPending;

  const handleAddNewPerson = () => {
    const normalizedName = newPersonName.trim();
    if (!normalizedName) {
      toast.error('Please enter a person name');
      return;
    }

    const existingPerson = persons.find(
      (p) => p.name.trim().toLowerCase() === normalizedName.toLowerCase()
    );

    if (existingPerson) {
      setPerson(existingPerson.name);
      setIsAddingPerson(false);
      setNewPersonName('');
      toast.info('Person already exists. Selected existing person.');
      return;
    }

    createPersonMutation.mutate(normalizedName);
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
              <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors" aria-label="Close">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="p-4 space-y-5 max-h-[75vh] overflow-y-auto no-scrollbar pb-8">
              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-muted rounded-xl">
                <button
                  onClick={() => { setType('expense'); setErrors({}); }}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg font-medium transition-all",
                    type === 'expense'
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Expense
                </button>
                <button
                  onClick={() => { setType('income'); setErrors({}); }}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg font-medium transition-all",
                    type === 'income'
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Income
                </button>
                <button
                  onClick={() => { setType('loan'); setErrors({}); }}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg font-medium transition-all",
                    type === 'loan'
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Loan
                </button>
              </div>

              {/* Amount */}
              <FormField label="Amount" required error={errors.amount}>
                <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-2xl focus-within:ring-2 focus-within:ring-primary focus-within:bg-background transition-all">
                  <span className="text-2xl font-medium text-foreground">{currency.symbol}</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (errors.amount) setErrors({ ...errors, amount: '' });
                    }}
                    placeholder="0.00"
                    className="flex-1 bg-transparent outline-none text-2xl font-medium w-full"
                    autoFocus
                  />
                </div>
              </FormField>

              {/* Title */}
              <FormField label="Title" required error={errors.title}>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors({ ...errors, title: '' });
                  }}
                  placeholder={type === 'loan' ? "e.g., Dinner split" : "e.g., Lunch at Cafe"}
                  className="w-full p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:bg-background transition-all text-base"
                />
              </FormField>

              {/* Category (Hidden for Loan) */}
              {type !== 'loan' && (
                <FormField label={`Category (${type === 'expense' ? 'Expense' : 'Income'})`} required>
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="w-full p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:bg-background transition-all text-left flex items-center gap-3"
                  >
                    <span className="text-2xl">{category ? categories.find(c => c.name === category)?.emoji : '📁'}</span>
                    <span className="text-base text-foreground">{category || 'Select category'}</span>
                  </button>
                </FormField>
              )}

              {/* Person Field (Only for Loan) */}
              {type === 'loan' && (
                <div className="space-y-5 bg-primary/5 p-4 rounded-3xl border border-primary/10">
                  <FormField label="Loan Direction" helperText="Did you give or take money?">
                    <div className="flex gap-2 p-1 bg-background/50 backdrop-blur-sm rounded-xl mt-1">
                      <button
                        onClick={() => setLoanDirection('given')}
                        className={cn(
                          "flex-1 py-2.5 rounded-lg font-medium transition-all text-sm",
                          loanDirection === 'given'
                            ? "bg-primary text-white shadow-md shadow-primary/20"
                            : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
                        )}
                      >
                        I Gave (To Collect)
                      </button>
                      <button
                        onClick={() => setLoanDirection('taken')}
                        className={cn(
                          "flex-1 py-2.5 rounded-lg font-medium transition-all text-sm",
                          loanDirection === 'taken'
                            ? "bg-primary text-white shadow-md shadow-primary/20"
                            : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
                        )}
                      >
                        I Took (To Repay)
                      </button>
                    </div>
                  </FormField>

                  {/* Shared vs Local toggle */}
                  {networkEnabled && (
                    <FormField label="Loan Type" helperText={isSharedLoan ? "We'll send them a request" : "Tracked only on this device"}>
                      <div className="flex gap-2 p-1 bg-background/50 backdrop-blur-sm rounded-xl mt-1">
                        <button
                          onClick={() => { setIsSharedLoan(false); setSelectedFriendId(''); setErrors({ ...errors, friend: '' }); }}
                          className={cn(
                            "flex-1 py-2 rounded-lg font-medium transition-all text-sm flex items-center justify-center gap-1.5",
                            !isSharedLoan
                              ? "bg-card text-foreground shadow-sm"
                              : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
                          )}
                        >
                          Local Only
                        </button>
                        <button
                          onClick={() => { setIsSharedLoan(true); setPerson(''); setErrors({ ...errors, person: '' }); }}
                          className={cn(
                            "flex-1 py-2 rounded-lg font-medium transition-all text-sm flex items-center justify-center gap-1.5",
                            isSharedLoan
                              ? "bg-card text-foreground shadow-sm bg-purple-500/10 text-purple-700 dark:text-purple-300"
                              : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
                          )}
                        >
                          <Users className="w-4 h-4" />
                          Network Loan
                        </button>
                      </div>
                    </FormField>
                  )}

                  {/* Shared: Friend picker + Due date */}
                  {isSharedLoan ? (
                    <>
                      <FormField label="Connected Friend" required error={errors.friend}>
                        <select
                          value={selectedFriendId}
                          onChange={(e) => {
                            setSelectedFriendId(e.target.value);
                            if (errors.friend) setErrors({ ...errors, friend: '' });
                          }}
                          className="w-full p-4 bg-background rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base appearance-none cursor-pointer border border-border"
                        >
                          <option value="">Select a friend...</option>
                          {friends.map((f) => (
                            <option key={f.id} value={f.connectedUserId}>
                              {f.connectedProfile?.fullName || f.connectedProfile?.email || 'Unknown'}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Due Date" helperText="Optional">
                        <div className="relative">
                          <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full pl-10 pr-4 py-4 bg-background rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base border border-border"
                          />
                          <Calendar className="w-5 h-5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </FormField>
                    </>
                  ) : (
                    <>
                      {/* Local person picker */}
                      <FormField label="Person" required error={errors.person}>
                        {!isAddingPerson ? (
                          <div className="relative">
                            <select
                              value={person}
                              onChange={(e) => {
                                if (e.target.value === '__add_new__') {
                                  setIsAddingPerson(true);
                                } else {
                                  setPerson(e.target.value);
                                  if (errors.person) setErrors({ ...errors, person: '' });
                                }
                              }}
                              className="w-full p-4 bg-background rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base appearance-none cursor-pointer border border-border"
                            >
                              <option value="">Select a person...</option>
                              {persons.map((p) => (
                                <option key={p.id} value={p.name}>
                                  {p.name}
                                </option>
                              ))}
                              <option value="__add_new__">+ Add new person...</option>
                            </select>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newPersonName}
                              onChange={(e) => setNewPersonName(e.target.value)}
                              placeholder="Enter name"
                              className="flex-1 p-4 bg-background rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base border border-border"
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
                              className="px-6 bg-muted text-foreground rounded-2xl font-semibold hover:bg-muted/80 active:scale-95 transition-all border border-border"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </FormField>

                      <label className="flex items-center gap-3 p-3 mt-2 bg-background/50 rounded-xl cursor-pointer border border-transparent hover:border-border transition-colors">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={loanVerified}
                            onChange={(e) => setLoanVerified(e.target.checked)}
                            className="w-5 h-5 appearance-none border-2 border-primary/30 rounded focus:ring-2 focus:ring-primary/20 checked:bg-primary checked:border-primary transition-colors cursor-pointer"
                          />
                          {loanVerified && <Check className="w-4 h-4 text-white absolute pointer-events-none stroke-[3]" />}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-foreground">Mark as verified</span>
                          <span className="text-xs text-muted-foreground">The money has already moved</span>
                        </div>
                      </label>
                    </>
                  )}
                </div>
              )}

              {/* Note */}
              <FormField label="Note" helperText="Optional context">
                <textarea
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  placeholder="e.g. For last night's movie tickets"
                  className="w-full p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:bg-background transition-all text-base resize-none min-h-[100px]"
                />
              </FormField>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-full text-lg font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitLabel}
                </button>
              </div>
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
