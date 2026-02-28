
import { supabase } from './supabase';
import { Transaction, Goal, Budget, Category, Person } from '@/types/expense';
import { PersonConnection, ConnectionInvite, ChatThread, ChatMessage, AppNotification } from '@/types/network';
import { SharedLoanRequest, CreateLoanPayload } from '@/types/loan';

type CreateTransactionInput = Omit<Transaction, 'id'> & {
    hint?: string;
    loanVerified?: boolean;
};



const requireUser = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new Error('User not authenticated');
    return user;
};

export const api = {
    // Transactions
    getTransactions: async (): Promise<Transaction[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('user_id', user.id)
            .order('date', { ascending: false });

        if (error) throw error;

        return data.map((t) => ({
            id: t.id,
            title: t.title,
            amount: Number(t.amount),
            date: t.date,
            type: t.type as Transaction['type'],
            category: t.category,
            emoji: t.emoji,
            person: t.person,
        }));
    },

    createTransaction: async (transaction: CreateTransactionInput) => {
        const user = await requireUser();

        const { data, error } = await supabase
            .from('transactions')
            .insert({
                user_id: user.id,
                title: transaction.title,
                amount: transaction.amount,
                date: transaction.date,
                type: transaction.type,
                category: transaction.category,
                emoji: transaction.emoji,
                person: transaction.person,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateTransaction: async (id: string, updates: Partial<Transaction>) => {
        const user = await requireUser();
        const { error } = await supabase
            .from('transactions')
            .update({
                title: updates.title,
                amount: updates.amount,
                date: updates.date,
                type: updates.type,
                category: updates.category,
                emoji: updates.emoji,
                person: updates.person,
            })
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    deleteTransaction: async (id: string) => {
        const user = await requireUser();
        const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', user.id);
        if (error) throw error;
    },

    // Goals
    getGoals: async (): Promise<Goal[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('goals')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true });

        if (error) throw error;

        return data.map((g) => ({
            id: g.id,
            name: g.name,
            targetAmount: Number(g.target_amount),
            currentAmount: Number(g.current_amount),
            emoji: g.emoji,
            color: g.color,
        }));
    },

    createGoal: async (goal: Omit<Goal, 'id' | 'currentAmount'>) => {
        const user = await requireUser();

        const { data, error } = await supabase
            .from('goals')
            .insert({
                user_id: user.id,
                name: goal.name,
                target_amount: goal.targetAmount,
                current_amount: 0,
                emoji: goal.emoji,
                color: goal.color,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateGoalAmount: async (id: string, amount: number) => {
        const user = await requireUser();
        const { error } = await supabase
            .from('goals')
            .update({ current_amount: amount })
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    deleteGoal: async (id: string) => {
        const user = await requireUser();
        const { error } = await supabase.from('goals').delete().eq('id', id).eq('user_id', user.id);
        if (error) throw error;
    },

    // Budgets
    getBudgets: async (): Promise<Budget[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('budgets')
            .select('*')
            .eq('user_id', user.id);

        if (error) throw error;

        type BudgetRow = { id: string; category: string; limit_amount?: number; limit?: number; period?: string };
        return (data as unknown as BudgetRow[]).map((b) => ({
            id: b.id,
            category: b.category,
            limit: Number(b.limit_amount ?? b.limit),
            spent: 0, // Calculated dynamically in frontend or separate query
            month: b.period ?? '', // Mapping period to month for compatibility
            period: b.period ?? '',
        }));
    },

    createBudget: async (budget: Omit<Budget, 'id' | 'spent'>) => {
        const user = await requireUser();

        const insertPayload: Record<string, unknown> = {
            user_id: user.id,
            category: budget.category,
            limit_amount: budget.limit,
            period: budget.month,
        };

        const { data, error } = await supabase
            .from('budgets')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .insert(insertPayload as any)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateBudget: async (id: string, updates: Partial<Budget>) => {
        const user = await requireUser();
        const updatePayload: Record<string, unknown> = {
            category: updates.category,
            limit_amount: updates.limit,
            period: updates.month,
        };

        const { error } = await supabase
            .from('budgets')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .update(updatePayload as any)
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    deleteBudget: async (id: string) => {
        const user = await requireUser();
        const { error } = await supabase.from('budgets').delete().eq('id', id).eq('user_id', user.id);
        if (error) throw error;
    },

    calculateBudgetSpent: async (category: string, month: string): Promise<number> => {
        const user = await requireUser();

        // Parse month format "2026-01" to get start and end dates
        const [year, monthNum] = month.split('-');
        const startDate = `${year}-${monthNum}-01`;
        const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('transactions')
            .select('amount')
            .eq('user_id', user.id)
            .eq('category', category)
            .eq('type', 'expense')
            .gte('date', startDate)
            .lte('date', endDate);

        if (error) throw error;

        return data.reduce((sum, t) => sum + Number(t.amount), 0);
    },

    // Categories
    getCategories: async () => {
        const user = await requireUser();

        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .or(`user_id.eq.${user?.id},is_default.eq.true`)
            .order('name');

        if (error) {
            // If table doesn't exist yet, return empty array
            return [];
        }

        return data.map((c) => ({
            id: c.id,
            name: c.name,
            emoji: c.emoji,
            color: c.color,
            isDefault: c.is_default,
            userId: c.user_id,
        }));
    },

    createCategory: async (category: Omit<Category, 'id'>) => {
        const user = await requireUser();

        const { data, error } = await supabase
            .from('categories')
            .insert({
                user_id: user.id,
                name: category.name,
                emoji: category.emoji,
                color: category.color,
                is_default: false,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateCategory: async (id: string, updates: Partial<Category>) => {
        const user = await requireUser();
        const updatePayload: Record<string, unknown> = {
            name: updates.name,
            emoji: updates.emoji,
            color: updates.color,
        };

        const { error } = await supabase
            .from('categories')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .update(updatePayload as any)
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    deleteCategory: async (id: string) => {
        const user = await requireUser();
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    // Persons (for loan transactions)
    getPersons: async (): Promise<Person[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('persons')
            .select('*')
            .eq('user_id', user.id)
            .order('name');

        if (error) {
            return [];
        }

        return data.map((p) => ({
            id: p.id,
            name: p.name,
            userId: p.user_id,
            createdAt: p.created_at,
        }));
    },

    createPerson: async (name: string) => {
        const user = await requireUser();
        const normalizedName = name.trim();
        if (!normalizedName) throw new Error('Person name is required');

        const { data: existingPerson, error: existingPersonError } = await supabase
            .from('persons')
            .select('*')
            .eq('user_id', user.id)
            .ilike('name', normalizedName)
            .maybeSingle();

        if (existingPersonError) throw existingPersonError;
        if (existingPerson) {
            throw new Error('Person already exists');
        }

        const { data, error } = await supabase
            .from('persons')
            .insert({
                user_id: user.id,
                name: normalizedName,
            })
            .select()
            .single();

        if (error) throw error;
        return {
            id: data.id,
            name: data.name,
            userId: data.user_id,
            createdAt: data.created_at,
        };
    },

    deletePerson: async (id: string) => {
        const user = await requireUser();
        const { error } = await supabase
            .from('persons')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    deleteAllUserData: async () => {
        const user = await requireUser();
        const userId = user.id;

        // Delete all data related to user
        // Note: Due to foreign key constraints with cascade delete, 
        // deleting the profile usually wipes everything if configured.
        // But if not, we do it manually safely.

        const q1 = supabase.from('transactions').delete().eq('user_id', userId);
        const q2 = supabase.from('goals').delete().eq('user_id', userId);
        const q3 = supabase.from('budgets').delete().eq('user_id', userId);
        const q4 = supabase.from('categories').delete().eq('user_id', userId);
        const q5 = supabase.from('persons').delete().eq('user_id', userId);
        // Profile is usually 1:1 with Auth User. We cannot delete Auth User from Client.
        // We can empty the profile.

        const results = await Promise.all([q1, q2, q3, q4, q5]);
        const errors = results.map(r => r.error).filter(Boolean);
        if (errors.length > 0) {
            throw new Error(`Failed to delete user data: ${errors.map(e => e?.message).join(', ')}`);
        }
    },

    // =========================================================================
    // Network: Friends & Connections
    // =========================================================================

    getFriends: async (): Promise<PersonConnection[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('person_connections')
            .select('*, connected_profile:profiles!person_connections_connected_user_id_fkey(id, username, email, full_name, avatar_url)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((c: any) => ({
            id: c.id,
            userId: c.user_id,
            connectedUserId: c.connected_user_id,
            createdAt: c.created_at,
            connectedProfile: c.connected_profile ? {
                id: c.connected_profile.id,
                username: c.connected_profile.username,
                email: c.connected_profile.email,
                fullName: c.connected_profile.full_name,
                avatarUrl: c.connected_profile.avatar_url,
            } : undefined,
        }));
    },

    getIncomingInvites: async (): Promise<ConnectionInvite[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('connection_invites')
            .select('*, sender_profile:profiles!connection_invites_sender_id_fkey(id, username, email, full_name, avatar_url)')
            .eq('receiver_id', user.id)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((inv: any) => ({
            id: inv.id,
            senderId: inv.sender_id,
            receiverId: inv.receiver_id,
            status: inv.status,
            createdAt: inv.created_at,
            updatedAt: inv.updated_at,
            senderProfile: inv.sender_profile ? {
                id: inv.sender_profile.id,
                username: inv.sender_profile.username,
                email: inv.sender_profile.email,
                fullName: inv.sender_profile.full_name,
                avatarUrl: inv.sender_profile.avatar_url,
            } : undefined,
        }));
    },

    sendConnectionInvite: async (targetUsername: string): Promise<string> => {
        await requireUser();
        const { data, error } = await supabase.rpc('send_connection_invite', {
            target_username: targetUsername,
        });
        if (error) throw error;
        return data as string;
    },

    respondConnectionInvite: async (inviteId: string, action: 'accepted' | 'rejected') => {
        await requireUser();
        const { error } = await supabase.rpc('respond_connection_invite', {
            p_invite_id: inviteId,
            p_action: action,
        });
        if (error) throw error;
    },

    // =========================================================================
    // Shared Loans
    // =========================================================================

    getSharedLoans: async (): Promise<SharedLoanRequest[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('loan_requests')
            .select(`
                *,
                creator_profile:profiles!loan_requests_creator_id_fkey(id, username, email, full_name, avatar_url),
                counterparty_profile:profiles!loan_requests_counterparty_id_fkey(id, username, email, full_name, avatar_url)
            `)
            .or(`creator_id.eq.${user.id},counterparty_id.eq.${user.id}`)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((l: any) => ({
            id: l.id,
            creatorId: l.creator_id,
            counterpartyId: l.counterparty_id,
            amount: Number(l.amount),
            direction: l.direction,
            status: l.status,
            note: l.note,
            dueDate: l.due_date,
            reminderOffsets: l.reminder_offsets,
            outstanding: l.outstanding ? Number(l.outstanding) : null,
            createdAt: l.created_at,
            updatedAt: l.updated_at,
            creatorProfile: l.creator_profile ? {
                id: l.creator_profile.id,
                username: l.creator_profile.username,
                email: l.creator_profile.email,
                fullName: l.creator_profile.full_name,
                avatarUrl: l.creator_profile.avatar_url,
            } : undefined,
            counterpartyProfile: l.counterparty_profile ? {
                id: l.counterparty_profile.id,
                username: l.counterparty_profile.username,
                email: l.counterparty_profile.email,
                fullName: l.counterparty_profile.full_name,
                avatarUrl: l.counterparty_profile.avatar_url,
            } : undefined,
        }));
    },

    createLoanRequest: async (payload: CreateLoanPayload): Promise<string> => {
        await requireUser();
        const { data, error } = await supabase.rpc('create_loan_request', {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            p_payload: payload as any,
        });
        if (error) throw error;
        return data as string;
    },

    respondLoanRequest: async (loanId: string, action: 'accepted' | 'rejected') => {
        await requireUser();
        const { error } = await supabase.rpc('respond_loan_request', {
            p_loan_id: loanId,
            p_action: action,
        });
        if (error) throw error;
    },

    requestRepayment: async (loanId: string, amount: number, note?: string): Promise<string> => {
        await requireUser();
        const { data, error } = await supabase.rpc('request_repayment', {
            p_loan_id: loanId,
            p_amount: amount,
            p_note: note || null,
        });
        if (error) throw error;
        return data as string;
    },

    reviewRepayment: async (repaymentId: string, action: 'approved' | 'rejected') => {
        await requireUser();
        const { error } = await supabase.rpc('review_repayment', {
            p_repayment_id: repaymentId,
            p_action: action,
        });
        if (error) throw error;
    },

    // =========================================================================
    // Notifications
    // =========================================================================

    getNotifications: async (): Promise<AppNotification[]> => {
        const user = await requireUser();
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((n: any) => {
            // `n.data` is a JSONB column that may contain `actions` and other metadata
            const rawData: Record<string, unknown> | null = n.data ?? null;
            const actions = (rawData?.actions ?? null) as AppNotification['actions'];
            // Strip actions out into dedicated field, keep rest as metadata
            const metadata = rawData ? { ...rawData } : null;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if (metadata) delete (metadata as any).actions;

            return {
                id: n.id,
                userId: n.user_id,
                type: (n.type as string).toLowerCase(),
                title: n.title,
                body: n.body,
                data: rawData,
                isRead: n.is_read,
                createdAt: n.created_at,
                metadata,
                actions,
            } satisfies AppNotification;
        });
    },

    markNotificationsRead: async (ids: string[]) => {
        await requireUser();
        const { error } = await supabase.rpc('mark_notifications_read', {
            p_ids: ids,
        });
        if (error) throw error;
    },

    markAllNotificationsRead: async () => {
        await requireUser();
        const { error } = await supabase.rpc('mark_all_notifications_read');
        if (error) throw error;
    },

    // =========================================================================
    // Chat
    // =========================================================================

    listChatThreads: async (): Promise<ChatThread[]> => {
        const user = await requireUser();

        // Fetch threads
        const { data, error } = await supabase
            .from('chat_threads')
            .select(`
                *,
                profile_a:profiles!chat_threads_user_a_fkey(id, username, email, full_name, avatar_url),
                profile_b:profiles!chat_threads_user_b_fkey(id, username, email, full_name, avatar_url)
            `)
            .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
            .order('last_message_at', { ascending: false, nullsFirst: false });

        if (error) throw error;

        // Fetch unread count and last message
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: metaData, error: metaError } = await supabase.rpc('get_chat_thread_metadata' as any, { query_user_id: user.id });
        if (metaError) console.error("Failed to fetch chat thread metadata", metaError);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const typedMeta = (metaData as any[]) || [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const metaMap = new Map<string, any>(typedMeta.map((m: any) => [m.thread_id, m]));

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((t: any) => {
            const isUserA = t.user_a === user.id;
            const peer = isUserA ? t.profile_b : t.profile_a;
            const meta = metaMap.get(t.id);

            return {
                id: t.id,
                userA: t.user_a,
                userB: t.user_b,
                lastMessageAt: t.last_message_at,
                createdAt: t.created_at,
                lastMessage: meta?.last_message || undefined,
                unreadCount: meta?.unread_count ? Number(meta.unread_count) : 0,
                peerProfile: peer ? {
                    id: peer.id,
                    username: peer.username,
                    email: peer.email,
                    fullName: peer.full_name,
                    avatarUrl: peer.avatar_url,
                } : undefined,
            };
        });
    },

    getOrCreateChatThread: async (peerUserId: string): Promise<string> => {
        await requireUser();
        const { data, error } = await supabase.rpc('get_or_create_chat_thread', {
            p_peer_user_id: peerUserId,
        });
        if (error) throw error;
        return data as string;
    },

    listChatMessages: async (threadId: string, limit = 50): Promise<ChatMessage[]> => {
        await requireUser();
        const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('thread_id', threadId)
            .order('created_at', { ascending: true })
            .limit(limit);

        if (error) throw error;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (data || []).map((m: any) => ({
            id: m.id,
            threadId: m.thread_id,
            senderId: m.sender_id,
            body: m.body,
            createdAt: m.created_at,
        }));
    },

    sendChatMessage: async (threadId: string, body: string): Promise<string> => {
        await requireUser();
        const trimmedBody = body?.trim();
        if (!trimmedBody) throw new Error('Message body cannot be empty');
        if (trimmedBody.length > 2000) throw new Error('Message is too long');

        const { data, error } = await supabase.rpc('send_chat_message', {
            p_thread_id: threadId,
            p_body: trimmedBody,
        });
        if (error) throw error;
        return data as string;
    },

    markChatThreadRead: async (threadId: string) => {
        await requireUser();
        const { error } = await supabase.rpc('mark_chat_thread_read', {
            p_thread_id: threadId,
        });
        if (error) throw error;
    },
};
