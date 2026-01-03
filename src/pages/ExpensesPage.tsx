
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExpenseHeader } from '@/components/expenses/ExpenseHeader';
import { TransactionList } from '@/components/expenses/TransactionList';
import { FloatingActionButton } from '@/components/expenses/FloatingActionButton';
import { AddTransactionModal } from '@/components/expenses/AddTransactionModal';
import { api } from '@/lib/api';
import { Transaction } from '@/types/expense';
import { toast } from 'sonner';

export const ExpensesPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: api.getTransactions,
    });

    const createTransactionMutation = useMutation({
        mutationFn: api.createTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            toast.success('Transaction added successfully');
            setIsModalOpen(false);
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to add transaction');
        },
    });

    const handleAddTransaction = (newTransaction: Omit<Transaction, 'id' | 'date' | 'emoji'>) => {
        // Generate emoji based on category (simplified logic, ideally use an API or map)
        const categoryEmojiMap: Record<string, string> = {
            'Food': '🍽️',
            'Work': '💼',
            'Transport': '🚗',
            'Shopping': '🛒',
            'Entertainment': '🎬',
        };

        createTransactionMutation.mutate({
            ...newTransaction,
            date: new Date().toISOString().split('T')[0], // Today's date
            emoji: categoryEmojiMap[newTransaction.category] || '💰',
        });
    };

    const calculateBalance = () => {
        return transactions.reduce((acc, curr) => {
            return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
        }, 0);
    };

    const calculateIncome = () => {
        return transactions
            .filter((t) => t.type === 'income')
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    const calculateExpense = () => {
        return transactions
            .filter((t) => t.type === 'expense')
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    return (
        <div className="bg-background min-h-screen relative pb-24">
            <ExpenseHeader
                selectedMonth={new Date().getMonth()}
                selectedYear={new Date().getFullYear()}
                spent={calculateExpense()}
                income={calculateIncome()}
                onMonthClick={() => { }}
            />

            <div className="bg-background rounded-t-[32px] -mt-6 relative z-10 pt-6 min-h-[500px]">
                {isLoading ? (
                    <div className="flex justify-center p-8 text-muted-foreground">Loading transactions...</div>
                ) : (
                    <TransactionList
                        transactions={transactions}
                        onAddClick={() => setIsModalOpen(true)}
                    />
                )}
            </div>

            <FloatingActionButton onClick={() => setIsModalOpen(true)} />

            <AddTransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddTransaction}
            />
        </div>
    );
};
