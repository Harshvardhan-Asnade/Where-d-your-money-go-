import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Transaction } from '@/types/expense';
import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { CategorySelectionModal } from './CategorySelectionModal';
import { categories } from '@/data/mockData';

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction | null;
    onUpdate: (id: string, updates: Partial<Transaction>) => void;
    onDelete: (id: string) => void;
    isLoanVerified?: boolean;
    onToggleLoanVerification?: (id: string, verified: boolean) => void;
}

export const TransactionDetailModal = ({
    isOpen,
    onClose,
    transaction,
    onUpdate,
    onDelete,
    isLoanVerified = false,
    onToggleLoanVerification,
}: TransactionDetailModalProps) => {
    const [formData, setFormData] = useState<Partial<Transaction>>({});
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    useEffect(() => {
        if (transaction) {
            setFormData(transaction);
        }
    }, [transaction]);

    if (!transaction) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(transaction.id, formData);
        onClose();
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="sm:max-w-md rounded-[32px] p-6">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-center">Edit Transaction</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">Title</label>
                                <Input
                                    value={formData.title ?? ''}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="rounded-xl mt-1.5"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">Amount</label>
                                <Input
                                    type="number"
                                    value={formData.amount ?? 0}
                                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                                    className="rounded-xl mt-1.5"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground ml-1">Category</label>
                                    <button
                                        type="button"
                                        onClick={() => setIsCategoryModalOpen(true)}
                                        className="w-full mt-1.5 p-3 bg-muted/30 rounded-xl outline-none focus:ring-2 focus:ring-primary transition-all text-left flex items-center gap-2 text-sm"
                                    >
                                        <span className="text-lg">{formData.category ? categories.find(c => c.name === formData.category)?.emoji : '📁'}</span>
                                        <span className="text-foreground">{formData.category || 'Select'}</span>
                                    </button>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground ml-1">Type</label>
                                    <Select
                                        value={formData.type}
                                        onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense' | 'loan' })}
                                    >
                                        <SelectTrigger className="rounded-xl mt-1.5">
                                            <SelectValue placeholder="Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="expense">Expense</SelectItem>
                                            <SelectItem value="income">Income</SelectItem>
                                            <SelectItem value="loan">Loan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {formData.type === 'loan' && (
                                <>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground ml-1">Person</label>
                                        <Input
                                            value={formData.person ?? ''}
                                            onChange={(e) => setFormData({ ...formData, person: e.target.value })}
                                            className="rounded-xl mt-1.5"
                                        />
                                    </div>
                                    <div className="bg-muted/30 rounded-xl p-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-foreground">Loan Verification</span>
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isLoanVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {isLoanVerified ? 'Verified' : 'Pending'}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onToggleLoanVerification?.(transaction.id, !isLoanVerified)}
                                            className="mt-3 w-full py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                                        >
                                            {isLoanVerified ? 'Mark as Pending' : 'Mark as Verified'}
                                        </button>
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">Date</label>
                                <Input
                                    type="date"
                                    value={formData.date?.split('T')[0] ?? ''}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="rounded-xl mt-1.5"
                                />
                            </div>
                        </div>

                        <DialogFooter className="flex-col !space-x-0 gap-3 mt-6">
                            <Button type="submit" className="w-full rounded-xl h-12 text-base font-semibold">
                                Save Changes
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => {
                                    onDelete(transaction.id);
                                    onClose();
                                }}
                                className="w-full rounded-xl h-12 text-base font-semibold bg-red-100 text-red-600 hover:bg-red-200"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Transaction
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Category Selection Modal */}
            <CategorySelectionModal
                isOpen={isCategoryModalOpen}
                onClose={() => setIsCategoryModalOpen(false)}
                onSelect={(category) => setFormData({ ...formData, category })}
                selectedCategory={formData.category}
            />
        </>
    );
};
