import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExpenseHeader } from '@/components/expenses/ExpenseHeader';
import { TransactionList } from '@/components/expenses/TransactionList';
import { FloatingActionButton } from '@/components/expenses/FloatingActionButton';
import { AddTransactionModal } from '@/components/expenses/AddTransactionModal';
import { TransactionDetailModal } from '@/components/expenses/TransactionDetailModal';
import { api } from '@/lib/api';
import { Transaction } from '@/types/expense';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

interface ExpensesPageProps {
    onProfileClick?: () => void;
    onModalStateChange?: (isOpen: boolean) => void;
    onAnalyticsClick?: () => void;
}

export const ExpensesPage = ({ onProfileClick, onModalStateChange, onAnalyticsClick }: ExpensesPageProps = {}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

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
            handleCloseModal();
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to add transaction');
        },
    });

    const updateTransactionMutation = useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Transaction> }) =>
            api.updateTransaction(id, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            toast.success('Transaction updated successfully');
            setIsDetailModalOpen(false);
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update transaction');
        },
    });

    const deleteTransactionMutation = useMutation({
        mutationFn: api.deleteTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            toast.success('Transaction deleted');
            setIsDetailModalOpen(false);
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to delete transaction');
        },
    });

    const handleOpenModal = () => {
        setIsModalOpen(true);
        onModalStateChange?.(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        onModalStateChange?.(false);
    };

    const handleAddTransaction = (newTransaction: Omit<Transaction, 'id' | 'date' | 'emoji'>) => {
        // Generate emoji based on category (simplified logic, ideally use an API or map)
        const categoryEmojiMap: Record<string, string> = {
            'Food': '🍽️',
            'Work': '💼',
            'Transport': '🚗',
            'Shopping': '🛒',
            'Entertainment': '🎬',
            'Subscription': '📅'
        };

        createTransactionMutation.mutate({
            ...newTransaction,
            date: new Date().toISOString().split('T')[0], // Today's date
            emoji: categoryEmojiMap[newTransaction.category] || '💰',
        });
    };

    const handleTransactionClick = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setIsDetailModalOpen(true);
    };

    const handleUpdateTransaction = (id: string, updates: Partial<Transaction>) => {
        updateTransactionMutation.mutate({ id, updates });
    };

    const handleDeleteTransaction = (id: string) => {
        deleteTransactionMutation.mutate(id);
    };

    const handlePrevMonth = () => {
        if (selectedMonth === 0) {
            setSelectedMonth(11);
            setSelectedYear(selectedYear - 1);
        } else {
            setSelectedMonth(selectedMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (selectedMonth === 11) {
            setSelectedMonth(0);
            setSelectedYear(selectedYear + 1);
        } else {
            setSelectedMonth(selectedMonth + 1);
        }
    };

    const filteredTransactions = useMemo(() => {
        return transactions.filter((t) => {
            const date = new Date(t.date);
            return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
        });
    }, [transactions, selectedMonth, selectedYear]);

    const handleExportCSV = async () => {
        if (filteredTransactions.length === 0) {
            toast.error("No transactions to export for this month");
            return;
        }

        const headers = ["Date", "Type", "Category", "Amount", "Title"];
        const csvContent = [
            headers.join(","),
            ...filteredTransactions.map(t =>
                [t.date, t.type, t.category, t.amount, `"${t.title || ''}"`].join(",")
            )
        ].join("\n");

        const filename = `transactions_${selectedYear}_${selectedMonth + 1}.csv`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const file = new File([blob], filename, { type: 'text/csv' });

        // Try using Web Share API
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    title: 'Export Transactions',
                    text: `Here are my transactions for ${selectedMonth + 1}/${selectedYear}`,
                    files: [file]
                });
                toast.success("Shared successfully");
                return;
            } catch (error) {
                if ((error as Error).name !== 'AbortError') {
                    console.error('Error sharing:', error);
                    toast.error('Failed to share, downloading instead...');
                } else {
                    // User cancelled share
                    return;
                }
            }
        }

        // Fallback to download
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const calculateBalance = () => {
        return transactions.reduce((acc, curr) => {
            return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
        }, 0);
    };

    const calculateIncome = () => {
        return filteredTransactions
            .filter((t) => t.type === 'income')
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    const calculateExpense = () => {
        return filteredTransactions
            .filter((t) => t.type === 'expense')
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    return (
        <div className="bg-background min-h-screen relative pb-24">
            <ExpenseHeader
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                spent={calculateExpense()}
                income={calculateIncome()}
                onMonthClick={() => { }} // Optional: Can open a date picker
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onExport={handleExportCSV}
                onProfileClick={onProfileClick}
                onAddMoney={handleOpenModal}
                onAnalytics={onAnalyticsClick}
            />

            <div className="bg-background rounded-t-[32px] -mt-6 relative z-10 pt-6 min-h-[500px]">
                {isLoading ? (
                    <div className="px-6 space-y-4 pt-4">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-20 w-full rounded-[32px]" />
                        ))}
                    </div>
                ) : (
                    <TransactionList
                        transactions={filteredTransactions}
                        onAddClick={handleOpenModal}
                        onTransactionClick={handleTransactionClick}
                        onDeleteTransaction={handleDeleteTransaction}
                    />
                )}
            </div>

            <FloatingActionButton onClick={handleOpenModal} />

            <AddTransactionModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onAdd={handleAddTransaction}
            />

            <TransactionDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                transaction={selectedTransaction}
                onUpdate={handleUpdateTransaction}
                onDelete={handleDeleteTransaction}
            />
        </div>
    );
};
