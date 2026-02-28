import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ArrowLeft, Loader2, DollarSign, X, Send as SendIcon, CreditCard, CalendarIcon, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageComposer } from './MessageComposer';
import { ChatMessage } from '@/types/network';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useCurrency } from '@/context/CurrencyContext';

interface ChatThreadProps {
    friendId: string;
    friendName: string;
    onBack: () => void;
}

const formatMessageTime = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday ' + format(date, 'h:mm a');
    return format(date, 'MMM d, h:mm a');
};

// ─── Inline Quick Loan Panel ────────────────────────────────────────────────────────
const QuickLoanPanel = ({ isOpen, friendId, friendName, initialDirection = 'gave', onClose }: {
    isOpen: boolean; friendId: string; friendName: string; initialDirection?: 'gave' | 'took'; onClose: () => void;
}) => {
    const [amount, setAmount] = useState('');
    const [direction, setDirection] = useState<'gave' | 'took'>(initialDirection);

    useEffect(() => {
        if (isOpen) setDirection(initialDirection);
    }, [isOpen, initialDirection]);
    const [note, setNote] = useState('');
    const [dueDate, setDueDate] = useState('');
    const { currency } = useCurrency();

    const createLoan = useMutation({
        mutationFn: api.createLoanRequest,
        onSuccess: () => {
            toast.success('Loan request sent!');
            setAmount(''); setNote(''); setDueDate('');
            onClose();
        },
        onError: (error: any) => toast.error(error?.message || 'Failed'),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsed = Number(amount);
        if (!parsed || parsed <= 0) { toast.error('Enter a valid amount'); return; }
        createLoan.mutate({
            counterparty_id: friendId,
            amount: parsed,
            direction,
            note: note.trim() || undefined,
            due_date: dueDate || undefined,
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/30 z-20 backdrop-blur-[2px]"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ y: 20, opacity: 0, scale: 0.95 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 20, opacity: 0, scale: 0.95 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="absolute bottom-[84px] left-4 right-4 z-30 bg-white dark:bg-card rounded-[24px] shadow-2xl p-5 border border-border"
                    >
                        <div className="mb-5">
                            <h3 className="font-bold text-xl text-[#0c3b2e] dark:text-primary">
                                Quick Loan — {friendName}
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Direction Toggle */}
                            <div className="flex p-1 bg-[#e9ede9] dark:bg-muted rounded-full relative">
                                <div className="absolute inset-y-1 left-1 bg-white dark:bg-background rounded-full shadow-sm transition-all duration-300 ease-spring w-[calc(50%-4px)]"
                                    style={{ transform: direction === 'gave' ? 'translateX(0)' : 'translateX(100%)' }} />
                                <button type="button" onClick={() => setDirection('gave')}
                                    className={cn('flex-1 py-3 font-medium text-[15px] transition-colors relative z-10',
                                        direction === 'gave' ? 'text-[#0c3b2e] dark:text-primary' : 'text-gray-500')}>
                                    I Gave
                                </button>
                                <button type="button" onClick={() => setDirection('took')}
                                    className={cn('flex-1 py-3 font-medium text-[15px] transition-colors relative z-10',
                                        direction === 'took' ? 'text-[#0c3b2e] dark:text-primary' : 'text-gray-500')}>
                                    I Took
                                </button>
                            </div>

                            {/* Amount Input */}
                            <div className="relative">
                                <div className="absolute inset-y-0 left-4 flex items-center pt-0.5 pointer-events-none">
                                    <span className="text-[#0c3b2e] dark:text-primary font-medium text-lg">{currency.symbol}</span>
                                </div>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full py-4 pl-9 pr-4 bg-transparent border-[1.5px] border-[#0c3b2e] dark:border-primary text-[#0c3b2e] dark:text-primary rounded-2xl outline-none font-medium text-lg placeholder:text-gray-400 dark:placeholder:text-muted-foreground transition-all"
                                    autoFocus
                                />
                            </div>

                            {/* Details (Note & Date) */}
                            <div className="space-y-3">
                                <input type="text" value={note} onChange={(e) => setNote(e.target.value)}
                                    placeholder="Note (optional)"
                                    className="w-full p-4 bg-[#f4f6f5] dark:bg-muted/50 rounded-2xl outline-none focus:ring-1 focus:ring-[#0c3b2e] dark:focus:ring-primary text-[15px] placeholder:text-gray-400 dark:placeholder:text-muted-foreground text-[#0c3b2e] dark:text-primary" />

                                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full p-4 bg-[#f4f6f5] dark:bg-muted/50 rounded-2xl outline-none focus:ring-1 focus:ring-[#0c3b2e] dark:focus:ring-primary text-[15px] text-gray-500 dark:text-muted-foreground" />
                            </div>

                            {/* Submit */}
                            <button type="submit" disabled={!amount || createLoan.isPending}
                                className="w-full bg-[#889c94] hover:bg-[#72857d] dark:bg-primary dark:hover:bg-primary/90 text-white dark:text-primary-foreground py-4 rounded-2xl font-bold disabled:opacity-50 flex items-center justify-center gap-2 transition-all mt-1">
                                {createLoan.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendIcon className="w-5 h-5" />}
                                {createLoan.isPending ? 'Sending...' : 'Send Loan'}
                            </button>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export const ChatThread = ({ friendId, friendName, onBack }: ChatThreadProps) => {
    const queryClient = useQueryClient();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const initials = friendName.slice(0, 2).toUpperCase();
    const [showLoanPanel, setShowLoanPanel] = useState(false);
    const [loanDirection, setLoanDirection] = useState<'gave' | 'took'>('gave');

    const handleOpenLoan = (dir: 'gave' | 'took') => {
        setLoanDirection(dir);
        setShowLoanPanel(true);
    };

    // Get or create thread
    const { data: threadData, isLoading: loadingThread } = useQuery({
        queryKey: ['chat-thread', friendId],
        queryFn: () => api.getOrCreateChatThread(friendId),
    });

    const threadId = threadData as string | undefined;

    // Fetch messages
    const { data: messages = [], isLoading: loadingMessages } = useQuery({
        queryKey: ['chat-messages', threadId],
        queryFn: () => api.listChatMessages(threadId),
        enabled: !!threadId,
        refetchInterval: 5000, // Poll every 5s
    });

    // Get current user ID
    const { data: userData } = useQuery({
        queryKey: ['current-user'],
        queryFn: async () => {
            const { data } = await supabase.auth.getUser();
            return data.user;
        },
        staleTime: Infinity,
    });

    const currentUserId = userData?.id;

    // Mark thread as read
    useEffect(() => {
        if (threadId) {
            api.markChatThreadRead(threadId).catch(() => { });
        }
    }, [threadId, messages.length]);

    // Scroll to bottom on new messages or panel open
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length, showLoanPanel]);

    const isLoading = loadingThread || loadingMessages;

    return (
        <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex flex-col h-full bg-background relative"
        >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border bg-card/50 backdrop-blur-sm z-10 sticky top-0">
                <button
                    onClick={onBack}
                    className="flex items-center gap-1 p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                    aria-label="Back to messages"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="text-sm font-medium sr-only md:not-sr-only">Back</span>
                </button>
                <div className="w-10 h-10 rounded-full bg-purple-500/15 text-purple-600 flex items-center justify-center font-bold text-sm shrink-0">
                    {initials}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate leading-tight">{friendName}</p>
                    <p className="text-xs text-emerald-500 font-medium leading-tight">Connected</p>
                </div>

                {/* Top Bar Actions */}
                <div className="flex items-center gap-1">
                    {/* Hiding the old Pay/Request button to favor the plus menu */}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center h-full space-y-3 opacity-50">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <p className="text-sm">Loading chat...</p>
                    </div>
                )}

                {!isLoading && messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center px-4">
                        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-4">
                            <SendIcon className="w-10 h-10 text-primary/40 -ml-1 mt-1" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">No messages yet</h3>
                        <p className="text-sm text-muted-foreground max-w-[250px]">
                            Say hello to start the conversation, or request a loan directly.
                        </p>
                    </div>
                )}

                {messages.map((msg: ChatMessage, index: number) => {
                    const isMine = msg.senderId === currentUserId;
                    // Check if previous message was from same sender to group bubbles
                    const prevMsg = messages[index - 1];
                    const isGrouped = prevMsg && prevMsg.senderId === msg.senderId;

                    return (
                        <div
                            key={msg.id}
                            className={cn(
                                'flex',
                                isMine ? 'justify-end' : 'justify-start',
                                isGrouped ? 'mt-1' : 'mt-4' // Tighter spacing for grouped messages
                            )}
                        >
                            <div
                                className={cn(
                                    'max-w-[80%] sm:max-w-[70%] px-4 py-2.5 text-sm relative shadow-sm break-words whitespace-pre-wrap leading-relaxed',
                                    isMine
                                        ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm'
                                        : 'bg-muted text-foreground rounded-2xl rounded-tl-sm'
                                )}
                            >
                                {msg.body}
                                <div className={cn(
                                    'text-[10px] mt-1.5 flex justify-end',
                                    isMine ? 'text-primary-foreground/70' : 'text-muted-foreground/80'
                                )}>
                                    {formatMessageTime(msg.createdAt)}
                                </div>
                            </div>
                        </div>
                    );
                })}

                <div ref={messagesEndRef} />
            </div>

            {/* Quick Loan Inline Panel */}
            <QuickLoanPanel
                isOpen={showLoanPanel}
                friendId={friendId}
                friendName={friendName}
                initialDirection={loanDirection}
                onClose={() => setShowLoanPanel(false)}
            />

            {/* Composer and Floating Toggle Action Bar */}
            {threadId ? (
                <div className="relative">
                    {/* Floating Toggle Bar Above Composer */}
                    {!showLoanPanel && (
                        <div className="absolute -top-[52px] left-4 right-4 z-10">
                            <div className="flex p-1 bg-[#e9ede9] dark:bg-muted/80 backdrop-blur-md rounded-full border border-border/20 shadow-md transition-all mx-auto max-w-[340px]">
                                <button type="button" onClick={() => handleOpenLoan('gave')}
                                    className="flex-1 py-2.5 font-bold text-[15px] transition-colors rounded-full text-center text-[#062c22] dark:text-emerald-500 hover:bg-white/60 dark:hover:bg-background/80 hover:shadow-sm">
                                    I Gave
                                </button>
                                <button type="button" onClick={() => handleOpenLoan('took')}
                                    className="flex-1 py-2.5 font-bold text-[15px] transition-colors rounded-full text-center text-[#556961] dark:text-rose-500 hover:bg-white/60 dark:hover:bg-background/80 hover:shadow-sm">
                                    I Took
                                </button>
                            </div>
                        </div>
                    )}
                    <MessageComposer threadId={threadId} />
                </div>
            ) : !isLoading && (
                <div className="p-4 border-t border-border bg-muted/30 text-center">
                    <p className="text-sm text-muted-foreground">Connecting to chat...</p>
                </div>
            )}
        </motion.div>
    );
};
