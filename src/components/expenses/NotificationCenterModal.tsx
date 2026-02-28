import { X, CheckCircle, XCircle, Clock, BellRing, Inbox, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AppNotification } from '@/types/network';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { StatusChip } from '@/components/ui/StatusChip';
import { useAuth } from '@/context/AuthContext';

interface NotificationCenterModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type TabType = 'all' | 'unread' | 'invites' | 'loans';

export const NotificationCenterModal = ({ isOpen, onClose }: NotificationCenterModalProps) => {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('unread');

    const { data: notifications = [] } = useQuery({
        queryKey: ['notifications'],
        queryFn: api.getNotifications,
        enabled: isOpen,
        refetchInterval: isOpen ? 10000 : false,
    });

    const markReadMutation = useMutation({
        mutationFn: (notificationId: string) => api.markNotificationsRead([notificationId]),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const markAllRead = useMutation({
        mutationFn: api.markAllNotificationsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            toast.success('All marked as read');
        },
    });

    const handleAction = async (notification: AppNotification, actionUrl: string, method: string) => {
        try {
            if (actionUrl === '/connections/respond') {
                const { connectionId, status } = notification.metadata || {};
                if (connectionId && status) {
                    await api.respondConnectionInvite(connectionId as string, status as 'accepted' | 'rejected');
                    toast.success(`Invite ${status}`);
                    queryClient.invalidateQueries({ queryKey: ['friends'] });
                    queryClient.invalidateQueries({ queryKey: ['incoming-invites'] });
                }
            } else if (actionUrl === '/loans/respond') {
                const { loanId, status } = notification.metadata || {};
                if (loanId && status) {
                    // ensure the database accepts 'approved' or 'rejected' or adapt if 'accepted'
                    const actionParam = status === 'approved' ? 'accepted' : 'rejected';
                    await api.respondLoanRequest(loanId as string, actionParam);
                    toast.success(`Loan request ${status}`);
                    queryClient.invalidateQueries({ queryKey: ['transactions'] });
                }
            }

            // Mark as read after acting
            if (!notification.isRead) {
                markReadMutation.mutate(notification.id);
            }
        } catch (error: any) {
            toast.error(error.message || 'Action failed');
        }
    };

    const getNotificationIcon = (type: string, isRead: boolean) => {
        const opacity = isRead ? 'opacity-50' : '';
        switch (type) {
            case 'connection_invite':
            case 'connection_accepted':
            case 'invite_received':
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-blue-500/15 text-blue-500", opacity)}><CheckCircle className="w-5 h-5" /></div>;
            case 'loan_request':
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-amber-500/15 text-amber-500", opacity)}><Clock className="w-5 h-5" /></div>;
            case 'loan_repaid':
            case 'repayment_request':
            case 'repayment_reviewed':
            case 'loan_accepted':
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-emerald-500/15 text-emerald-500", opacity)}><CheckCircle className="w-5 h-5" /></div>;
            case 'loan_rejected':
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-red-500/15 text-red-500", opacity)}><XCircle className="w-5 h-5" /></div>;
            case 'chat_message':
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-purple-500/15 text-purple-500", opacity)}><BellRing className="w-5 h-5" /></div>;
            default:
                return <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-muted text-muted-foreground", opacity)}><BellRing className="w-5 h-5" /></div>;
        }
    };

    const tabs: { id: TabType; label: string; count?: number }[] = [
        { id: 'unread', label: 'Unread', count: notifications.filter(n => !n.isRead).length },
        { id: 'all', label: 'All' },
        { id: 'invites', label: 'Invites' },
        { id: 'loans', label: 'Loans' },
    ];

    const filteredNotifications = notifications.filter(n => {
        switch (activeTab) {
            case 'unread': return !n.isRead;
            case 'invites': return n.type.includes('connection') || n.type.includes('invite');
            case 'loans': return n.type.includes('loan') || n.type.includes('repayment');
            case 'all': default: return true;
        }
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-foreground/30 z-50 backdrop-blur-[2px]"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[28px] z-50 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-md md:rounded-[28px] md:bottom-auto md:top-1/2 md:-translate-y-1/2 shadow-xl flex flex-col h-[85vh] md:h-[600px]"
                    >
                        <div className="w-12 h-1.5 bg-muted-foreground/20 rounded-full mx-auto mt-4 shrink-0" />

                        <div className="px-6 py-4 flex items-center justify-between shrink-0 border-b border-border/50">
                            <div className="flex items-center gap-2">
                                <Bell className="w-5 h-5 text-primary" />
                                <h3 className="text-xl font-bold tracking-tight">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="ml-1 px-2 py-0.5 text-xs font-bold leading-none bg-red-500 text-white rounded-full flex items-center justify-center">
                                        {unreadCount}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={() => markAllRead.mutate()}
                                        disabled={markAllRead.isPending}
                                        className="text-xs font-semibold text-primary/80 hover:text-primary transition-colors disabled:opacity-50"
                                    >
                                        Mark all read
                                    </button>
                                )}
                                <button onClick={onClose} className="p-2 -mr-2 bg-muted/50 hover:bg-muted rounded-full transition-colors ml-2" aria-label="Close notifications">
                                    <X className="w-5 h-5 text-foreground" />
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="px-6 py-3 shrink-0 border-b border-border/50 overflow-x-auto no-scrollbar">
                            <div className="flex gap-2">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
                                            activeTab === tab.id
                                                ? "bg-primary text-white shadow-md shadow-primary/20"
                                                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                                        )}
                                    >
                                        {tab.label}
                                        {tab.count !== undefined && tab.count > 0 && (
                                            <span className={cn(
                                                "text-[10px] px-1.5 py-0.5 rounded-full bg-white/20",
                                                activeTab !== tab.id && "bg-primary/10 text-primary"
                                            )}>
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-4">
                            {filteredNotifications.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center">
                                        <Inbox className="w-10 h-10 text-primary/40" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-lg text-foreground">All caught up!</p>
                                        <p className="text-muted-foreground text-sm mt-1 max-w-[200px] mx-auto">
                                            You have no {activeTab !== 'all' ? activeTab : ''} notifications at the moment.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                filteredNotifications.map((notif) => (
                                    <motion.div
                                        key={notif.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => {
                                            if (!notif.isRead) markReadMutation.mutate(notif.id);
                                        }}
                                        className={cn(
                                            "p-4 rounded-2xl flex gap-4 transition-all hover:bg-muted/30 border border-transparent cursor-pointer",
                                            !notif.isRead ? "bg-primary/5 border-primary/10" : "bg-card border-border/50 shadow-sm"
                                        )}
                                    >
                                        {getNotificationIcon(notif.type, notif.isRead)}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start gap-2 mb-1">
                                                <p className={cn("font-medium text-sm leading-tight", !notif.isRead && "font-bold text-primary")}>
                                                    {notif.title}
                                                </p>
                                                {!notif.isRead && (
                                                    <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />
                                                )}
                                            </div>
                                            <p className="text-sm text-foreground/80 mb-2">{notif.body}</p>

                                            {/* Interactive Buttons based on actions array */}
                                            {notif.actions && notif.actions.length > 0 && (
                                                <div className="flex gap-2 mt-3">
                                                    {notif.actions.map((action, i) => (
                                                        <button
                                                            key={i}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleAction(notif, action.url, action.method);
                                                            }}
                                                            className={cn(
                                                                "flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1",
                                                                i === 0 && action.method === 'POST' ? "bg-primary text-white hover:bg-primary/90" :
                                                                    i === 1 && action.method === 'POST' ? "bg-red-500/10 text-red-600 hover:bg-red-500/20" :
                                                                        "bg-muted text-foreground hover:bg-muted/80"
                                                            )}
                                                        >
                                                            {action.label === 'Accept' && <CheckCircle className="w-3.5 h-3.5" />}
                                                            {action.label === 'Reject' && <XCircle className="w-3.5 h-3.5" />}
                                                            {action.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            <p className="text-xs text-muted-foreground font-medium mt-2">
                                                {formatDistanceToNow(parseISO(notif.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
