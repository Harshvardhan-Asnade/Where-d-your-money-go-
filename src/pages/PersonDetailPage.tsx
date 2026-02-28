import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useCurrency } from '@/context/CurrencyContext';
import { PersonTimeline } from '@/components/persons/PersonTimeline';
import { ArrowLeft, TrendingUp, TrendingDown, Scale } from 'lucide-react';
import { motion } from 'framer-motion';

export const PersonDetailPage = () => {
    const { personName } = useParams<{ personName: string }>();
    const navigate = useNavigate();
    const { formatAmount } = useCurrency();
    const decodedName = decodeURIComponent(personName || '');

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: api.getTransactions,
    });

    // Filter loan transactions for this person
    const loanTransactions = transactions.filter(
        (t) => t.type === 'loan' && t.person?.toLowerCase() === decodedName.toLowerCase()
    );

    const totalGiven = loanTransactions
        .filter((t) => t.category.toLowerCase().includes('given'))
        .reduce((s, t) => s + t.amount, 0);

    const totalTaken = loanTransactions
        .filter((t) => t.category.toLowerCase().includes('taken'))
        .reduce((s, t) => s + t.amount, 0);

    const netBalance = totalGiven - totalTaken;

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <div className="bg-card px-4 py-3 flex items-center gap-4 card-shadow sticky top-0 z-30">
                <button
                    className="p-2 rounded-full hover:bg-muted/50 transition-all active:scale-95"
                    onClick={() => navigate(-1)}
                    aria-label="Go back"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                        {decodedName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-lg font-bold leading-tight">{decodedName}</h1>
                        <p className="text-xs text-muted-foreground">
                            {loanTransactions.length} transaction{loanTransactions.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                </div>
            </div>

            {/* Loading Skeleton */}
            {isLoading ? (
                <div className="p-4 space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-24 bg-muted/50 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    {(totalGiven > 0 || totalTaken > 0) && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                            className="px-4 pt-4 pb-1 grid grid-cols-3 gap-2"
                        >
                            {/* Given */}
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 text-center">
                                <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-emerald-500/15 flex items-center justify-center">
                                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 mb-0.5">
                                    Sent
                                </p>
                                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 truncate">
                                    {formatAmount(totalGiven)}
                                </p>
                            </div>

                            {/* Taken */}
                            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3 text-center">
                                <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-red-500/15 flex items-center justify-center">
                                    <TrendingDown className="w-4 h-4 text-red-500" />
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-red-500 mb-0.5">
                                    Received
                                </p>
                                <p className="text-sm font-extrabold text-red-600 dark:text-red-400 truncate">
                                    {formatAmount(totalTaken)}
                                </p>
                            </div>

                            {/* Net */}
                            <div className="bg-card border border-border/60 rounded-2xl p-3 text-center">
                                <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-muted flex items-center justify-center">
                                    <Scale className="w-4 h-4 text-foreground/70" />
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                                    Net
                                </p>
                                <p
                                    className={`text-sm font-extrabold truncate ${netBalance > 0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : netBalance < 0
                                            ? 'text-red-600 dark:text-red-400'
                                            : 'text-foreground'
                                        }`}
                                >
                                    {netBalance > 0 ? '+' : ''}
                                    {formatAmount(Math.abs(netBalance))}
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* Timeline section heading */}
                    {loanTransactions.length > 0 && (
                        <div className="px-4 pt-4 pb-1">
                            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                                Transaction Timeline
                            </h2>
                        </div>
                    )}

                    {/* Timeline */}
                    <PersonTimeline personName={decodedName} transactions={transactions} />
                </>
            )}
        </div>
    );
};
