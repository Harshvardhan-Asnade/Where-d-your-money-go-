
import { supabase } from './supabase';
import { Transaction, Goal, Budget } from '@/types/expense';

export const api = {
    // Transactions
    getTransactions: async (): Promise<Transaction[]> => {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .order('date', { ascending: false });

        if (error) throw error;

        return data.map((t) => ({
            id: t.id,
            title: t.title,
            amount: Number(t.amount),
            date: t.date,
            type: t.type,
            category: t.category,
            emoji: t.emoji,
            person: t.person,
        }));
    },

    createTransaction: async (transaction: Omit<Transaction, 'id'>) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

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
            .eq('id', id);

        if (error) throw error;
    },

    deleteTransaction: async (id: string) => {
        const { error } = await supabase.from('transactions').delete().eq('id', id);
        if (error) throw error;
    },

    // Goals
    getGoals: async (): Promise<Goal[]> => {
        const { data, error } = await supabase
            .from('goals')
            .select('*')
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
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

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
        const { error } = await supabase
            .from('goals')
            .update({ current_amount: amount })
            .eq('id', id);

        if (error) throw error;
    },

    deleteGoal: async (id: string) => {
        const { error } = await supabase.from('goals').delete().eq('id', id);
        if (error) throw error;
    },

    // Budgets
    getBudgets: async (): Promise<Budget[]> => {
        const { data, error } = await supabase
            .from('budgets')
            .select('*');

        if (error) throw error;

        return data.map((b) => ({
            id: b.id,
            category: b.category,
            limit: Number(b.limit),
            period: b.period,
            spent: 0, // Calculated dynamically in frontend or separate query
            month: b.period, // Mapping period to month for compatibility
        }));
    },

    createBudget: async (budget: Omit<Budget, 'id' | 'spent'>) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('budgets')
            .insert({
                user_id: user.id,
                category: budget.category,
                "limit": budget.limit,
                period: budget.month,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};
