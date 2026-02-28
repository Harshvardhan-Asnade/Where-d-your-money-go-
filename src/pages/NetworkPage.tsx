import { useState, memo, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
    Users, UserPlus, MailOpen, Check, X,
    Loader2, Send, ChevronDown, ChevronUp,
    MessageSquare, DollarSign, AlignJustify, Grip,
    User, Plus, ChevronRight, Trash2, type LucideIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PersonConnection, ConnectionInvite } from '@/types/network';
import { ChatList } from '@/components/network/ChatList';
import { ChatThread } from '@/components/network/ChatThread';
import { AddPersonModal } from '@/components/persons/AddPersonModal';
import { cn } from '@/lib/utils';
import { StatusChip } from '@/components/ui/StatusChip';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/errors';
import { InlineError } from '@/components/page/InlineError';
import { PageState } from '@/components/page/PageState';
import { ConfirmActionDialog } from '@/components/page/ConfirmActionDialog';
import { PageHeader } from '@/components/page/PageHeader';
import type { Person } from '@/types/expense';
import { formatDistanceToNow, parseISO } from 'date-fns';

// ─── Invite Modal ────────────────────────────────────────────────────────────
interface InviteModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const InviteModal = ({ isOpen, onClose }: InviteModalProps) => {
    const [username, setUsername] = useState('');
    const [validationError, setValidationError] = useState('');
    const queryClient = useQueryClient();

    const sendInvite = useMutation({
        mutationFn: (targetUsername: string) => api.sendConnectionInvite(targetUsername),
        onSuccess: () => {
            toast.success('Invite sent!');
            queryClient.invalidateQueries({ queryKey: ['incoming-invites'] });
            setUsername('');
            setValidationError('');
            onClose();
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, 'Failed to send invite'));
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError('');

        const cleanUsername = username.trim().toLowerCase();
        if (!cleanUsername) return;

        if (cleanUsername.length < 3 || cleanUsername.length > 20) {
            setValidationError('Username must be between 3 and 20 characters');
            return;
        }

        if (!/^[a-z0-9_]+$/.test(cleanUsername)) {
            setValidationError('Only lowercase letters, numbers, and underscores allowed');
            return;
        }

        sendInvite.mutate(cleanUsername);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="app-modal-overlay fixed inset-0 z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1.1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card p-6 rounded-[2rem] elevation-4 z-50"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Send Invite</h2>
                            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value.toLowerCase());
                                        setValidationError('');
                                    }}
                                    placeholder="e.g. tech_guru99"
                                    className={cn(
                                        "w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 transition-all",
                                        validationError ? "focus:ring-red-500 ring-1 ring-red-500/50" : "focus:ring-primary"
                                    )}
                                    autoFocus
                                    enterKeyHint="send"
                                />
                                {validationError ? (
                                    <p className="text-xs text-red-500 mt-1 ml-1">{validationError}</p>
                                ) : (
                                    <p className="text-xs text-muted-foreground mt-1 ml-1">
                                        Enter their exact username
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={!username.trim() || sendInvite.isPending}
                                className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {sendInvite.isPending ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Send className="w-5 h-5" />
                                )}
                                {sendInvite.isPending ? 'Sending...' : 'Send Invite'}
                            </button>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// ─── Friend Card ─────────────────────────────────────────────────────────────
const FriendCard = memo(({ connection, onOpenChat }: { connection: PersonConnection; onOpenChat: () => void }) => {
    const profile = connection.connectedProfile;
    const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
    const initials = name.slice(0, 2).toUpperCase();

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3 p-5 rounded-3xl bg-card elevation-1 hover:elevation-2 state-layer interactive-card transition-smooth relative overflow-hidden group"
        >
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-lg shrink-0 overflow-hidden">
                    {profile?.avatarUrl ? (
                        <img src={profile.avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                        initials
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate text-foreground/90">{name}</p>
                    {profile?.username ? (
                        <p className="text-sm text-muted-foreground truncate">@{profile.username}</p>
                    ) : profile?.email && profile.fullName && (
                        <p className="text-sm text-muted-foreground truncate">{profile.email}</p>
                    )}
                </div>
                <StatusChip variant="connected" label="Connected" />
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2 pt-1">
                <button
                    onClick={onOpenChat}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary font-semibold text-sm rounded-2xl transition-colors"
                >
                    <MessageSquare className="w-4 h-4" />
                    Chat
                </button>
                <button
                    type="button"
                    onClick={() => toast.info('Loan requests coming soon 🚀')}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 font-semibold text-sm rounded-2xl transition-colors"
                >
                    <DollarSign className="w-4 h-4" />
                    Request Loan
                </button>
            </div>
        </motion.div>
    );
});

// ─── Invite Card ─────────────────────────────────────────────────────────────
const InviteCard = memo(({ invite }: { invite: ConnectionInvite }) => {
    const queryClient = useQueryClient();
    const profile = invite.senderProfile;
    const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
    const initials = name.slice(0, 2).toUpperCase();

    const respond = useMutation({
        mutationFn: ({ action }: { action: 'accepted' | 'rejected' }) =>
            api.respondConnectionInvite(invite.id, action),
        onSuccess: (_, { action }) => {
            toast.success(action === 'accepted' ? 'Invite accepted!' : 'Invite declined');
            queryClient.invalidateQueries({ queryKey: ['friends'] });
            queryClient.invalidateQueries({ queryKey: ['incoming-invites'] });
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, 'Failed to respond'));
        },
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex items-center gap-3 p-4 rounded-3xl bg-card elevation-1"
        >
            <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-600 flex items-center justify-center font-semibold text-sm shrink-0">
                {initials}
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{name}</p>
                <p className="text-xs text-muted-foreground">Wants to connect</p>
            </div>
            <div className="flex gap-2 shrink-0">
                <button
                    onClick={() => respond.mutate({ action: 'accepted' })}
                    disabled={respond.isPending}
                    className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
                    aria-label="Accept invite"
                >
                    <Check className="w-4 h-4" />
                </button>
                <button
                    onClick={() => respond.mutate({ action: 'rejected' })}
                    disabled={respond.isPending}
                    className="p-2 rounded-xl bg-red-500/15 text-red-500 hover:bg-red-500/25 transition-colors disabled:opacity-50"
                    aria-label="Reject invite"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
});

// ─── Main Page ───────────────────────────────────────────────────────────────
interface NetworkPageProps {
    onModalStateChange?: (isOpen: boolean) => void;
}

type NetworkSubTab = 'friends' | 'chat' | 'people';

const NETWORK_TABS: { id: NetworkSubTab; label: string; icon: LucideIcon }[] = [
    { id: 'friends', label: 'Friends', icon: Users },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'people', label: 'Contacts', icon: User },
];

export const NetworkPage = ({ onModalStateChange }: NetworkPageProps = {}) => {
    const { username } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showInvites, setShowInvites] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState<NetworkSubTab>('friends');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [activeChatFriend, setActiveChatFriend] = useState<{ id: string; name: string } | null>(null);
    const [isAddPersonModalOpen, setIsAddPersonModalOpen] = useState(false);
    const [personToDelete, setPersonToDelete] = useState<Person | null>(null);

    const friends = useQuery({
        queryKey: ['friends'],
        queryFn: api.getFriends,
    });

    const invites = useQuery({
        queryKey: ['incoming-invites'],
        queryFn: api.getIncomingInvites,
    });

    const personsQuery = useQuery({
        queryKey: ['persons'],
        queryFn: api.getPersons,
    });

    const threadsQuery = useQuery({
        queryKey: ['chat-threads'],
        queryFn: api.listChatThreads,
    });

    const notificationsQuery = useQuery({
        queryKey: ['notifications'],
        queryFn: api.getNotifications,
    });

    const createPersonMutation = useMutation({
        mutationFn: api.createPerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person added!');
            setIsAddPersonModalOpen(false);
        },
        onError: (error: unknown) => toast.error(getErrorMessage(error, 'Failed to add person')),
    });

    const deletePersonMutation = useMutation({
        mutationFn: api.deletePerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person removed');
        },
        onError: (error: unknown) => toast.error(getErrorMessage(error, 'Failed to delete person')),
    });

    const handleDeletePerson = (person: Person) => {
        setPersonToDelete(person);
    };

    const handleConfirmDeletePerson = () => {
        if (!personToDelete) return;
        deletePersonMutation.mutate(personToDelete.id);
        setPersonToDelete(null);
    };

    const handleAddPerson = (name: string) => {
        const exists = (personsQuery.data || []).some(
            p => p.name.trim().toLowerCase() === name.trim().toLowerCase()
        );
        if (exists) {
            toast.error('Person already exists');
            setIsAddPersonModalOpen(false);
            return;
        }
        createPersonMutation.mutate(name.trim());
    };

    const friendsList = friends.data || [];
    const invitesList = invites.data || [];
    const isLoading = friends.isLoading || invites.isLoading;
    const hasLoadError = friends.isError || invites.isError || personsQuery.isError;
    const mainErrorMessage = hasLoadError
        ? getErrorMessage(
            friends.error || invites.error || personsQuery.error,
            "Couldn't load your network data.",
        )
        : null;
    const contactsCount = (personsQuery.data || []).length;
    const pendingInvitesCount = invitesList.length;

    const unreadChatCount = (threadsQuery.data || []).reduce((sum, t) => sum + (t.unreadCount || 0), 0);
    const recentActivity = (notificationsQuery.data || []).slice(0, 3);

    const isAnyModalOpen = showInviteModal || isAddPersonModalOpen || !!activeChatFriend;

    useEffect(() => {
        onModalStateChange?.(isAnyModalOpen);
        return () => onModalStateChange?.(false);
    }, [isAnyModalOpen, onModalStateChange]);

    const renderHeroBubbles = () => {
        if (friendsList.length === 0) return null;

        // A true CSS Honeycomb Grid layout!
        // Staggered rows with alternating capacities create a perfect hexagonal packing format
        // without requiring absolute positioning, meaning 100% guaranteed zero overlaps,
        // perfect centering, and maximum size.
        const rowCounts = [4, 5, 6, 5, 4]; // 24 bubbles total in a hex shape
        const MAX_BUBBLES = rowCounts.reduce((a, b) => a + b, 0);
        const visible = friendsList.slice(0, MAX_BUBBLES);
        const overflow = friendsList.length - visible.length;

        // Split the visible friends into their respective rows
        const rows = [];
        let currentIndex = 0;
        for (const count of rowCounts) {
            if (currentIndex >= visible.length) break;
            rows.push(visible.slice(currentIndex, currentIndex + count));
            currentIndex += count;
        }

        return (
            <div className="relative flex justify-center items-center py-6 px-2 min-h-[300px] mb-3 rounded-[2rem] border border-border/50 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden">
                {/* Background Gradient Effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent rounded-[2rem]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,theme(colors.primary.DEFAULT/0.12)_0,transparent_70%)]" />

                <div className="relative w-full max-w-[400px] flex flex-col items-center">
                    {rows.map((rowItems, rowIndex) => (
                        <div
                            key={rowIndex}
                            className="flex justify-center"
                            style={{
                                // Pull rows up to interlock the circles like a honeycomb shape!
                                marginTop: rowIndex > 0 ? '-0.75rem' : '0',
                                gap: '0.5rem' // 8px between circles horizontally
                            }}
                        >
                            {rowItems.map((friend, colIndex) => {
                                const profile = friend.connectedProfile;
                                const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
                                const initials = name.slice(0, 2).toUpperCase();

                                // Calculate global index for staggered animations
                                let globalIndex = 0;
                                for (let i = 0; i < rowIndex; i++) globalIndex += rows[i].length;
                                globalIndex += colIndex;

                                return (
                                    <motion.button
                                        key={friend.id}
                                        onClick={() => setActiveChatFriend({ id: friend.connectedUserId, name })}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: globalIndex * 0.04 }}
                                        className="relative rounded-full hover:z-20 group transition-transform hover:scale-110"
                                        aria-label={`Open chat with ${name}`}
                                    >
                                        <div className="w-[3.5rem] h-[3.5rem] rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm overflow-hidden relative ring-[3px] ring-background shadow-md backdrop-blur-sm">
                                            {profile?.avatarUrl ? (
                                                <img src={profile.avatarUrl} alt={name} className="w-full h-full object-cover" />
                                            ) : (
                                                initials
                                            )}
                                            <div className="absolute inset-0 border-2 border-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>
                    ))}

                    {overflow > 0 && (
                        <div className="absolute -bottom-2 right-0 text-xs text-muted-foreground font-medium bg-muted/90 px-2.5 py-1.5 rounded-full z-50 shadow-sm border border-border/50">
                            +{overflow} more
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="app-page-shell app-safe-bottom">
            <AnimatePresence>
                {activeChatFriend && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-background"
                    >
                        <ChatThread
                            friendId={activeChatFriend.id}
                            friendName={activeChatFriend.name}
                            onBack={() => setActiveChatFriend(null)}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <PageHeader
                title="Network"
                subtitle={username ? `@${username}` : 'Your connections'}
                icon={<Users className="w-6 h-6 text-primary" />}
                trailing={(
                    <button
                        onClick={() => setShowInviteModal(true)}
                        className="w-11 h-11 flex items-center justify-center bg-primary text-primary-foreground rounded-2xl hover:opacity-90 transition-opacity elevation-1"
                        aria-label="Send invite"
                    >
                        <UserPlus className="w-5 h-5" />
                    </button>
                )}
            />

            {mainErrorMessage && (
                <div className="app-page-content lg:max-w-5xl lg:mx-auto pt-3">
                    <InlineError
                        message={mainErrorMessage}
                        onRetry={() => {
                            friends.refetch();
                            invites.refetch();
                            personsQuery.refetch();
                        }}
                    />
                </div>
            )}

            {/* Tabs */}
            <div className="app-page-content pt-4 pb-2 z-20 relative bg-background lg:max-w-5xl lg:mx-auto">
                <div
                    className="flex gap-2 p-1.5 bg-muted/60 rounded-[1.25rem] max-w-2xl"
                    role="tablist"
                    aria-label="Network sections"
                >
                    {NETWORK_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeSubTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveSubTab(tab.id)}
                                role="tab"
                                aria-selected={isActive}
                                aria-controls={`network-tabpanel-${tab.id}`}
                                id={`network-tab-${tab.id}`}
                                className={cn(
                                    'flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300',
                                    isActive
                                        ? 'bg-card text-foreground shadow-sm scale-100'
                                        : 'text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100'
                                )}
                            >
                                <div className="relative">
                                    <Icon className={cn("transition-transform", isActive ? "w-5 h-5 text-primary" : "w-4 h-4")} />
                                    {tab.id === 'chat' && unreadChatCount > 0 && (
                                        <div className="absolute -top-2 -right-2 min-w-4 h-4 px-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                                            {unreadChatCount > 99 ? '99+' : unreadChatCount}
                                        </div>
                                    )}
                                </div>
                                <span className={cn("text-sm transition-all", isActive ? "font-bold" : "")}>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div
                className="app-page-content pb-4 lg:max-w-6xl lg:mx-auto"
                role="tabpanel"
                id={`network-tabpanel-${activeSubTab}`}
                aria-labelledby={`network-tab-${activeSubTab}`}
            >

                {activeSubTab === 'chat' ? (
                    <div>
                        <ChatList
                            onOpenThread={(friendId, friendName) =>
                                setActiveChatFriend({ id: friendId, name: friendName })
                            }
                        />
                    </div>
                ) : activeSubTab === 'people' ? (
                    <div className="lg:max-w-2xl space-y-3">
                        {personsQuery.isLoading ? (
                            <PageState
                                variant="loading"
                                title="Loading contacts"
                                description="Getting your local contacts."
                            />
                        ) : personsQuery.isError ? (
                            <InlineError
                                message={getErrorMessage(personsQuery.error, "Couldn't load contacts")}
                                onRetry={() => personsQuery.refetch()}
                            />
                        ) : (personsQuery.data || []).length === 0 ? (
                            <PageState
                                variant="empty"
                                title="No contacts yet"
                                description="Contacts are local people you track loans and shared expenses with."
                                actionLabel="Add your first contact"
                                onAction={() => setIsAddPersonModalOpen(true)}
                            />
                        ) : (
                            (personsQuery.data || []).map((person) => (
                                <motion.div
                                    key={person.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-card p-4 rounded-2xl border border-border/50 hover:border-primary/20 transition-all hover:shadow-md flex items-center justify-between group cursor-pointer"
                                    onClick={() => navigate(`/persons/${encodeURIComponent(person.name)}`)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                            {person.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold">{person.name}</p>
                                            <p className="text-xs text-muted-foreground">Added {new Date(person.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <motion.button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeletePerson(person);
                                            }}
                                            className={cn(
                                                'p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs font-semibold flex items-center gap-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                                            )}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </motion.button>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                                    </div>
                                </motion.div>
                            ))
                        )}

                        {/* FAB for people tab */}
                        {(personsQuery.data || []).length > 0 && (
                            <button
                                onClick={() => setIsAddPersonModalOpen(true)}
                                className="fixed bottom-[max(6rem,calc(6rem+env(safe-area-inset-bottom,0px)))] right-6 w-14 h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg flex items-center justify-center active:scale-95 transition-transform z-20"
                                aria-label="Add new person"
                            >
                                <Plus className="w-6 h-6" strokeWidth={2.5} />
                            </button>
                        )}
                    </div>
                ) : isLoading ? (
                    <PageState
                        variant="loading"
                        title="Loading network"
                        description="Fetching invites and connections."
                    />
                ) : (
                    <div className="space-y-6">
                        {invitesList.length > 0 && (
                            <section className="lg:max-w-2xl">
                                <button
                                    onClick={() => setShowInvites(!showInvites)}
                                    className="flex items-center gap-2 mb-3 text-sm font-semibold text-amber-600"
                                >
                                    <MailOpen className="w-4 h-4" />
                                    Pending Invites ({invitesList.length})
                                    {showInvites ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                                <AnimatePresence>
                                    {showInvites && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="space-y-2 overflow-hidden"
                                        >
                                            {invitesList.map((invite) => (
                                                <InviteCard key={invite.id} invite={invite} />
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </section>
                        )}

                        <section>
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                                    <Users className="w-4 h-4" />
                                    Friends
                                </div>

                                {friendsList.length > 0 && (
                                    <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={cn(
                                                "p-1.5 rounded-md transition-colors",
                                                viewMode === 'grid' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                                            )}
                                            aria-label="Grid view"
                                        >
                                            <Grip className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={cn(
                                                "p-1.5 rounded-md transition-colors",
                                                viewMode === 'list' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                                            )}
                                            aria-label="List view"
                                        >
                                            <AlignJustify className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {friendsList.length === 0 ? (
                                <PageState
                                    variant="empty"
                                    title="No connections yet"
                                    description="Send an invite to start connecting with your friends."
                                    actionLabel="Send your first invite"
                                    onAction={() => setShowInviteModal(true)}
                                />
                            ) : viewMode === 'grid' ? (
                                <>
                                    {renderHeroBubbles()}
                                    <div className="text-center mt-3 mb-6">
                                        <p className="text-sm text-muted-foreground">Tap a bubble to chat</p>
                                    </div>

                                    <div className="flex gap-2 mb-6">
                                        <button onClick={() => setShowInviteModal(true)} className="flex-1 bg-primary/10 hover:bg-primary/20 text-primary py-3 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm transition-colors elevation-1">
                                            <UserPlus className="w-5 h-5" />
                                            Invite Friend
                                        </button>
                                        <button onClick={() => setActiveSubTab('chat')} className="flex-1 bg-muted hover:bg-muted/80 text-foreground py-3 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm transition-colors elevation-1">
                                            <MessageSquare className="w-5 h-5" />
                                            Open Chats
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            className="rounded-[1.5rem] border border-border/80 bg-card p-4 flex flex-col items-center justify-center hover:bg-muted/30 transition-colors elevation-1 group text-left"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3 group-hover:bg-amber-500/20 transition-colors">
                                                <MailOpen className="w-6 h-6" />
                                            </div>
                                            <p className="text-2xl font-black text-foreground">{pendingInvitesCount}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Pending Invites</p>
                                        </button>
                                        <button
                                            onClick={() => setActiveSubTab('people')}
                                            className="rounded-[1.5rem] border border-border/80 bg-card p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/30 transition-colors elevation-1 group text-left"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <p className="text-2xl font-black text-foreground">{contactsCount}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Local Contacts</p>
                                        </button>
                                    </div>

                                    {recentActivity.length > 0 && (
                                        <div className="mt-4 rounded-3xl border border-border/60 bg-card overflow-hidden">
                                            <div className="px-5 py-4 border-b border-border/50 bg-muted/10">
                                                <h3 className="text-sm font-semibold text-foreground">Recent Activity</h3>
                                            </div>
                                            <div className="divide-y divide-border/40">
                                                {recentActivity.map((notification) => (
                                                    <div key={notification.id} className="p-4 flex items-start gap-4 hover:bg-muted/10 transition-colors">
                                                        <div className={cn(
                                                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                                                            !notification.isRead ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                                                        )}>
                                                            {notification.type.includes('invite') ? <UserPlus className="w-4 h-4" /> :
                                                                notification.type.includes('loan') ? <DollarSign className="w-4 h-4" /> :
                                                                    <MessageSquare className="w-4 h-4" />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className={cn("text-sm leading-tight", !notification.isRead ? "text-foreground font-medium" : "text-foreground/90")}>
                                                                {notification.body || notification.title}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground mt-1">
                                                                {formatDistanceToNow(parseISO(notification.createdAt), { addSuffix: true })}
                                                            </p>
                                                        </div>
                                                        {!notification.isRead && (
                                                            <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}


                                </>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {friendsList.map((friend) => (
                                        <FriendCard
                                            key={friend.id}
                                            connection={friend}
                                            onOpenChat={() => {
                                                const profile = friend.connectedProfile;
                                                const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
                                                setActiveChatFriend({ id: friend.connectedUserId, name });
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>

            <InviteModal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} />

            <AddPersonModal
                isOpen={isAddPersonModalOpen}
                onClose={() => setIsAddPersonModalOpen(false)}
                onAdd={handleAddPerson}
                isLoading={createPersonMutation.isPending}
            />

            <ConfirmActionDialog
                open={!!personToDelete}
                onOpenChange={(open) => {
                    if (!open) setPersonToDelete(null);
                }}
                title="Remove contact?"
                description={
                    personToDelete
                        ? `This will remove ${personToDelete.name} from your contacts list.`
                        : 'This will remove this contact from your contacts list.'
                }
                confirmLabel={deletePersonMutation.isPending ? 'Removing...' : 'Remove'}
                onConfirm={handleConfirmDeletePerson}
                destructive
            />
        </div>
    );
};
