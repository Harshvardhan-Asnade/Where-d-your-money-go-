import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Plus } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface MessageComposerProps {
    threadId: string;
    onActionClick?: () => void;
}

export const MessageComposer = ({ threadId, onActionClick }: MessageComposerProps) => {
    const [text, setText] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();

    const sendMessage = useMutation({
        mutationFn: (body: string) => api.sendChatMessage(threadId, body),
        onSuccess: () => {
            setText('');
            queryClient.invalidateQueries({ queryKey: ['chat-messages', threadId] });
            inputRef.current?.focus();
        },
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to send message');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (trimmed && !sendMessage.isPending) {
            sendMessage.mutate(trimmed);
        }
    };

    useEffect(() => {
        inputRef.current?.focus();
    }, [threadId]);

    return (
        <form onSubmit={handleSubmit} className="flex items-center gap-2 p-3 border-t border-border bg-card rounded-b-2xl">
            {onActionClick && (
                <button
                    type="button"
                    onClick={onActionClick}
                    className="p-2 text-muted-foreground hover:bg-muted hover:text-foreground rounded-full transition-colors flex-shrink-0"
                >
                    <Plus className="w-6 h-6" />
                </button>
            )}
            <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 p-3 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-sm"
                disabled={sendMessage.isPending}
            />
            <button
                type="submit"
                disabled={!text.trim() || sendMessage.isPending}
                className="p-3 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 hover:opacity-90 transition-opacity shrink-0"
            >
                {sendMessage.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <Send className="w-5 h-5" />
                )}
            </button>
        </form>
    );
};
