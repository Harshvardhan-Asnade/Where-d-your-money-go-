
import { useState, useEffect } from 'react';
import { Wallet, Flag, Calendar, Plus, Copy } from 'lucide-react';
import { BucketTab, Goal, Budget } from '@/types/expense';
import { goalIcons, goalColors, months } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { BudgetCreationModal } from '@/components/buckets/BudgetCreationModal';
import { BudgetItem } from '@/components/buckets/BudgetItem';

export const BucketsPage = () => {
  const [activeTab, setActiveTab] = useState<BucketTab>('budgets');
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [isCreatingBudget, setIsCreatingBudget] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    emoji: '💰',
    targetAmount: 0,
    color: '#10B981',
  });

  const queryClient = useQueryClient();
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const currentMonthStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

  const { data: goals = [] } = useQuery({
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
    if (window.confirm('Are you sure you want to delete this budget?')) {
      deleteBudgetMutation.mutate(id);
    }
  };

  if (isCreatingGoal) {
    return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <div className="bg-card px-4 py-4 flex items-center gap-4 border-b border-border">
          <button onClick={() => setIsCreatingGoal(false)} className="text-lg">
            ✕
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
                <p className="text-sm text-muted-foreground">
                  ₹0 / ₹{newGoal.targetAmount || 0}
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
              <span className="text-lg font-medium">₹</span>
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
      <div className="bg-card p-4">
        <div className="flex gap-2 p-1 bg-muted rounded-xl">
          <button
            onClick={() => setActiveTab('budgets')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors",
              activeTab === 'budgets'
                ? "bg-card text-foreground card-shadow"
                : "text-muted-foreground"
            )}
          >
            <Wallet className="w-4 h-4" />
            Budgets
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors",
              activeTab === 'goals'
                ? "bg-card text-foreground card-shadow"
                : "text-muted-foreground"
            )}
          >
            <Flag className="w-4 h-4" />
            Goals
          </button>
        </div>

        {/* Month indicator */}
        <div className="flex items-center gap-2 mt-4 text-primary bg-secondary px-3 py-2 rounded-lg w-fit">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium">
            {months[currentMonth]} {currentYear}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'budgets' ? (
          budgetsWithSpent.length === 0 ? (
            <div className="bg-card rounded-2xl p-6 card-shadow text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[hsl(var(--transaction-icon-bg))] rounded-2xl flex items-center justify-center">
                <Wallet className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Monthly Budgets</h3>
              <ol className="text-left text-muted-foreground space-y-2 mb-6">
                <li>1. Pick a category</li>
                <li>2. Set a spending limit</li>
                <li>3. Track what's left</li>
              </ol>
              <button
                onClick={() => setIsCreatingBudget(true)}
                className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold flex items-center justify-center gap-2 mb-3"
              >
                <Plus className="w-4 h-4" />
                Create Your First Budget
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {budgetsWithSpent.map((budget) => (
                <BudgetItem
                  key={budget.id}
                  budget={budget}
                  onDelete={handleDeleteBudget}
                />
              ))}
            </div>
          )
        ) : (
          goals.length === 0 ? (
            <div className="bg-card rounded-[28px] p-6 card-shadow text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[hsl(var(--transaction-icon-bg))] rounded-2xl flex items-center justify-center">
                <Flag className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Savings Goals</h3>
              <ol className="text-left text-muted-foreground space-y-2 mb-6">
                <li>1. Set a target amount</li>
                <li>2. Add money over time</li>
                <li>3. Track your progress</li>
              </ol>
              <button
                onClick={() => setIsCreatingGoal(true)}
                className="text-primary font-semibold border-2 border-primary/30 py-3 rounded-xl w-full"
              >
                Create Your First Goal
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="bg-card rounded-xl p-4 card-shadow hover:card-shadow-hover transition-premium border-l-4 cursor-pointer"
                  style={{ borderColor: goal.color }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{goal.emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold">{goal.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ₹{goal.currentAmount} / ₹{goal.targetAmount}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${(goal.currentAmount / goal.targetAmount) * 100}%`,
                        backgroundColor: goal.color,
                      }}
                    />
                  </div>
                </div>
              ))}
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
