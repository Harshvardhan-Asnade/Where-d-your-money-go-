import { Transaction, Goal, Budget, Category, Person } from '@/types/expense';
import { PersonConnection, ConnectionInvite, ChatThread, ChatMessage, AppNotification } from '@/types/network';
import { SharedLoanRequest, CreateLoanPayload } from '@/types/loan';
import { initialDemoState, DEMO_USER } from './mockData';

const STORAGE_KEY = 'wdmmg_demo_state';

// Load state from local storage or initialize it
const loadState = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    return initialDemoState;
};

const saveState = (state: ReturnType<typeof loadState>) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
};

export const IS_DEMO_MODE_KEY = 'wdmmg_is_demo_mode';

const generateId = () => crypto.randomUUID();

export const demoApi = {
    // Transactions
    getTransactions: async (): Promise<Transaction[]> => {
        const state = loadState();
        return state.transactions;
    },

    createTransaction: async (transaction: Omit<Transaction, 'id'> & { hint?: string; loanVerified?: boolean }) => {
        const state = loadState();
        const newTx = {
            id: generateId(),
            title: transaction.title,
            amount: transaction.amount,
            date: transaction.date,
            type: transaction.type,
            category: transaction.category,
            emoji: transaction.emoji,
            person: transaction.person,
        };
        state.transactions = [newTx, ...state.transactions];
        saveState(state);
        return newTx;
    },

    updateTransaction: async (id: string, updates: Partial<Transaction>) => {
        const state = loadState();
        state.transactions = state.transactions.map((t: Transaction) => t.id === id ? { ...t, ...updates } : t);
        saveState(state);
    },

    deleteTransaction: async (id: string) => {
        const state = loadState();
        state.transactions = state.transactions.filter((t: Transaction) => t.id !== id);
        saveState(state);
    },

    // Goals
    getGoals: async (): Promise<Goal[]> => {
        const state = loadState();
        return state.goals;
    },

    createGoal: async (goal: Omit<Goal, 'id' | 'currentAmount'>) => {
        const state = loadState();
        const newGoal = {
            id: generateId(),
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: 0,
            emoji: goal.emoji,
            color: goal.color,
        };
        state.goals.push(newGoal);
        saveState(state);
        return newGoal;
    },

    updateGoalAmount: async (id: string, amount: number) => {
        const state = loadState();
        state.goals = state.goals.map((g: Goal) => g.id === id ? { ...g, currentAmount: amount } : g);
        saveState(state);
    },

    deleteGoal: async (id: string) => {
        const state = loadState();
        state.goals = state.goals.filter((g: Goal) => g.id !== id);
        saveState(state);
    },

    // Budgets
    getBudgets: async (): Promise<Budget[]> => {
        const state = loadState();
        return state.budgets;
    },

    createBudget: async (budget: Omit<Budget, 'id' | 'spent'>) => {
        const state = loadState();
        const newBudget = {
            id: generateId(),
            category: budget.category,
            limit: budget.limit,
            spent: 0,
            month: budget.month,
            period: budget.month,
        };
        state.budgets.push(newBudget);
        saveState(state);
        return newBudget;
    },

    updateBudget: async (id: string, updates: Partial<Budget>) => {
        const state = loadState();
        state.budgets = state.budgets.map((b: Budget) => b.id === id ? { ...b, ...updates } : b);
        saveState(state);
    },

    deleteBudget: async (id: string) => {
        const state = loadState();
        state.budgets = state.budgets.filter((b: Budget) => b.id !== id);
        saveState(state);
    },

    calculateBudgetSpent: async (category: string, month: string): Promise<number> => {
        const state = loadState();
        const [year, monthNum] = month.split('-');

        let sum = 0;
        for (const t of state.transactions) {
            if (t.type === 'expense' && t.category === category) {
                const txDate = new Date(t.date);
                if (txDate.getFullYear().toString() === year && (txDate.getMonth() + 1).toString().padStart(2, '0') === monthNum) {
                    sum += t.amount;
                }
            }
        }
        return sum;
    },

    // Categories
    getCategories: async (): Promise<Category[]> => {
        const state = loadState();
        return state.categories;
    },

    createCategory: async (category: Omit<Category, 'id'>) => {
        const state = loadState();
        const newCategory = {
            id: generateId(),
            name: category.name,
            emoji: category.emoji,
            color: category.color,
            isDefault: false,
            userId: DEMO_USER.id,
        };
        state.categories.push(newCategory);
        saveState(state);
        return newCategory;
    },

    updateCategory: async (id: string, updates: Partial<Category>) => {
        const state = loadState();
        state.categories = state.categories.map((c: Category) => c.id === id ? { ...c, ...updates } : c);
        saveState(state);
    },

    deleteCategory: async (id: string) => {
        const state = loadState();
        state.categories = state.categories.filter((c: Category) => c.id !== id);
        saveState(state);
    },

    // Persons (for loan transactions)
    getPersons: async (): Promise<Person[]> => {
        const state = loadState();
        return state.persons;
    },

    createPerson: async (name: string) => {
        const normalizedName = name.trim();
        if (!normalizedName) throw new Error('Person name is required');

        const state = loadState();
        if (state.persons.find((p: Person) => p.name.toLowerCase() === normalizedName.toLowerCase())) {
            throw new Error('Person already exists');
        }

        const newPerson = {
            id: generateId(),
            name: normalizedName,
            userId: DEMO_USER.id,
            createdAt: new Date().toISOString(),
        };
        state.persons.push(newPerson);
        saveState(state);
        return newPerson;
    },

    deletePerson: async (id: string) => {
        const state = loadState();
        state.persons = state.persons.filter((p: Person) => p.id !== id);
        saveState(state);
    },

    deleteAllUserData: async () => {
        saveState(initialDemoState);
    },

    // Network: Friends & Connections
    getFriends: async (): Promise<PersonConnection[]> => {
        const state = loadState();
        return state.connections;
    },

    getIncomingInvites: async (): Promise<ConnectionInvite[]> => {
        return [];
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    sendConnectionInvite: async (_targetUsername: string): Promise<string> => {
        throw new Error('Network requests are disabled in Demo Mode');
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    respondConnectionInvite: async (_inviteId: string, _action: 'accepted' | 'rejected') => {
        // No-op in demo
    },

    // Shared Loans
    getSharedLoans: async (): Promise<SharedLoanRequest[]> => {
        const state = loadState();
        return state.sharedLoans;
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    createLoanRequest: async (_payload: CreateLoanPayload): Promise<string> => {
        throw new Error('Network requests are disabled in Demo Mode');
    },

    respondLoanRequest: async (loanId: string, action: 'accepted' | 'rejected') => {
        const state = loadState();
        state.sharedLoans = state.sharedLoans.map((l: SharedLoanRequest) =>
            l.id === loanId ? { ...l, status: action, updatedAt: new Date().toISOString() } : l
        );
        saveState(state);
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    requestRepayment: async (_loanId: string, _amount: number, _note?: string): Promise<string> => {
        throw new Error('Network requests are disabled in Demo Mode');
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    reviewRepayment: async (_repaymentId: string, _action: 'approved' | 'rejected') => {
        throw new Error('Network requests are disabled in Demo Mode');
    },

    // Notifications
    getNotifications: async (): Promise<AppNotification[]> => {
        const state = loadState();
        return state.notifications.sort((a: AppNotification, b: AppNotification) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    markNotificationsRead: async (ids: string[]) => {
        const state = loadState();
        state.notifications = state.notifications.map((n: AppNotification) =>
            ids.includes(n.id) ? { ...n, isRead: true } : n
        );
        saveState(state);
    },

    markAllNotificationsRead: async () => {
        const state = loadState();
        state.notifications = state.notifications.map((n: AppNotification) => ({ ...n, isRead: true }));
        saveState(state);
    },

    // Chat
    listChatThreads: async (): Promise<ChatThread[]> => {
        const state = loadState();
        return state.chatThreads;
    },

    getOrCreateChatThread: async (peerUserId: string): Promise<string> => {
        const state = loadState();
        const existing = state.chatThreads.find((t: ChatThread) => t.userB === peerUserId || t.userA === peerUserId);
        if (existing) return existing.id;
        throw new Error('Chat thread creation disabled in Demo Mode');
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    listChatMessages: async (threadId: string, _limit = 50): Promise<ChatMessage[]> => {
        const state = loadState();
        return state.chatMessages.filter((m: ChatMessage) => m.threadId === threadId);
    },

    sendChatMessage: async (threadId: string, body: string): Promise<string> => {
        const state = loadState();
        const newMessage: ChatMessage = {
            id: generateId(),
            threadId,
            senderId: DEMO_USER.id,
            body,
            createdAt: new Date().toISOString(),
        };
        state.chatMessages.push(newMessage);

        // Update thread lastMessageAt
        state.chatThreads = state.chatThreads.map((t: ChatThread) =>
            t.id === threadId ? { ...t, lastMessageAt: newMessage.createdAt } : t
        );

        saveState(state);
        return newMessage.id;
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    markChatThreadRead: async (_threadId: string) => {
        // No-op
    },
};
