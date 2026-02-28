import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { isFeatureEnabled } from '@/lib/featureFlags';

/**
 * Hook that subscribes to Supabase Realtime channels for notifications,
 * chat messages, and loan state changes. Invalidates React Query caches
 * on relevant events so the UI stays fresh without manual refresh.
 */
export const useRealtimeSubscriptions = (activeThreadId?: string) => {
    const queryClient = useQueryClient();
    const networkEnabled = isFeatureEnabled('shared_network_chat_v1');

    useEffect(() => {
        if (!networkEnabled) return;

        // Channel 1: Notifications — invalidate on any INSERT
        const notificationsChannel = supabase
            .channel('realtime-notifications')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'notifications' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['notifications'] });
                }
            )
            .subscribe();

        // Channel 2: Connection invites — invalidate on any change
        const invitesChannel = supabase
            .channel('realtime-invites')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'connection_invites' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['incoming-invites'] });
                    queryClient.invalidateQueries({ queryKey: ['friends'] });
                }
            )
            .subscribe();

        // Channel 3: Loan requests — invalidate on any change
        const loansChannel = supabase
            .channel('realtime-loans')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'loan_requests' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['shared-loans'] });
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'loan_repayment_requests' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['shared-loans'] });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(notificationsChannel);
            supabase.removeChannel(invitesChannel);
            supabase.removeChannel(loansChannel);
        };
    }, [networkEnabled, queryClient]);

    // Channel 4: Active chat thread messages — separate effect so it resubscribes on threadId change
    useEffect(() => {
        if (!networkEnabled || !activeThreadId) return;

        const chatChannel = supabase
            .channel(`realtime-chat-${activeThreadId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'chat_messages' },
                (payload) => {
                    // Only invalidate if message belongs to active thread
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    if ((payload.new as any)?.thread_id === activeThreadId) {
                        queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(chatChannel);
        };
    }, [networkEnabled, activeThreadId, queryClient]);
};

/**
 * Hook that refetches key queries when the app regains focus or network.
 * Acts as a fallback for realtime subscriptions.
 */
export const useRefreshOnFocus = () => {
    const queryClient = useQueryClient();
    const networkEnabled = isFeatureEnabled('shared_network_chat_v1');

    useEffect(() => {
        if (!networkEnabled) return;

        const handleFocus = () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['friends'] });
            queryClient.invalidateQueries({ queryKey: ['incoming-invites'] });
        };

        const handleOnline = () => {
            handleFocus();
        };

        window.addEventListener('focus', handleFocus);
        window.addEventListener('online', handleOnline);

        return () => {
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('online', handleOnline);
        };
    }, [networkEnabled, queryClient]);
};
