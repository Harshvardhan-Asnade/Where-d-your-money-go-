import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ArrowLeft, Loader2, DollarSign, X, Send as SendIcon } from 'lucide-react';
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

// ─── Quick Loan Modal ────────────────────────────────────────────────────────
const QuickLoanModal = ({ isOpen, onClose, friendId, friendName }: {
    isOpen: boolean; onClose: () => void; friendId: string; friendName: string;
}) => {
    const [amount, setAmount] = useState('');
    const [direction, setDirection] = useState<'gave' | 'took'>('gave');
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
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card p-6 rounded-3xl shadow-2xl z-50"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold">Quick Loan — {friendName}</h2>
                            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full" aria-label="Close modal">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div className="flex gap-2 p-1 bg-muted rounded-lg">
                                <button type="button" onClick={() => setDirection('gave')}
                                    className={cn('flex-1 py-2 rounded-md font-medium text-sm transition-colors',
                                        direction === 'gave' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground')}>
                                    I Gave
                                </button>
                                <button type="button" onClick={() => setDirection('took')}
                                    className={cn('flex-1 py-2 rounded-md font-medium text-sm transition-colors',
                                        direction === 'took' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground')}>
                                    I Took
                                </button>
                            </div>
                            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-2xl focus-within:ring-2 focus-within:ring-primary">
                                <span className="text-xl font-medium">{currency.symbol}</span>
                                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00" className="flex-1 bg-transparent outline-none text-xl font-medium" autoFocus />
                            </div>
                            <input type="text" value={note} onChange={(e) => setNote(e.target.value)}
                                placeholder="Note (optional)" className="w-full p-3 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary text-sm" />
                            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full p-3 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary text-sm" />
                            <button type="submit" disabled={!amount || createLoan.isPending}
                                className="w-full bg-primary text-primary-foreground py-3 rounded-2xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                                {createLoan.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendIcon className="w-5 h-5" />}
                                {createLoan.isPending ? 'Sending...' : 'Send Loan Request'}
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
    const [showLoanModal, setShowLoanModal] = useState(false);

    // Get or create thread
    const { data: threadData, isLoading: loadingThread } = useQuery({
        queryKey: ['chat-thread', friendId],
        queryFn: () => api.getOrCreateChatThread(friendId),
    });

    const threadId = (threadData as any)?.id || (threadData as any)?.[0]?.id;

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

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length]);

    const isLoading = loadingThread || loadingMessages;

    return (
        <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex flex-col h-full bg-background"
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
                    <button
                        onClick={() => setShowLoanModal(true)}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-emerald-500/10 text-emerald-600 rounded-xl transition-colors"
                        aria-label="Request Loan"
                    >
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm font-semibold hidden sm:inline">Loan</span>
                    </button>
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

            {/* Composer */}
            {threadId ? (
                <MessageComposer threadId={threadId} />
            ) : !isLoading && (
                <div className="p-4 border-t border-border bg-muted/30 text-center">
                    <p className="text-sm text-muted-foreground">Connecting to chat...</p>
                </div>
            )}

            <QuickLoanModal
                isOpen={showLoanModal}
                onClose={() => setShowLoanModal(false)}
                friendId={friendId}
                friendName={friendName}
            />
        </motion.div>
    );
};
