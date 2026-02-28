import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Budget } from '@/types/expense';
import { categories as defaultCategories } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/context/CurrencyContext';

interface BudgetItemProps {
    budget: Budget;
    onDelete: (id: string) => void;
    isConfirming?: boolean;
}

export const BudgetItem = ({ budget, onDelete, isConfirming = false }: BudgetItemProps) => {
    const category = defaultCategories.find(c => c.name === budget.category);
    const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
    const { currency } = useCurrency();

    // Color coding based on percentage
    const getProgressColor = () => {
        if (percentage >= 100) return 'bg-destructive';
        if (percentage >= 90) return 'bg-warning';
        if (percentage >= 80) return 'bg-yellow-500';
        return 'bg-success';
    };

    const getTextColor = () => {
        if (percentage >= 100) return 'text-destructive';
        if (percentage >= 90) return 'text-warning';
        if (percentage >= 80) return 'text-yellow-600';
        return 'text-success';
    };

    const getBorderColor = () => {
        if (percentage >= 100) return '#DC2626'; // red
        if (percentage >= 80) return '#F59E0B'; // amber
        return '#10B981'; // green
    };

    return (
        <div
            className="bg-card elevation-1 hover:elevation-2 state-layer interactive-card rounded-3xl p-5 transition-smooth border-l-4 relative overflow-hidden"
            style={{ borderLeftColor: getBorderColor() }}
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">{category?.emoji || '💰'}</span>
                    <div>
                        <h3 className="font-bold text-lg">{budget.category}</h3>
                        <p className="text-sm text-muted-foreground">
                            {currency.symbol}{budget.spent.toLocaleString()} / {currency.symbol}{budget.limit.toLocaleString()}
                        </p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size={isConfirming ? 'sm' : 'icon'}
                    className={cn(
                        'h-8 transition-all',
                        isConfirming
                            ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90 px-3 gap-1.5 text-xs font-semibold'
                            : 'w-8 text-destructive hover:text-destructive hover:bg-destructive/10'
                    )}
                    onClick={() => onDelete(budget.id)}
                >
                    <Trash2 className="h-4 w-4" />
                    {isConfirming && <span>Confirm?</span>}
                </Button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                    <span className={cn("font-semibold", getTextColor())}>
                        {percentage.toFixed(0)}% used
                    </span>
                    <span className="text-muted-foreground">
                        {currency.symbol}{(budget.limit - budget.spent).toLocaleString()} left
                    </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                        className={cn("h-full rounded-full transition-all duration-500 ease-out", getProgressColor())}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>

            {/* Warning Messages */}
            {percentage >= 100 && (
                <div className="mt-3 p-2 bg-destructive/10 rounded-lg">
                    <p className="text-xs text-destructive font-medium">⚠️ Budget exceeded!</p>
                </div>
            )}
            {percentage >= 90 && percentage < 100 && (
                <div className="mt-3 p-2 bg-warning/10 rounded-lg">
                    <p className="text-xs text-warning font-medium">⚠️ Approaching budget limit</p>
                </div>
            )}
        </div>
    );
};
