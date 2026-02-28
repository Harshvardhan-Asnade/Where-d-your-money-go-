
import { useState, useEffect } from 'react';
import { Wallet, Flag, Calendar, Plus, X as XIcon } from 'lucide-react';
import { BucketTab, Goal, Budget } from '@/types/expense';
import { goalIcons, goalColors, months } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { BudgetCreationModal } from '@/components/buckets/BudgetCreationModal';
import { BudgetItem } from '@/components/buckets/BudgetItem';
import { AmountText } from '@/components/ui/AmountText';
import { AnimatedAmountText } from '@/components/ui/AnimatedAmountText';
import { useCurrency } from '@/context/CurrencyContext';

export const BucketsPage = () => {
  const [activeTab, setActiveTab] = useState<BucketTab>('budgets');
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [isCreatingBudget, setIsCreatingBudget] = useState(false);
  const [confirmingDeleteBudgetId, setConfirmingDeleteBudgetId] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState({
    name: '',
    emoji: '💰',
    targetAmount: 0,
    color: '#10B981',
  });
  const { currency } = useCurrency();

  const queryClient = useQueryClient();
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const currentMonthStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

  const { data: goals = [], isLoading: goalsLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: api.getGoals,
  });

  const { data: budgets = [], isLoading: budgetsLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: api.getBudgets,
  });

  // Calculate spent amounts for each budget
  const [budgetsWithSpent, setBudgetsWithSpent] = useState<Budget[]>([]);

  useEffect(() => {
    const calculateSpent = async () => {
      const budgetsWithCalculatedSpent = await Promise.all(
        budgets.map(async (budget) => {
          try {
            const spent = await api.calculateBudgetSpent(budget.category, budget.month);
            return { ...budget, spent };
          } catch (error) {
            console.error('Error calculating spent:', error);
            return { ...budget, spent: 0 };
          }
        })
      );
      setBudgetsWithSpent(budgetsWithCalculatedSpent);
    };

    if (budgets.length > 0) {
      calculateSpent();
    } else {
      setBudgetsWithSpent([]);
    }
  }, [budgets]);

  const createGoalMutation = useMutation({
    mutationFn: api.createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Goal created successfully');
      setNewGoal({ name: '', emoji: '💰', targetAmount: 0, color: '#10B981' });
      setIsCreatingGoal(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create goal');
    },
  });

  const createBudgetMutation = useMutation({
    mutationFn: api.createBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget created successfully');
      setIsCreatingBudget(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create budget');
    },
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: api.deleteBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete budget');
    },
  });

  const handleCreateGoal = () => {
    if (!newGoal.name || newGoal.targetAmount <= 0) return;
    createGoalMutation.mutate(newGoal);
  };

  const handleCreateBudget = (budget: Omit<Budget, 'id' | 'spent'>) => {
    createBudgetMutation.mutate(budget);
  };

  const handleDeleteBudget = (id: string) => {
    if (confirmingDeleteBudgetId === id) {
      deleteBudgetMutation.mutate(id);
      setConfirmingDeleteBudgetId(null);
    } else {
      setConfirmingDeleteBudgetId(id);
      setTimeout(() => setConfirmingDeleteBudgetId(prev => prev === id ? null : prev), 3000);
    }
  };

  if (isCreatingGoal) {
    return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <div className="bg-card px-4 py-4 flex items-center gap-4 border-b border-border">
          <button
            onClick={() => setIsCreatingGoal(false)}
            className="p-2 hover:bg-muted rounded-full transition-colors"
            aria-label="Cancel"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold flex-1 text-center pr-8">New Savings Goal</h1>
        </div>

        {/* Preview Card */}
        <div className="p-4">
          <div className="bg-card rounded-xl p-4 card-shadow border-l-4 border-success">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{newGoal.emoji}</span>
              <div>
                <p className="font-bold">{newGoal.name || 'Goal Name'}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <AmountText value={0} size="sm" /> <span>/</span> <AmountText value={newGoal.targetAmount || 0} size="sm" />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm text-muted-foreground">Goal Name</label>
            <input
              type="text"
              value={newGoal.name}
              onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
              placeholder="e.g., New Car, Vacation, Emergency Fund"
              className="w-full mt-1 p-4 bg-muted rounded-xl outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Target Amount</label>
            <div className="flex items-center gap-2 mt-1 p-4 bg-muted rounded-xl">
              <span className="text-lg font-medium">{currency.symbol}</span>
              <input
                type="number"
                value={newGoal.targetAmount || ''}
                onChange={(e) => setNewGoal({ ...newGoal, targetAmount: parseInt(e.target.value) || 0 })}
                placeholder="0"
                className="flex-1 bg-transparent outline-none text-lg"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Choose an Icon</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {goalIcons.map((icon) => (
                <button
                  key={icon}
                  onClick={() => setNewGoal({ ...newGoal, emoji: icon })}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-xl border-2 transition-colors",
                    newGoal.emoji === icon
                      ? "border-primary bg-primary/10"
                      : "border-transparent bg-muted"
                  )}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground">Choose a Color</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {goalColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewGoal({ ...newGoal, color })}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-transform",
                    newGoal.color === color && "scale-110 ring-2 ring-offset-2 ring-primary"
                  )}
                  style={{ backgroundColor: color }}
                >
                  {newGoal.color === color && (
                    <span className="text-white text-lg">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="fixed bottom-24 left-0 right-0 p-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-md">
          <button
            onClick={handleCreateGoal}
            disabled={!newGoal.name || newGoal.targetAmount <= 0 || createGoalMutation.isPending}
            className="w-full bg-primary/70 text-primary-foreground py-4 rounded-full font-semibold disabled:opacity-50"
          >
            {createGoalMutation.isPending ? 'Creating...' : 'Create Goal'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Tabs */}
      <div className="bg-card px-4 pt-4 pb-2 z-10 relative">
        <div className="flex gap-2 p-1.5 bg-muted/60 rounded-[1.25rem]">
          <button
            onClick={() => setActiveTab('budgets')}
            className={cn(
              "flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300",
              activeTab === 'budgets'
                ? "bg-card text-foreground shadow-sm scale-100"
                : "text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100"
            )}
          >
            <Wallet className={cn("transition-transform", activeTab === 'budgets' ? "w-5 h-5 text-primary" : "w-4 h-4")} />
            <span className={cn("text-sm transition-all", activeTab === 'budgets' ? "font-bold" : "")}>Budgets</span>
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={cn(
              "flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300",
              activeTab === 'goals'
                ? "bg-card text-foreground shadow-sm scale-100"
                : "text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100"
            )}
          >
            <Flag className={cn("transition-transform", activeTab === 'goals' ? "w-5 h-5 text-primary" : "w-4 h-4")} />
            <span className={cn("text-sm transition-all", activeTab === 'goals' ? "font-bold" : "")}>Goals</span>
          </button>

        </div>

        {/* Month indicator */}
        <div className="flex items-center gap-2 mt-4 text-primary bg-primary/10 px-4 py-2.5 rounded-2xl w-fit mx-auto border border-primary/10">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-bold tracking-tight">
            {months[currentMonth]} {currentYear}
          </span>
        </div>
      </div>

      <div className="px-4 pb-4">
        {activeTab === 'budgets' ? (
          budgetsLoading ? (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between mb-2">
                <div className="h-6 w-32 bg-muted rounded animate-pulse" />
              </div>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-card rounded-2xl p-5 border border-border/50 animate-pulse">
                  <div className="flex items-center gap-4 ml-2">
                    <div className="w-12 h-12 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                  <div className="mt-4 ml-2 h-2.5 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          ) : budgetsWithSpent.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-20 h-20 mx-auto mb-5 bg-[hsl(var(--primary)/0.1)] rounded-[2rem] flex items-center justify-center -rotate-6 hover:rotate-0 transition-transform duration-300">
                <Wallet className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground/90">Monthly Budgets</h3>
              <p className="text-muted-foreground mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">
                Set spending limits for categories and track what you have left for the month.
              </p>
              <button
                onClick={() => setIsCreatingBudget(true)}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-md shadow-primary/20"
              >
                <Plus className="w-5 h-5" />
                Create Your First Budget
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold">Active Budgets</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {budgetsWithSpent.map((budget) => (
                  <BudgetItem
                    key={budget.id}
                    budget={budget}
                    onDelete={handleDeleteBudget}
                    isConfirming={confirmingDeleteBudgetId === budget.id}
                  />
                ))}
              </div>
            </div>
          )
        ) : (
          goalsLoading ? (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between mb-2">
                <div className="h-6 w-32 bg-muted rounded animate-pulse" />
              </div>
              {[...Array(2)].map((_, i) => (
                <div key={i} className="bg-card rounded-2xl p-5 border border-border/50 animate-pulse relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-muted" />
                  <div className="flex items-center gap-4 ml-2">
                    <div className="w-12 h-12 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </div>
                  <div className="mt-4 ml-2 h-2.5 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          ) : goals.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-20 h-20 mx-auto mb-5 bg-[hsl(var(--primary)/0.1)] rounded-[2rem] flex items-center justify-center rotate-6 hover:rotate-0 transition-transform duration-300">
                <Flag className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground/90">Savings Goals</h3>
              <p className="text-muted-foreground mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">
                Set a target to save towards. Add money over time and track your progress to hit your goal.
              </p>
              <button
                onClick={() => setIsCreatingGoal(true)}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-md shadow-primary/20"
              >
                <Plus className="w-5 h-5" />
                Create Your First Goal
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold">Your Goals</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="bg-card interactive-card rounded-3xl p-5 elevation-1 hover:elevation-2 state-layer transition-smooth relative overflow-hidden group"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-full z-10" style={{ backgroundColor: goal.color }} />
                    <div className="flex items-center gap-4 ml-2 relative z-10">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                        {goal.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-foreground/90 truncate">{goal.name}</p>
                        <p className="text-sm text-muted-foreground truncate flex items-baseline gap-1 mt-0.5">
                          <AnimatedAmountText className="font-semibold text-foreground/80" value={goal.currentAmount} size="sm" />
                          <span className="text-xs">of <AmountText value={goal.targetAmount} size="sm" /></span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 ml-2 h-2.5 bg-muted/60 rounded-full overflow-hidden shadow-inner flex">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out min-w-[4px]"
                        style={{
                          width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%`,
                          backgroundColor: goal.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      {/* FAB */}
      {activeTab === 'budgets' && budgetsWithSpent.length > 0 && (
        <button
          onClick={() => setIsCreatingBudget(true)}
          className="fixed bottom-24 right-4 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center fab-shadow active:scale-95 transition-transform md:left-1/2 md:right-auto md:ml-[160px]"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {activeTab === 'goals' && (
        <button
          onClick={() => setIsCreatingGoal(true)}
          className="fixed bottom-24 right-4 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center fab-shadow active:scale-95 transition-transform md:left-1/2 md:right-auto md:ml-[160px]"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Budget Creation Modal */}
      <BudgetCreationModal
        isOpen={isCreatingBudget}
        onClose={() => setIsCreatingBudget(false)}
        onSubmit={handleCreateBudget}
        isLoading={createBudgetMutation.isPending}
      />
    </div>
  );
};
