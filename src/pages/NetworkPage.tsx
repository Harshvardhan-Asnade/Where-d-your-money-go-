import { useState, memo, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
    Users, UserPlus, Mail, MailOpen, Check, X,
    Loader2, Send, ChevronDown, ChevronUp,
    MessageSquare, DollarSign, AlignJustify, Grip,
    User, Plus, ChevronRight, Trash2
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
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to send invite');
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
                        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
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
                    onClick={() => toast.info('Direct loan requests coming soon!')}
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
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to respond');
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
export const NetworkPage = () => {
    const { username, profilePhoto } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showInvites, setShowInvites] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState<'friends' | 'chat' | 'people'>('friends');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [activeChatFriend, setActiveChatFriend] = useState<{ id: string; name: string } | null>(null);
    const [isAddPersonModalOpen, setIsAddPersonModalOpen] = useState(false);
    const [confirmingDeletePersonId, setConfirmingDeletePersonId] = useState<string | null>(null);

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

    const createPersonMutation = useMutation({
        mutationFn: api.createPerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person added!');
            setIsAddPersonModalOpen(false);
        },
        onError: (error: any) => toast.error(error.message || 'Failed to add person'),
    });

    const deletePersonMutation = useMutation({
        mutationFn: api.deletePerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person removed');
        },
        onError: (error: any) => toast.error(error.message || 'Failed to delete person'),
    });

    const handleDeletePerson = (id: string) => {
        if (confirmingDeletePersonId === id) {
            deletePersonMutation.mutate(id);
            setConfirmingDeletePersonId(null);
        } else {
            setConfirmingDeletePersonId(id);
            setTimeout(() => setConfirmingDeletePersonId(prev => prev === id ? null : prev), 3000);
        }
    };

    const handleAddPerson = (name: string) => {
        const exists = (personsQuery.data || []).some(
            p => p.name.trim().toLowerCase() === name.trim().toLowerCase()
        );
        if (exists) {
            toast.info('Person already exists');
            setIsAddPersonModalOpen(false);
            return;
        }
        createPersonMutation.mutate(name.trim());
    };

    const friendsList = friends.data || [];
    const invitesList = invites.data || [];
    const isLoading = friends.isLoading || invites.isLoading;

    const renderHeroBubbles = () => {
        if (friendsList.length === 0) return null;

        // Take up to 7 friends for the hero cluster
        const displayFriends = friendsList.slice(0, 7);

        return (
            <div className="relative py-8 flex justify-center items-center min-h-[200px] mb-6">
                {/* Background Gradient Effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-primary/5 to-transparent rounded-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,theme(colors.primary.DEFAULT/0.1)_0,transparent_70%)]" />

                <div className="relative w-full max-w-[280px] h-[160px]">
                    {displayFriends.map((friend, index) => {
                        const profile = friend.connectedProfile;
                        const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
                        const initials = name.slice(0, 2).toUpperCase();

                        // Pre-computed positions for up to 7 bubbles
                        const positions = [
                            { left: '50%', top: '50%', zIndex: 10, scale: 1.2 }, // Center
                            { left: '20%', top: '30%', zIndex: 8, scale: 0.9 },
                            { left: '80%', top: '40%', zIndex: 7, scale: 0.85 },
                            { left: '35%', top: '80%', zIndex: 9, scale: 1 },
                            { left: '65%', top: '75%', zIndex: 6, scale: 0.8 },
                            { left: '15%', top: '65%', zIndex: 5, scale: 0.7 },
                            { left: '85%', top: '15%', zIndex: 4, scale: 0.75 },
                        ];

                        const pos = positions[index] || positions[0];

                        return (
                            <motion.button
                                key={friend.id}
                                onClick={() => setActiveChatFriend({ id: friend.connectedUserId, name })}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: pos.scale }}
                                transition={{ delay: index * 0.1, type: "spring", stiffness: 200, damping: 20 }}
                                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-background shadow-lg hover:z-20 transition-all hover:scale-[1.3] group"
                                style={{ left: pos.left, top: pos.top, zIndex: pos.zIndex }}
                                aria-label={`Open chat with ${name}`}
                            >
                                <div className="w-14 h-14 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-lg overflow-hidden relative">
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
            </div>
        );
    };

    return (
        <div className="pb-24">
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

            {/* Header */}
            <div className="bg-card elevation-1 border-b border-border/50 sticky top-0 z-30 pb-2">
                <div className="px-6 py-4 flex items-center justify-between lg:max-w-4xl lg:mx-auto">
                    <div>
                        <div className="flex items-center gap-3">
                            <Users className="w-6 h-6 text-primary" />
                            <h1 className="text-xl font-bold">Network</h1>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            {friendsList.length} connection{friendsList.length !== 1 ? 's' : ''}
                        </p>
                        {username && (
                            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
                                <span className="text-xs font-medium">Your username:</span>
                                <span className="text-sm font-bold tracking-tight">@{username}</span>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => setShowInviteModal(true)}
                        className="w-12 h-12 flex items-center justify-center bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity elevation-1"
                        aria-label="Send invite"
                    >
                        <UserPlus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-4 pb-2 z-20 relative bg-background">
                <div className="flex gap-2 p-1.5 bg-muted/60 rounded-[1.25rem] lg:max-w-2xl lg:mx-auto">
                    <button
                        onClick={() => setActiveSubTab('friends')}
                        className={cn(
                            'flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300',
                            activeSubTab === 'friends'
                                ? 'bg-card text-foreground shadow-sm scale-100'
                                : 'text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100'
                        )}
                    >
                        <Users className={cn("transition-transform", activeSubTab === 'friends' ? "w-5 h-5 text-primary" : "w-4 h-4")} />
                        <span className={cn("text-sm transition-all", activeSubTab === 'friends' ? "font-bold" : "")}>Friends</span>
                    </button>
                    <button
                        onClick={() => setActiveSubTab('chat')}
                        className={cn(
                            'flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300',
                            activeSubTab === 'chat'
                                ? 'bg-card text-foreground shadow-sm scale-100'
                                : 'text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100'
                        )}
                    >
                        <MessageSquare className={cn("transition-transform", activeSubTab === 'chat' ? "w-5 h-5 text-primary" : "w-4 h-4")} />
                        <span className={cn("text-sm transition-all", activeSubTab === 'chat' ? "font-bold" : "")}>Chat</span>
                    </button>
                    <button
                        onClick={() => setActiveSubTab('people')}
                        className={cn(
                            'flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-[1rem] font-medium transition-all duration-300',
                            activeSubTab === 'people'
                                ? 'bg-card text-foreground shadow-sm scale-100'
                                : 'text-muted-foreground hover:text-foreground/80 scale-95 hover:scale-100'
                        )}
                    >
                        <User className={cn("transition-transform", activeSubTab === 'people' ? "w-5 h-5 text-primary" : "w-4 h-4")} />
                        <span className={cn("text-sm transition-all", activeSubTab === 'people' ? "font-bold" : "")}>Contacts</span>
                    </button>
                </div>
            </div>

            <div className="px-4 pb-4">

                {activeSubTab === 'chat' ? (
                    <div className="lg:max-w-5xl lg:mx-auto">
                        <ChatList
                            onOpenThread={(friendId, friendName) =>
                                setActiveChatFriend({ id: friendId, name: friendName })
                            }
                        />
                    </div>
                ) : activeSubTab === 'people' ? (
                    <div className="lg:max-w-2xl lg:mx-auto space-y-3">
                        {personsQuery.isLoading ? (
                            [...Array(3)].map((_, i) => (
                                <div key={i} className="bg-card p-4 rounded-2xl border border-border/50 flex items-center gap-3 animate-pulse">
                                    <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-muted rounded w-32" />
                                        <div className="h-3 bg-muted rounded w-24" />
                                    </div>
                                </div>
                            ))
                        ) : (personsQuery.data || []).length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                                    <User className="w-8 h-8 text-primary" />
                                </div>
                                <h3 className="font-semibold mb-1">No contacts yet</h3>
                                <p className="text-sm text-muted-foreground mb-1 max-w-[240px] mx-auto">Contacts are local people you track loans &amp; splits with — they don't need to be app users.</p>
                                <p className="text-xs text-muted-foreground mb-4">To invite app users, use the <strong>Friends</strong> tab.</p>
                                <button
                                    onClick={() => setIsAddPersonModalOpen(true)}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-2xl text-sm font-medium"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add your first contact
                                </button>
                            </div>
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
                                            onClick={(e) => { e.stopPropagation(); handleDeletePerson(person.id); }}
                                            className={cn(
                                                'p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs font-semibold flex items-center gap-1',
                                                confirmingDeletePersonId === person.id
                                                    ? 'bg-destructive text-destructive-foreground opacity-100 px-3'
                                                    : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                                            )}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            {confirmingDeletePersonId === person.id && <span>Confirm?</span>}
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
                                className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg flex items-center justify-center active:scale-95 transition-transform z-20"
                                aria-label="Add new person"
                            >
                                <Plus className="w-6 h-6" strokeWidth={2.5} />
                            </button>
                        )}
                    </div>
                ) : isLoading ? (
                    <div className="flex items-center gap-4 overflow-x-auto pb-4 px-1 no-scrollbar lg:max-w-4xl lg:mx-auto">
                        <div className="flex flex-col items-center gap-1.5 shrink-0">
                            <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-primary to-secondary/40 shadow-sm">
                                <div className="w-full h-full rounded-full border-2 border-background overflow-hidden animate-pulse bg-muted" />
                            </div>
                            <span className="text-[10px] font-bold text-primary tracking-wide">YOU</span>
                        </div>
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
                                <div className="w-16 h-16 rounded-[1.5rem] p-0.5 bg-muted border border-border/50 animate-pulse" />
                                <div className="h-2 w-10 bg-muted rounded mt-1 animate-pulse" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-6 lg:max-w-6xl lg:mx-auto">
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
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Users className="w-8 h-8 text-primary" />
                                    </div>
                                    <h3 className="font-semibold mb-1">No connections yet</h3>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        Send an invite to start connecting
                                    </p>
                                    <button
                                        onClick={() => setShowInviteModal(true)}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-2xl text-sm font-medium"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        Send your first invite
                                    </button>
                                </div>
                            ) : viewMode === 'grid' ? (
                                <>
                                    {renderHeroBubbles()}
                                    <div className="text-center mt-4">
                                        <p className="text-sm text-muted-foreground">Tap a friend to start chatting</p>
                                    </div>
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
        </div>
    );
};
