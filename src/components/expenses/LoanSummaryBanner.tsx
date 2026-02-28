import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

interface LoanSummaryBannerProps {
    transactions: Array<{
        type: string;
        category: string;
        amount: number;
    }>;
}

/**
 * Shows a compact banner summarising outstanding loans:
 * - "To collect" = loans given (type: loan, category includes 'given')
 * - "To repay"   = loans taken (type: loan, category includes 'taken')
 * Only renders when there are outstanding loans.
 */
export const LoanSummaryBanner = ({ transactions }: LoanSummaryBannerProps) => {
    const { currency } = useCurrency();

    const toCollect = transactions
        .filter(t => t.type === 'loan' && t.category.toLowerCase().includes('given'))
        .reduce((s, t) => s + t.amount, 0);

    const toRepay = transactions
        .filter(t => t.type === 'loan' && t.category.toLowerCase().includes('taken'))
        .reduce((s, t) => s + t.amount, 0);

    if (toCollect === 0 && toRepay === 0) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="px-4 md:px-6 mb-3 flex gap-2"
            >
                {toCollect > 0 && (
                    <div className="flex-1 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-3 py-2.5">
                        <div className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wide leading-none mb-0.5">To Collect</p>
                            <p className="text-sm font-bold text-emerald-700 truncate">{currency.symbol}{toCollect.toLocaleString()}</p>
                        </div>
                    </div>
                )}
                {toRepay > 0 && (
                    <div className="flex-1 flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 rounded-2xl px-3 py-2.5">
                        <div className="w-7 h-7 rounded-full bg-rose-500/15 flex items-center justify-center shrink-0">
                            <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-rose-500 uppercase tracking-wide leading-none mb-0.5">To Repay</p>
                            <p className="text-sm font-bold text-rose-600 truncate">{currency.symbol}{toRepay.toLocaleString()}</p>
                        </div>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
};
