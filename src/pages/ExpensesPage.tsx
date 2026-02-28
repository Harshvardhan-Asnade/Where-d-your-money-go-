import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExpenseHeader } from '@/components/expenses/ExpenseHeader';
import { TransactionList } from '@/components/expenses/TransactionList';
import { FloatingActionButton } from '@/components/expenses/FloatingActionButton';
import { AddTransactionModal } from '@/components/expenses/AddTransactionModal';
import { TransactionDetailModal } from '@/components/expenses/TransactionDetailModal';
import { NotificationCenterModal } from '@/components/expenses/NotificationCenterModal';
import { LoanSummaryBanner } from '@/components/expenses/LoanSummaryBanner';
import { PWAInstallGuide } from '@/components/pwa/PWAInstallGuide';
import { api } from '@/lib/api';
import { Transaction } from '@/types/expense';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrency } from '@/context/CurrencyContext';
import { isFeatureEnabled } from '@/lib/featureFlags';

interface ExpensesPageProps {
    onProfileClick?: () => void;
    onModalStateChange?: (isOpen: boolean) => void;
    onAnalyticsClick?: () => void;
}

type AddTransactionInput = Omit<Transaction, 'id' | 'date' | 'emoji'> & {
    hint?: string;
    loanVerified?: boolean;
};

const LOAN_VERIFICATION_STORAGE_KEY = 'loanVerificationStatus';

const getStoredMap = (key: string): Record<string, boolean> => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch (_error) {
        return {};
    }
};

export const ExpensesPage = ({ onProfileClick, onModalStateChange, onAnalyticsClick }: ExpensesPageProps = {}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [loanVerificationMap, setLoanVerificationMap] = useState<Record<string, boolean>>(() => getStoredMap(LOAN_VERIFICATION_STORAGE_KEY));
    const { formatAmount } = useCurrency();
    const networkEnabled = isFeatureEnabled('shared_network_chat_v1');

    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading, isFetching } = useQuery({
        queryKey: ['transactions'],
        queryFn: api.getTransactions,
    });

    // DB notification unread count
    const { data: dbNotifications = [] } = useQuery({
        queryKey: ['notifications'],
        queryFn: api.getNotifications,
        enabled: networkEnabled,
        refetchInterval: 30000,
    });

    const dbUnreadCount = dbNotifications.filter((n) => !n.isRead).length;

    const setLoanVerified = (transactionId: string, verified: boolean) => {
        setLoanVerificationMap((prev) => ({
            ...prev,
            [transactionId]: verified,
        }));
    };

    const createTransactionMutation = useMutation({
        mutationFn: api.createTransaction,
        onSuccess: (data, variables) => {
            if (variables.type === 'loan' && data?.id) {
                setLoanVerified(data.id, !!variables.loanVerified);
            }

            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            const label = variables.type === 'expense' ? 'Expense' : variables.type === 'income' ? 'Income' : 'Loan';
            toast.success(`${label} of ${formatAmount(variables.amount)} added under ${variables.category}`);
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
        onSuccess: (_data, id) => {
            // Clean up local verification map
            setLoanVerificationMap((prev) => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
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

    const handleAddTransaction = (newTransaction: AddTransactionInput) => {
        // Generate emoji based on category (simplified logic, ideally use an API or map)
        const categoryEmojiMap: Record<string, string> = {
            'Food': '🍽️',
            'Work': '💼',
            'Transport': '🚗',
            'Shopping': '🛒',
            'Entertainment': '🎬',
            'Subscription': '📅',
            'Loan Given': '💸',
            'Loan Taken': '💰',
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

    const handleToggleLoanVerification = (transactionId: string, verified: boolean) => {
        setLoanVerified(transactionId, verified);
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

    const unreadNotificationCount = dbUnreadCount;

    // Compute last 7 day spending totals for the sparkline
    const last7DayTotals = useMemo(() => {
        const days: number[] = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const total = transactions
                .filter(t => t.date.startsWith(dateStr) && t.type === 'expense')
                .reduce((s, t) => s + t.amount, 0);
            days.push(total);
        }
        return days;
    }, [transactions]);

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
        // Use filtered transactions (current month) for balance, not all-time
        return filteredTransactions.reduce((acc, curr) => {
            const isLoanTaken = curr.type === 'loan' && curr.category.toLowerCase().includes('taken');
            return curr.type === 'income' || isLoanTaken ? acc + curr.amount : acc - curr.amount;
        }, 0);
    };

    const calculateIncome = () => {
        return filteredTransactions
            .filter((t) => t.type === 'income' || (t.type === 'loan' && t.category.toLowerCase().includes('taken')))
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    const calculateExpense = () => {
        return filteredTransactions
            .filter((t) => t.type === 'expense' || (t.type === 'loan' && t.category.toLowerCase().includes('given')))
            .reduce((acc, curr) => acc + curr.amount, 0);
    };

    return (
        <div className="bg-background min-h-screen relative pb-24">
            <ExpenseHeader
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                spent={calculateExpense()}
                income={calculateIncome()}
                last7DayTotals={last7DayTotals}
                onMonthClick={() => { }}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onExport={handleExportCSV}
                onProfileClick={onProfileClick}
                onAddMoney={handleOpenModal}
                onAnalytics={onAnalyticsClick}
                onNotifications={() => setIsNotificationCenterOpen(true)}
                unreadNotifications={unreadNotificationCount}
            />

            {/* Loan Summary Banner */}
            <LoanSummaryBanner transactions={transactions} />

            {/* Refetch indicator */}
            {isFetching && !isLoading && (
                <div className="flex items-center justify-center gap-1.5 py-1.5">
                    <span className="text-[11px] text-muted-foreground font-medium">Refreshing</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '120ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '240ms' }} />
                </div>
            )}

            <div className="bg-background rounded-t-[32px] -mt-6 relative z-10 pt-6 min-h-[500px]">
                <div className="px-4 md:px-0">
                    <PWAInstallGuide />
                </div>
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
                        loanVerificationMap={loanVerificationMap}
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
                isLoanVerified={selectedTransaction ? !!loanVerificationMap[selectedTransaction.id] : false}
                onToggleLoanVerification={handleToggleLoanVerification}
            />

            <NotificationCenterModal
                isOpen={isNotificationCenterOpen}
                onClose={() => setIsNotificationCenterOpen(false)}
            />
        </div>
    );
};
