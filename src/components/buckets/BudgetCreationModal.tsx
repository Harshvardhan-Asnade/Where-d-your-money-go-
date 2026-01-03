import { useState } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categories as defaultCategories } from '@/data/mockData';
import { Budget } from '@/types/expense';
import { cn } from '@/lib/utils';

interface BudgetCreationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (budget: Omit<Budget, 'id' | 'spent'>) => void;
    isLoading?: boolean;
}

export const BudgetCreationModal = ({ isOpen, onClose, onSubmit, isLoading }: BudgetCreationModalProps) => {
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const [budget, setBudget] = useState({
        category: '',
        limit: 0,
        month: currentMonth,
    });

    const handleSubmit = () => {
        if (!budget.category) {
            return;
        }
        if (budget.limit <= 0) {
            return;
        }
        onSubmit(budget);
        setBudget({ category: '', limit: 0, month: currentMonth });
    };

    const selectedCategory = defaultCategories.find(c => c.name === budget.category);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-between">
                        <span>Create Budget</span>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-8 w-8"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                    {/* Preview Card */}
                    {budget.category && budget.limit > 0 && (
                        <div className="bg-gradient-to-br from-primary/10 via-secondary/20 to-primary/10 rounded-2xl p-4 border-l-4 border-primary">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">{selectedCategory?.emoji}</span>
                                <div className="flex-1">
                                    <p className="font-bold text-lg">{budget.category}</p>
                                    <p className="text-sm text-muted-foreground">
                                        Budget: ₹{budget.limit.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Category</label>
                            <Select value={budget.category} onValueChange={(value) => setBudget({ ...budget, category: value })}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {defaultCategories.map((category) => (
                                        <SelectItem key={category.id} value={category.name}>
                                            <div className="flex items-center gap-2">
                                                <span>{category.emoji}</span>
                                                <span>{category.name}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Budget Limit</label>
                            <div className="flex items-center gap-2 mt-1 p-3 bg-muted rounded-xl border border-border focus-within:border-primary transition-colors">
                                <span className="text-lg font-medium">₹</span>
                                <Input
                                    type="number"
                                    value={budget.limit || ''}
                                    onChange={(e) => setBudget({ ...budget, limit: parseInt(e.target.value) || 0 })}
                                    placeholder="0"
                                    className="flex-1 bg-transparent border-0 p-0 text-lg focus-visible:ring-0 focus-visible:ring-offset-0"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Month</label>
                            <Input
                                type="month"
                                value={budget.month}
                                onChange={(e) => setBudget({ ...budget, month: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-2">
                        <Button
                            onClick={handleSubmit}
                            disabled={!budget.category || budget.limit <= 0 || isLoading}
                            className="flex-1"
                        >
                            {isLoading ? 'Creating...' : 'Create Budget'}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
