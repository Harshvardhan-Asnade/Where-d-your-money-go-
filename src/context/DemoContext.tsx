import { createContext, useContext, useState, ReactNode } from 'react';
import { Transaction } from '@/types/expense';

// ─── Demo Mock Data ──────────────────────────────────────────────────────────

const DEMO_USER = {
    id: 'demo-user-001',
    email: 'demo@wheredidmymoneygo.app',
    user_metadata: {
        full_name: 'Demo User',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoUser',
    },
};

const today = new Date();
const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return d.toISOString();
};

export const DEMO_TRANSACTIONS: Transaction[] = [
    // Recent expenses
    { id: 'demo-1', title: 'Grocery Store', amount: 2450, type: 'expense', category: '🛒 Groceries', date: daysAgo(0), person: '' },
    { id: 'demo-2', title: 'Netflix Subscription', amount: 649, type: 'expense', category: '🎬 Entertainment', date: daysAgo(1), person: '' },
    { id: 'demo-3', title: 'Uber Ride', amount: 350, type: 'expense', category: '🚗 Transport', date: daysAgo(1), person: '' },
    { id: 'demo-4', title: 'Coffee & Snacks', amount: 180, type: 'expense', category: '☕ Food & Dining', date: daysAgo(2), person: '' },
    { id: 'demo-5', title: 'Electricity Bill', amount: 1800, type: 'expense', category: '🏠 Bills & Utilities', date: daysAgo(3), person: '' },
    { id: 'demo-6', title: 'Gym Membership', amount: 1500, type: 'expense', category: '💪 Health & Fitness', date: daysAgo(5), person: '' },
    { id: 'demo-7', title: 'Amazon Shopping', amount: 3200, type: 'expense', category: '🛍️ Shopping', date: daysAgo(7), person: '' },
    { id: 'demo-8', title: 'Restaurant Dinner', amount: 1250, type: 'expense', category: '☕ Food & Dining', date: daysAgo(8), person: '' },
    { id: 'demo-9', title: 'Mobile Recharge', amount: 599, type: 'expense', category: '🏠 Bills & Utilities', date: daysAgo(10), person: '' },
    { id: 'demo-10', title: 'Movie Tickets', amount: 450, type: 'expense', category: '🎬 Entertainment', date: daysAgo(12), person: '' },

    // Income
    { id: 'demo-11', title: 'Monthly Salary', amount: 75000, type: 'income', category: '💰 Salary', date: daysAgo(1), person: '' },
    { id: 'demo-12', title: 'Freelance Project', amount: 15000, type: 'income', category: '💼 Freelance', date: daysAgo(10), person: '' },

    // Loans
    { id: 'demo-13', title: 'Lent to Rahul', amount: 5000, type: 'loan', category: 'Loan Given', date: daysAgo(4), person: 'Rahul' },
    { id: 'demo-14', title: 'Borrowed from Priya', amount: 3000, type: 'loan', category: 'Loan Taken', date: daysAgo(6), person: 'Priya' },
];

export const DEMO_PERSONS = [
    { id: 'demo-p1', name: 'Rahul', user_id: DEMO_USER.id },
    { id: 'demo-p2', name: 'Priya', user_id: DEMO_USER.id },
    { id: 'demo-p3', name: 'Amit', user_id: DEMO_USER.id },
];

// ─── Context ─────────────────────────────────────────────────────────────────

interface DemoContextType {
    isDemo: boolean;
    enterDemo: () => void;
    exitDemo: () => void;
    demoUser: typeof DEMO_USER;
    demoTransactions: Transaction[];
    addDemoTransaction: (t: Transaction) => void;
    deleteDemoTransaction: (id: string) => void;
    updateDemoTransaction: (id: string, updates: Partial<Transaction>) => void;
}

const DemoContext = createContext<DemoContextType>({
    isDemo: false,
    enterDemo: () => { },
    exitDemo: () => { },
    demoUser: DEMO_USER,
    demoTransactions: [],
    addDemoTransaction: () => { },
    deleteDemoTransaction: () => { },
    updateDemoTransaction: () => { },
});

export const DemoProvider = ({ children }: { children: ReactNode }) => {
    const [isDemo, setIsDemo] = useState(() => {
        return localStorage.getItem('demo_mode') === 'true';
    });
    const [demoTransactions, setDemoTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);

    const enterDemo = () => {
        localStorage.setItem('demo_mode', 'true');
        setIsDemo(true);
        setDemoTransactions(DEMO_TRANSACTIONS); // Reset to fresh data
    };

    const exitDemo = () => {
        localStorage.removeItem('demo_mode');
        setIsDemo(false);
    };

    const addDemoTransaction = (t: Transaction) => {
        setDemoTransactions((prev) => [t, ...prev]);
    };

    const deleteDemoTransaction = (id: string) => {
        setDemoTransactions((prev) => prev.filter((t) => t.id !== id));
    };

    const updateDemoTransaction = (id: string, updates: Partial<Transaction>) => {
        setDemoTransactions((prev) =>
            prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
        );
    };

    return (
        <DemoContext.Provider
            value={{
                isDemo,
                enterDemo,
                exitDemo,
                demoUser: DEMO_USER,
                demoTransactions,
                addDemoTransaction,
                deleteDemoTransaction,
                updateDemoTransaction,
            }}
        >
            {children}
        </DemoContext.Provider>
    );
};

export const useDemo = () => useContext(DemoContext);
