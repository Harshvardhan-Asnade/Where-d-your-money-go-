
import { supabase } from './supabase';
import { Transaction, Goal, Budget, Category, Person } from '@/types/expense';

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
            type: t.type as Transaction['type'],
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
            spent: 0, // Calculated dynamically in frontend or separate query
            month: b.period, // Mapping period to month for compatibility
            period: b.period,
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
    },

    updateBudget: async (id: string, updates: Partial<Budget>) => {
        const { error } = await supabase
            .from('budgets')
            .update({
                category: updates.category,
                "limit": updates.limit,
                period: updates.month,
            })
            .eq('id', id);

        if (error) throw error;
    },

    deleteBudget: async (id: string) => {
        const { error } = await supabase.from('budgets').delete().eq('id', id);
        if (error) throw error;
    },

    calculateBudgetSpent: async (category: string, month: string): Promise<number> => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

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
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .or(`user_id.eq.${user?.id},is_default.eq.true`)
            .order('name');

        if (error) {
            // If table doesn't exist yet, return empty array
            console.warn('Categories table not ready:', error);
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
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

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
        const { error } = await supabase
            .from('categories')
            .update({
                name: updates.name,
                emoji: updates.emoji,
                color: updates.color,
            } as any) // Type definition issue workaround
            .eq('id', id);

        if (error) throw error;
    },

    deleteCategory: async (id: string) => {
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Persons (for loan transactions)
    getPersons: async (): Promise<Person[]> => {
        const { data, error } = await supabase
            .from('persons')
            .select('*')
            .order('name');

        if (error) {
            console.warn('Persons table not ready:', error);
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
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('persons')
            .insert({
                user_id: user.id,
                name: name,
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
        const { error } = await supabase
            .from('persons')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    deleteAllUserData: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("User not authenticated");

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

        await Promise.all([q1, q2, q3, q4, q5]);
    }
};
