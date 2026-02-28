import { cn } from '@/lib/utils';
import { CheckCircle2, Clock, XCircle, AlertCircle, Users, Check, BellRing } from 'lucide-react';

export type StatusVariant =
    | 'pending'
    | 'accepted'
    | 'rejected'
    | 'overdue'
    | 'read'
    | 'unread'
    | 'connected';

interface StatusChipProps {
    variant: StatusVariant;
    label?: string;
    className?: string;
    showIcon?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const variantStyles: Record<StatusVariant, { bg: string, text: string, icon: any, defaultLabel: string }> = {
    pending: {
        bg: 'bg-amber-100 dark:bg-amber-500/15',
        text: 'text-amber-700 dark:text-amber-500',
        icon: Clock,
        defaultLabel: 'Pending'
    },
    accepted: {
        bg: 'bg-emerald-100 dark:bg-emerald-500/15',
        text: 'text-emerald-700 dark:text-emerald-500',
        icon: CheckCircle2,
        defaultLabel: 'Accepted'
    },
    rejected: {
        bg: 'bg-red-100 dark:bg-red-500/15',
        text: 'text-red-700 dark:text-red-500',
        icon: XCircle,
        defaultLabel: 'Rejected'
    },
    overdue: {
        bg: 'bg-rose-100 dark:bg-rose-500/15',
        text: 'text-rose-700 dark:text-rose-500',
        icon: AlertCircle,
        defaultLabel: 'Overdue'
    },
    read: {
        bg: 'bg-slate-100 dark:bg-slate-500/15',
        text: 'text-slate-600 dark:text-slate-400',
        icon: Check,
        defaultLabel: 'Read'
    },
    unread: {
        bg: 'bg-blue-100 dark:bg-blue-500/15',
        text: 'text-blue-700 dark:text-blue-500',
        icon: BellRing,
        defaultLabel: 'New'
    },
    connected: {
        bg: 'bg-primary/10 dark:bg-primary/15',
        text: 'text-primary',
        icon: Users,
        defaultLabel: 'Connected'
    }
};

export const StatusChip = ({
    variant,
    label,
    className,
    showIcon = false
}: StatusChipProps) => {
    const styles = variantStyles[variant];
    const Icon = styles.icon;
    const displayLabel = label || styles.defaultLabel;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wide',
                styles.bg,
                styles.text,
                className
            )}
        >
            {showIcon && <Icon className="w-3 h-3" />}
            {displayLabel}
        </span>
    );
};
