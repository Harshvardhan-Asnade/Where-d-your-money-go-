/**
 * Network types: connections, invites, and chat.
 */

export interface PersonConnection {
    id: string;
    userId: string;
    connectedUserId: string;
    createdAt: string;
    /** Populated from a join */
    connectedProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
}

export interface ConnectionInvite {
    id: string;
    senderId: string;
    receiverId: string;
    status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
    createdAt: string;
    updatedAt: string;
    /** Populated from a join */
    senderProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
    receiverProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
}

export interface ChatThread {
    id: string;
    userA: string;
    userB: string;
    lastMessageAt: string | null;
    createdAt: string;
    /** Populated from a join — the other user in the thread */
    peerProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
    /** Last message preview */
    lastMessage?: string;
    /** Unread count for current user */
    unreadCount?: number;
}

export interface ChatMessage {
    id: string;
    threadId: string;
    senderId: string;
    body: string;
    createdAt: string;
}

export interface ChatThreadRead {
    threadId: string;
    userId: string;
    lastReadAt: string;
}

export interface AppNotification {
    id: string;
    userId: string;
    type: string;
    title: string;
    body: string | null;
    data: Record<string, unknown> | null;
    isRead: boolean;
    createdAt: string;
    metadata?: Record<string, unknown> | null;
    actions?: { label: string; url: string; method: string }[] | null;
}
