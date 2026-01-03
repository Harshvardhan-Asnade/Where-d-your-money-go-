import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Transaction } from '@/types/expense';
import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction | null;
    onUpdate: (id: string, updates: Partial<Transaction>) => void;
    onDelete: (id: string) => void;
}

export const TransactionDetailModal = ({ isOpen, onClose, transaction, onUpdate, onDelete }: TransactionDetailModalProps) => {
    const [formData, setFormData] = useState<Partial<Transaction>>({});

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
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                                >
                                    <SelectTrigger className="rounded-xl mt-1.5">
                                        <SelectValue placeholder="Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Food">Food 🍽️</SelectItem>
                                        <SelectItem value="Transport">Transport 🚗</SelectItem>
                                        <SelectItem value="Shopping">Shopping 🛒</SelectItem>
                                        <SelectItem value="Entertainment">Entertainment 🎬</SelectItem>
                                        <SelectItem value="Work">Work 💼</SelectItem>
                                        <SelectItem value="Subscription">Subscription 📅</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">Type</label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense' })}
                                >
                                    <SelectTrigger className="rounded-xl mt-1.5">
                                        <SelectValue placeholder="Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="expense">Expense</SelectItem>
                                        <SelectItem value="income">Income</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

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
    );
};
