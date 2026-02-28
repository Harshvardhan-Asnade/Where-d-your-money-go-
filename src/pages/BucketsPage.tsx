
import { useState, useEffect, useMemo } from 'react';
import { Wallet, Flag, Calendar, Plus, X as XIcon, Trash2 } from 'lucide-react';
import { BucketTab, Budget } from '@/types/expense';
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
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/page/PageHeader';
import { PageState } from '@/components/page/PageState';
import { InlineError } from '@/components/page/InlineError';
import { ConfirmActionDialog } from '@/components/page/ConfirmActionDialog';

interface BucketsPageProps {
  onModalStateChange?: (isOpen: boolean) => void;
}

export const BucketsPage = ({ onModalStateChange }: BucketsPageProps = {}) => {
  const [activeTab, setActiveTab] = useState<BucketTab>('budgets');
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [isCreatingBudget, setIsCreatingBudget] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<{ id: string, name: string } | null>(null);
  const [newGoal, setNewGoal] = useState({
    name: '',
    emoji: '💰',
    targetAmount: 0,
    color: '#10B981',
  });
  const [spentMap, setSpentMap] = useState<Record<string, number>>({});
  const [isCalculatingSpent, setIsCalculatingSpent] = useState(false);
  const [spentCalculationError, setSpentCalculationError] = useState<string | null>(null);
  const { currency } = useCurrency();

  const queryClient = useQueryClient();
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const {
    data: goals = [],
    isLoading: goalsLoading,
    isError: goalsHasError,
    error: goalsError,
    refetch: refetchGoals,
  } = useQuery({
    queryKey: ['goals'],
    queryFn: api.getGoals,
  });

  const {
    data: budgets = [],
    isLoading: budgetsLoading,
    isError: budgetsHasError,
    error: budgetsError,
    refetch: refetchBudgets,
  } = useQuery({
    queryKey: ['budgets'],
    queryFn: api.getBudgets,
  });

  useEffect(() => {
    let isDisposed = false;

    const calculateSpent = async () => {
      if (budgets.length === 0) {
        setSpentMap({});
        setSpentCalculationError(null);
        setIsCalculatingSpent(false);
        return;
      }

      setIsCalculatingSpent(true);
      setSpentCalculationError(null);

      const entries = await Promise.all(
        budgets.map(async (budget): Promise<[string, number]> => {
          try {
            const spent = await api.calculateBudgetSpent(budget.category, budget.month);
            return [budget.id, spent];
          } catch (error: unknown) {
            if (!isDisposed) {
              setSpentCalculationError(getErrorMessage(error, 'Could not refresh some budget totals.'));
            }
            return [budget.id, 0];
          }
        })
      );

      if (isDisposed) return;
      setSpentMap((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      setIsCalculatingSpent(false);
    };

    calculateSpent();

    return () => {
      isDisposed = true;
    };
  }, [budgets]);

  const budgetsWithSpent = useMemo(
    () => budgets.map((budget) => ({ ...budget, spent: spentMap[budget.id] ?? budget.spent ?? 0 })),
    [budgets, spentMap],
  );

  const hasModalOpen = isCreatingBudget || isCreatingGoal;

  useEffect(() => {
    onModalStateChange?.(hasModalOpen);
    return () => onModalStateChange?.(false);
  }, [hasModalOpen, onModalStateChange]);

  const createGoalMutation = useMutation({
    mutationFn: api.createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Goal created successfully');
      setNewGoal({ name: '', emoji: '💰', targetAmount: 0, color: '#10B981' });
      setIsCreatingGoal(false);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to create goal'));
    },
  });

  const createBudgetMutation = useMutation({
    mutationFn: api.createBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget created successfully');
      setIsCreatingBudget(false);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to create budget'));
    },
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: api.deleteBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget deleted successfully');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to delete budget'));
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: api.deleteGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Goal deleted successfully');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to delete goal'));
    },
  });

  const handleCreateGoal = () => {
    if (!newGoal.name || newGoal.targetAmount <= 0) return;
    createGoalMutation.mutate(newGoal);
  };

  const handleCreateBudget = (budget: Omit<Budget, 'id' | 'spent'>) => {
    createBudgetMutation.mutate(budget);
  };

  const handleDeleteBudget = (budget: Budget) => {
    setBudgetToDelete(budget);
  };

  const confirmDeleteBudget = () => {
    if (!budgetToDelete) return;
    deleteBudgetMutation.mutate(budgetToDelete.id);
    setBudgetToDelete(null);
  };

  if (isCreatingGoal) {
    return (
      <div className="app-page-shell app-safe-bottom">
        <PageHeader
          title="New Savings Goal"
          leading={(
            <button
              onClick={() => setIsCreatingGoal(false)}
              className="p-2 hover:bg-muted rounded-full transition-colors"
              aria-label="Cancel"
            >
              <XIcon className="w-5 h-5" />
            </button>
          )}
        />

        {/* Preview Card */}
        <div className="app-page-content">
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
        <div className="app-page-content space-y-4">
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
        <div className="fixed left-0 right-0 p-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-md" style={{ bottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom, 0px)))' }}>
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
    <div className="app-page-shell app-safe-bottom">
      <PageHeader
        title="Buckets"
        subtitle="Manage monthly budgets and savings goals"
        icon={<Wallet className="w-6 h-6 text-primary" />}
        trailing={isCalculatingSpent ? <span className="text-xs font-medium text-muted-foreground">Updating totals…</span> : undefined}
      />

      {/* Tabs */}
      <div className="app-page-content pt-4 pb-2 z-10 relative lg:max-w-5xl lg:mx-auto">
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

      <div className="app-page-content pb-4 lg:max-w-5xl lg:mx-auto">
        {spentCalculationError && activeTab === 'budgets' && (
          <InlineError
            className="mb-3"
            message={spentCalculationError}
            onRetry={() => refetchBudgets()}
          />
        )}
        {activeTab === 'budgets' ? (
          (budgetsLoading || (isCalculatingSpent && Object.keys(spentMap).length === 0)) ? (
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
          ) : budgetsHasError ? (
            <InlineError
              message={getErrorMessage(budgetsError, "Couldn't load budgets")}
              onRetry={() => refetchBudgets()}
            />
          ) : budgetsWithSpent.length === 0 ? (
            <PageState
              variant="empty"
              title="No budgets this month"
              description="Set spending limits by category and track remaining allowance."
              actionLabel="Create your first budget"
              onAction={() => setIsCreatingBudget(true)}
            />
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
                    onDelete={() => handleDeleteBudget(budget)}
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
          ) : goalsHasError ? (
            <InlineError
              message={getErrorMessage(goalsError, "Couldn't load goals")}
              onRetry={() => refetchGoals()}
            />
          ) : goals.length === 0 ? (
            <PageState
              variant="empty"
              title="No savings goals yet"
              description="Set a target and track progress over time."
              actionLabel="Create your first goal"
              onAction={() => setIsCreatingGoal(true)}
            />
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
                      <div className="flex-1 min-w-0 pr-8">
                        <p className="font-bold text-foreground/90 truncate">{goal.name}</p>
                        <p className="text-sm text-muted-foreground truncate flex items-baseline gap-1 mt-0.5">
                          <AnimatedAmountText className="font-semibold text-foreground/80" value={goal.currentAmount} size="sm" />
                          <span className="text-xs">of <AmountText value={goal.targetAmount} size="sm" /></span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setGoalToDelete({ id: goal.id, name: goal.name })}
                      className="absolute top-4 right-4 z-20 p-2 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 rounded-full transition-all"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="mt-4 ml-2 h-2.5 bg-muted/60 rounded-full overflow-hidden shadow-inner flex relative z-10">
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
          className="fixed right-4 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center fab-shadow active:scale-95 transition-transform md:left-1/2 md:right-auto md:ml-[160px]"
          style={{ bottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom, 0px)))' }}
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {activeTab === 'goals' && (
        <button
          onClick={() => setIsCreatingGoal(true)}
          className="fixed right-4 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center fab-shadow active:scale-95 transition-transform md:left-1/2 md:right-auto md:ml-[160px]"
          style={{ bottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom, 0px)))' }}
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

      <ConfirmActionDialog
        open={!!budgetToDelete}
        onOpenChange={(open) => {
          if (!open) setBudgetToDelete(null);
        }}
        title="Delete this budget?"
        description={
          budgetToDelete
            ? `This removes the ${budgetToDelete.category} budget for ${budgetToDelete.month}.`
            : 'This budget will be permanently removed.'
        }
        confirmLabel={deleteBudgetMutation.isPending ? 'Deleting...' : 'Delete budget'}
        onConfirm={confirmDeleteBudget}
        destructive
      />

      <ConfirmActionDialog
        open={!!goalToDelete}
        onOpenChange={(open) => {
          if (!open) setGoalToDelete(null);
        }}
        title="Delete this goal?"
        description={
          goalToDelete
            ? `This removes the ${goalToDelete.name} savings goal permanently. Associated funds will not be deleted but they will no longer be tracked towards this goal.`
            : 'This goal will be permanently removed.'
        }
        confirmLabel={deleteGoalMutation.isPending ? 'Deleting...' : 'Delete goal'}
        onConfirm={() => {
          if (goalToDelete) {
            deleteGoalMutation.mutate(goalToDelete.id);
            setGoalToDelete(null);
          }
        }}
        destructive
      />
    </div>
  );
};
