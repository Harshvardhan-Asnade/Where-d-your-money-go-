import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/page/PageHeader';
import {
    Activity, TrendingUp, TrendingDown, Scale, ChevronDown, Users, User,
} from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { InlineError } from '@/components/page/InlineError';
import { PageState } from '@/components/page/PageState';
import { PersonTimeline } from '@/components/persons/PersonTimeline';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/context/CurrencyContext';

interface TimelinePageProps {
    onModalStateChange?: (isOpen: boolean) => void;
}

interface PersonGroup {
    key: string;              // unique lowercase key
    displayName: string;
    avatarUrl?: string | null;
    isFriend: boolean;
    isContact: boolean;
}

export const TimelinePage = ({ onModalStateChange: _m }: TimelinePageProps = {}) => {
    const { formatAmount } = useCurrency();
    const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

    const transactionsQuery = useQuery({ queryKey: ['transactions'], queryFn: api.getTransactions });
    const personsQuery = useQuery({ queryKey: ['persons'], queryFn: api.getPersons });
    const friendsQuery = useQuery({ queryKey: ['friends'], queryFn: api.getFriends });

    const isLoading = transactionsQuery.isLoading || personsQuery.isLoading || friendsQuery.isLoading;
    const hasError = transactionsQuery.isError;
    const errMsg = hasError ? getErrorMessage(transactionsQuery.error, "Couldn't load timeline.") : null;

    const transactions = transactionsQuery.data || [];
    const persons = personsQuery.data || [];
    const friends = friendsQuery.data || [];

    // --- Build unified person list ------------------------------------------

    const groups = new Map<string, PersonGroup>();

    // 1) Local contacts
    for (const p of persons) {
        const key = p.name.toLowerCase();
        groups.set(key, { key, displayName: p.name, isFriend: false, isContact: true });
    }

    // 2) Friends (may overlap with contacts by name, if so mark both flags)
    for (const f of friends) {
        const prof = f.connectedProfile;
        const name = prof?.fullName || prof?.username || prof?.email || '';
        if (!name) continue;
        const key = name.toLowerCase();
        const existing = groups.get(key);
        groups.set(key, {
            key,
            displayName: existing?.displayName ?? name,
            avatarUrl: prof?.avatarUrl,
            isFriend: true,
            isContact: existing?.isContact ?? false,
        });
    }

    // --- Per-person loan stats -----------------------------------------------

    const allGroups = Array.from(groups.values()).sort((a, b) =>
        a.displayName.localeCompare(b.displayName)
    );

    const loanTxns = transactions.filter((t) => t.type === 'loan');

    const statsFor = (name: string) => {
        const txns = loanTxns.filter((t) => t.person?.toLowerCase() === name.toLowerCase());
        const totalGiven = txns.filter((t) => t.category.toLowerCase().includes('given')).reduce((s, t) => s + t.amount, 0);
        const totalTaken = txns.filter((t) => t.category.toLowerCase().includes('taken')).reduce((s, t) => s + t.amount, 0);
        return { txns, totalGiven, totalTaken, net: totalGiven - totalTaken };
    };

    const toggle = (key: string) =>
        setExpandedKeys((prev) => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });

    // --- Render ---------------------------------------------------------------

    return (
        <div className="app-page-shell app-safe-bottom">
            <PageHeader
                title="Timeline"
                subtitle="Transaction history by person"
                icon={<Activity className="w-6 h-6 text-primary" />}
            />

            <div className="app-page-content pt-4 pb-24 lg:max-w-3xl lg:mx-auto">
                {isLoading ? (
                    <PageState variant="loading" title="Loading timeline" description="Fetching your transaction history." />
                ) : errMsg ? (
                    <InlineError message={errMsg} onRetry={() => transactionsQuery.refetch()} />
                ) : allGroups.length === 0 ? (
                    <PageState
                        variant="empty"
                        title="No contacts or friends yet"
                        description="Add contacts or connect with friends to see their loan timelines here."
                    />
                ) : (
                    <div className="space-y-3">
                        {allGroups.map((group, idx) => {
                            const { txns, totalGiven, totalTaken, net } = statsFor(group.displayName);
                            const isExpanded = expandedKeys.has(group.key);

                            return (
                                <motion.div
                                    key={group.key}
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="rounded-[2rem] bg-card border border-border/50 overflow-hidden elevation-1"
                                >
                                    {/* ── Header (always visible, tap to toggle) ── */}
                                    <button
                                        onClick={() => toggle(group.key)}
                                        className="w-full flex items-center gap-3 px-4 py-4 hover:bg-primary/5 active:bg-primary/10 transition-colors text-left"
                                    >
                                        {/* Avatar */}
                                        <div className="w-11 h-11 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold text-lg shrink-0 overflow-hidden">
                                            {group.avatarUrl
                                                ? <img src={group.avatarUrl} alt={group.displayName} className="w-full h-full object-cover" />
                                                : group.displayName.charAt(0).toUpperCase()}
                                        </div>

                                        {/* Name + badges */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <p className="font-bold text-foreground text-base leading-tight truncate">
                                                    {group.displayName}
                                                </p>
                                                {group.isFriend && (
                                                    <span className="flex items-center gap-0.5 text-[10px] font-bold bg-primary/15 text-primary px-2 py-0.5 rounded-full whitespace-nowrap">
                                                        <Users className="w-2.5 h-2.5" /> Friend
                                                    </span>
                                                )}
                                                {group.isContact && (
                                                    <span className="flex items-center gap-0.5 text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full whitespace-nowrap">
                                                        <User className="w-2.5 h-2.5" /> Contact
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {txns.length > 0
                                                    ? `${txns.length} loan transaction${txns.length !== 1 ? 's' : ''}`
                                                    : 'No loan transactions yet'}
                                                {' · '}{isExpanded ? 'tap to collapse' : 'tap to expand'}
                                            </p>
                                        </div>

                                        {/* Net balance chip + chevron */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            {txns.length > 0 && (
                                                <div className={cn(
                                                    "px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1",
                                                    net > 0 ? "bg-emerald-500/10 text-emerald-600" :
                                                        net < 0 ? "bg-red-500/10 text-red-500" :
                                                            "bg-muted text-muted-foreground"
                                                )}>
                                                    <Scale className="w-3 h-3" />
                                                    {net > 0 ? '+' : ''}{formatAmount(Math.abs(net))}
                                                </div>
                                            )}
                                            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                                <ChevronDown className="w-5 h-5 text-muted-foreground" />
                                            </motion.div>
                                        </div>
                                    </button>

                                    {/* Sent / Received chips (collapsed only) */}
                                    {!isExpanded && txns.length > 0 && (
                                        <div className="flex gap-2 px-4 pb-4">
                                            {totalGiven > 0 && (
                                                <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 px-2.5 py-1.5 rounded-xl text-xs font-bold">
                                                    <TrendingUp className="w-3 h-3" /> {formatAmount(totalGiven)}
                                                </div>
                                            )}
                                            {totalTaken > 0 && (
                                                <div className="flex items-center gap-1 bg-red-500/10 text-red-500 px-2.5 py-1.5 rounded-xl text-xs font-bold">
                                                    <TrendingDown className="w-3 h-3" /> {formatAmount(totalTaken)}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ── Expandable timeline ── */}
                                    <AnimatePresence initial={false}>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25, ease: 'easeInOut' }}
                                                className="overflow-hidden border-t border-border/40"
                                            >
                                                <PersonTimeline personName={group.displayName} transactions={transactions} />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
