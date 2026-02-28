/**
 * Shared loan types (cross-user loans via RPC).
 * Local loans still use the existing Transaction type in expense.ts.
 */

export interface SharedLoanRequest {
    id: string;
    creatorId: string;
    counterpartyId: string;
    amount: number;
    direction: 'gave' | 'took';
    status: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'closed';
    note: string | null;
    dueDate: string | null;
    reminderOffsets: number[] | null;
    outstanding: number | null;
    createdAt: string;
    updatedAt: string;
    /** Populated from a join */
    creatorProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
    counterpartyProfile?: {
        id: string;
        username?: string | null;
        email: string | null;
        fullName: string | null;
        avatarUrl: string | null;
    };
}

export interface LoanRepaymentRequest {
    id: string;
    loanId: string;
    requesterId: string;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    note: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface LoanEvent {
    id: string;
    loanId: string;
    actorId: string;
    eventType: string;
    payload: Record<string, unknown> | null;
    createdAt: string;
}

export interface CreateLoanPayload {
    counterparty_id: string;
    amount: number;
    direction: 'gave' | 'took';
    note?: string;
    due_date?: string;
    reminder_offsets?: number[];
}
