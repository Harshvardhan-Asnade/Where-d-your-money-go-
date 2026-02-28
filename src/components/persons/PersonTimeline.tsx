import { Transaction } from '@/types/expense';
import { useCurrency } from '@/context/CurrencyContext';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { Wallet, Briefcase } from 'lucide-react';

interface PersonTimelineProps {
    personName: string;
    transactions: Transaction[];
}

export const PersonTimeline = ({ personName, transactions }: PersonTimelineProps) => {
    const { formatAmount } = useCurrency();

    // Filter only loan transactions for this person, sorted by date desc
    const loanTransactions = transactions
        .filter(t => t.type === 'loan' && t.person?.toLowerCase() === personName.toLowerCase())
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (loanTransactions.length === 0) {
        return (
            <div className="text-center py-16 px-4">
                <div className="w-20 h-20 mx-auto mb-5 bg-muted/50 rounded-[2rem] flex items-center justify-center -rotate-6 hover:rotate-0 transition-transform duration-300">
                    <Wallet className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-foreground/90">No loan history</h3>
                <p className="text-muted-foreground mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">
                    No loan transactions found with {personName}. Add a loan transaction to see the timeline.
                </p>
            </div>
        );
    }

    return (
        <div className="relative py-12 px-4 max-w-4xl mx-auto overflow-hidden">
            {/* Center vertical line (Desktop) / Left vertical line (Mobile) */}
            <div className="absolute top-0 bottom-0 w-[2px] bg-foreground md:left-1/2 left-8 md:-translate-x-1/2 -translate-x-[1px] z-0" />

            <div className="relative z-10 space-y-8 md:space-y-12">
                {loanTransactions.map((transaction, index) => {
                    const isLoanTaken = transaction.category.toLowerCase().includes('taken');
                    const isLeftDesktop = index % 2 === 0;
                    const transDate = parseISO(transaction.date);

                    const cardContent = (
                        <div className="bg-card rounded-2xl p-5 border border-border/60 shadow-sm hover:shadow-md transition-shadow relative">
                            {/* Direction & Amount Row */}
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h4 className="font-semibold text-foreground text-lg leading-tight mb-1">
                                        {transaction.title}
                                    </h4>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                                        {isLoanTaken ? 'Received' : 'Sent'}
                                    </span>
                                </div>
                                <p className="text-xl font-bold tracking-tight text-foreground">
                                    {isLoanTaken ? '+' : '-'}{formatAmount(transaction.amount)}
                                </p>
                            </div>

                            {/* Mobile date (hidden on md+) */}
                            <p className="text-xs text-muted-foreground font-semibold md:hidden mt-4 pt-4 border-t border-border/40">
                                {format(transDate, 'dd MMMM yyyy')}
                            </p>
                        </div>
                    );

                    const dateContentDesktop = (
                        <div className={`hidden md:flex flex-col justify-center h-full ${isLeftDesktop ? 'pl-10 items-start' : 'pr-10 items-end'}`}>
                            <span className="text-sm font-bold text-foreground/80 tracking-wide">
                                {format(transDate, 'dd MMMM yyyy')}
                            </span>
                        </div>
                    );

                    return (
                        <motion.div
                            key={transaction.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                delay: index * 0.1,
                                type: 'spring',
                                stiffness: 200,
                                damping: 20,
                            }}
                            className="relative flex items-center justify-between w-full"
                        >
                            {/* Left Side (Desktop) */}
                            <div className={`hidden md:block w-1/2 ${isLeftDesktop ? 'pr-10' : ''}`}>
                                {isLeftDesktop ? cardContent : dateContentDesktop}
                            </div>

                            {/* Node (Desktop & Mobile) */}
                            <div className="absolute z-20 md:left-1/2 left-8 md:-translate-x-1/2 -translate-x-1/2">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-foreground flex items-center justify-center shadow-md border-[3px] border-background">
                                    <Briefcase className="w-3.5 h-3.5 md:w-5 md:h-5 text-background" />
                                </div>
                            </div>

                            {/* Right Side (Desktop) */}
                            <div className={`hidden md:block w-1/2 ${!isLeftDesktop ? 'pl-10' : ''}`}>
                                {!isLeftDesktop ? cardContent : dateContentDesktop}
                            </div>

                            {/* Mobile Layout (Visible only on < md) */}
                            <div className="md:hidden w-full pl-16">
                                {cardContent}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Bottom cap */}
            <div className="flex justify-start md:justify-center mt-12 relative z-10 pl-[1.875rem] md:pl-0">
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full border-[3px] border-background bg-foreground" />
            </div>
        </div>
    );
};
