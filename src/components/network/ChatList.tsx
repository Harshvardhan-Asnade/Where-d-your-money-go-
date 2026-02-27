import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { MessageSquare, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { PersonConnection } from '@/types/network';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

interface ChatListProps {
    onOpenThread: (friendId: string, friendName: string) => void;
}

export const ChatList = ({ onOpenThread }: ChatListProps) => {
    const { data: friends = [], isLoading: loadingFriends } = useQuery({
        queryKey: ['friends'],
        queryFn: api.getFriends,
    });

    const { data: threads = [], isLoading: loadingThreads } = useQuery({
        queryKey: ['chat-threads'],
        queryFn: api.listChatThreads,
    });

    const isLoading = loadingFriends || loadingThreads;

    // Map threads by participant for quick lookup
    const threadMap = new Map<string, typeof threads[0]>();
    threads.forEach((t) => {
        // The other participant is whoever is not the current user
        // Note: Currently api.listChatThreads just returns a list where userA or userB is the current user. 
        // We'll need to figure out which is which based on friends list or just map both
        threadMap.set(t.userA, t);
        threadMap.set(t.userB, t);
    });

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50 animate-pulse">
                        <div className="w-12 h-12 rounded-full bg-muted shrink-0" />
                        <div className="flex-1 space-y-2 py-1">
                            <div className="flex justify-between items-center">
                                <div className="h-4 bg-muted rounded w-24" />
                                <div className="h-3 bg-muted rounded w-12" />
                            </div>
                            <div className="h-4 bg-muted rounded w-3/4" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (friends.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">Add friends to start chatting</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {friends.map((friend: PersonConnection) => {
                const profile = friend.connectedProfile;
                const name = profile?.fullName || profile?.username || profile?.email || 'Unknown';
                const initials = name.slice(0, 2).toUpperCase();

                // Find thread for this friend
                const thread = threadMap.get(friend.connectedUserId);

                const lastMessage = thread?.lastMessage;
                const unreadCount = thread?.unreadCount || 0;
                const updatedAt = thread?.lastMessageAt || thread?.createdAt || null;

                return (
                    <motion.button
                        key={friend.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => onOpenThread(friend.connectedUserId, name)}
                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors text-left group"
                    >
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full bg-purple-500/15 text-purple-600 flex items-center justify-center font-bold text-lg shrink-0">
                                {profile?.avatarUrl ? (
                                    <img src={profile.avatarUrl} alt={name} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    initials
                                )}
                            </div>
                            {unreadCount > 0 && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-card">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <div className="flex justify-between items-center mb-0.5">
                                <p className={cn("font-medium truncate", unreadCount > 0 ? "text-foreground font-semibold" : "text-foreground/90")}>
                                    {name}
                                </p>
                                {updatedAt && (
                                    <span className={cn("text-xs shrink-0", unreadCount > 0 ? "text-primary font-medium" : "text-muted-foreground")}>
                                        {formatDistanceToNow(parseISO(updatedAt), { addSuffix: true })}
                                    </span>
                                )}
                            </div>
                            <p className={cn("text-sm truncate", unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground")}>
                                {lastMessage || "Tap to chat"}
                            </p>
                        </div>
                    </motion.button>
                );
            })}
        </div>
    );
};
