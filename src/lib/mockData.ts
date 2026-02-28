import { Transaction, Goal, Budget, Category, Person } from '@/types/expense';
import { PersonConnection, AppNotification, ChatThread, ChatMessage } from '@/types/network';
import { SharedLoanRequest } from '@/types/loan';

// Generate dates spread across the last year
const today = new Date();
const oneYearAgo = new Date();
oneYearAgo.setFullYear(today.getFullYear() - 1);

function getRandomDateWithinYear(): string {
    const start = oneYearAgo.getTime();
    const end = today.getTime();
    const randomTime = start + Math.random() * (end - start);
    return new Date(randomTime).toISOString();
}

function getRandomDateRecent(): string {
    const start = new Date();
    start.setDate(today.getDate() - 30); // Last 30 days
    const end = today.getTime();
    const randomTime = start.getTime() + Math.random() * (end - start.getTime());
    return new Date(randomTime).toISOString();
}

// Generate an ID
const generateId = () => crypto.randomUUID();

export const DEMO_USER = {
    id: 'demo-user-id',
    email: 'demo@example.com',
    user_metadata: {
        full_name: 'Alex Demo',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    },
};

export const DEMO_PROFILE = {
    id: DEMO_USER.id,
    username: 'alex_demo',
    email: DEMO_USER.email,
    full_name: DEMO_USER.user_metadata.full_name,
    avatar_url: DEMO_USER.user_metadata.avatar_url,
};

// --- PEOPLE / CONNECTIONS ---
const DEMO_PERSONS: Person[] = [
    { id: generateId(), name: 'Emma', userId: DEMO_USER.id, createdAt: oneYearAgo.toISOString() },
    { id: generateId(), name: 'Liam', userId: DEMO_USER.id, createdAt: oneYearAgo.toISOString() },
    { id: generateId(), name: 'Sophia', userId: DEMO_USER.id, createdAt: oneYearAgo.toISOString() },
    { id: generateId(), name: 'Noah', userId: DEMO_USER.id, createdAt: oneYearAgo.toISOString() },
];

const DEMO_FRIENDS_PROFILES = [
    { id: generateId(), username: 'emma_w', email: 'emma@demo.com', full_name: 'Emma Watson', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma' },
    { id: generateId(), username: 'liam_n', email: 'liam@demo.com', full_name: 'Liam Neeson', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Liam' },
    { id: generateId(), username: 'sophia_l', email: 'sophia@demo.com', full_name: 'Sophia Loren', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia' },
];

export const DEMO_CONNECTIONS: PersonConnection[] = DEMO_FRIENDS_PROFILES.map((profile) => ({
    id: generateId(),
    userId: DEMO_USER.id,
    connectedUserId: profile.id,
    createdAt: oneYearAgo.toISOString(),
    connectedProfile: {
        id: profile.id,
        username: profile.username,
        email: profile.email,
        fullName: profile.full_name,
        avatarUrl: profile.avatar_url,
    }
}));

// --- CATEGORIES ---
export const DEMO_CATEGORIES: Category[] = [
    { id: generateId(), name: 'Food', emoji: '🍔', color: '#EF4444', isDefault: true, userId: null },
    { id: generateId(), name: 'Transport', emoji: '🚗', color: '#3B82F6', isDefault: true, userId: null },
    { id: generateId(), name: 'Entertainment', emoji: '🎮', color: '#8B5CF6', isDefault: true, userId: null },
    { id: generateId(), name: 'Shopping', emoji: '🛍️', color: '#EC4899', isDefault: true, userId: null },
    { id: generateId(), name: 'Utilities', emoji: '💡', color: '#F59E0B', isDefault: true, userId: null },
    { id: generateId(), name: 'Health', emoji: '🏥', color: '#10B981', isDefault: true, userId: null },
    { id: generateId(), name: 'Salary', emoji: '💰', color: '#10B981', isDefault: true, userId: null },
    { id: generateId(), name: 'Freelance', emoji: '💻', color: '#3B82F6', isDefault: true, userId: null },
];

// --- TRANSACTIONS ---
const txTemplates = [
    { title: 'Groceries', type: 'expense', category: 'Food', amountRange: [40, 150] },
    { title: 'Restaurant', type: 'expense', category: 'Food', amountRange: [20, 80] },
    { title: 'Gas', type: 'expense', category: 'Transport', amountRange: [30, 60] },
    { title: 'Uber', type: 'expense', category: 'Transport', amountRange: [15, 40] },
    { title: 'Movie Tickets', type: 'expense', category: 'Entertainment', amountRange: [25, 40] },
    { title: 'Netflix', type: 'expense', category: 'Entertainment', amountRange: [15, 15] },
    { title: 'Clothes', type: 'expense', category: 'Shopping', amountRange: [50, 200] },
    { title: 'Electricity Bill', type: 'expense', category: 'Utilities', amountRange: [80, 120] },
    { title: 'Pharmacy', type: 'expense', category: 'Health', amountRange: [20, 50] },
    { title: 'Monthly Salary', type: 'income', category: 'Salary', amountRange: [3000, 3000] },
    { title: 'Freelance Project', type: 'income', category: 'Freelance', amountRange: [500, 1500] },
];

const generateTransactions = (count: number): Transaction[] => {
    const txs: Transaction[] = [];
    for (let i = 0; i < count; i++) {
        const template = txTemplates[Math.floor(Math.random() * txTemplates.length)];
        const amount = Math.floor(Math.random() * (template.amountRange[1] - template.amountRange[0] + 1)) + template.amountRange[0];
        const categoryData = DEMO_CATEGORIES.find(c => c.name === template.category);

        txs.push({
            id: generateId(),
            title: template.title,
            amount,
            type: template.type as 'income' | 'expense' | 'loan',
            category: template.category,
            emoji: categoryData?.emoji,
            date: getRandomDateWithinYear(),
            person: null,
        });
    }

    // Add some loans
    for (let i = 0; i < 15; i++) {
        const person = DEMO_PERSONS[Math.floor(Math.random() * DEMO_PERSONS.length)].name;
        const isLent = Math.random() > 0.5;
        txs.push({
            id: generateId(),
            title: isLent ? `Lent to ${person}` : `Borrowed from ${person}`,
            amount: Math.floor(Math.random() * 200) + 10,
            type: 'loan',
            category: 'Loan',
            emoji: '🤝',
            date: getRandomDateWithinYear(),
            person: person,
        });
    }

    return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const DEMO_TRANSACTIONS = generateTransactions(250);

// --- BUDGETS ---
export const DEMO_BUDGETS: Budget[] = [
    { id: generateId(), category: 'Food', limit: 600, month: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`, spent: 0, period: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}` },
    { id: generateId(), category: 'Transport', limit: 200, month: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`, spent: 0, period: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}` },
    { id: generateId(), category: 'Shopping', limit: 300, month: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`, spent: 0, period: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}` },
];

export const DEMO_GOALS: Goal[] = [
    { id: generateId(), name: 'New Laptop', targetAmount: 2000, currentAmount: 1250, emoji: '💻', color: '#3B82F6' },
    { id: generateId(), name: 'Vacation', targetAmount: 3000, currentAmount: 800, emoji: '✈️', color: '#10B981' },
    { id: generateId(), name: 'Emergency Fund', targetAmount: 10000, currentAmount: 4500, emoji: '🏦', color: '#F59E0B' },
];

// --- SHARED LOANS ---
export const DEMO_SHARED_LOANS: SharedLoanRequest[] = [
    {
        id: generateId(),
        creatorId: DEMO_USER.id,
        counterpartyId: DEMO_FRIENDS_PROFILES[0].id,
        amount: 50,
        direction: 'lent',
        status: 'pending',
        note: 'Dinner last night',
        dueDate: null,
        reminderOffsets: [],
        outstanding: 50,
        createdAt: getRandomDateRecent(),
        updatedAt: getRandomDateRecent(),
        creatorProfile: DEMO_PROFILE,
        counterpartyProfile: DEMO_FRIENDS_PROFILES[0],
    },
    {
        id: generateId(),
        creatorId: DEMO_FRIENDS_PROFILES[1].id,
        counterpartyId: DEMO_USER.id,
        amount: 150,
        direction: 'lent', // Liam lent to Alex -> Alex borrowed
        status: 'accepted',
        note: 'Concert tickets',
        dueDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        reminderOffsets: [],
        outstanding: 150,
        createdAt: getRandomDateRecent(),
        updatedAt: getRandomDateRecent(),
        creatorProfile: DEMO_FRIENDS_PROFILES[1],
        counterpartyProfile: DEMO_PROFILE,
    }
];

// --- CHAT ---
export const DEMO_CHAT_THREADS: ChatThread[] = [
    {
        id: generateId(),
        userA: DEMO_USER.id,
        userB: DEMO_FRIENDS_PROFILES[0].id,
        lastMessageAt: getRandomDateRecent(),
        createdAt: oneYearAgo.toISOString(),
        peerProfile: DEMO_FRIENDS_PROFILES[0],
    }
];

export const DEMO_CHAT_MESSAGES: ChatMessage[] = [
    {
        id: generateId(),
        threadId: DEMO_CHAT_THREADS[0].id,
        senderId: DEMO_USER.id,
        body: 'Hey Emma, sent a request for yesterday\'s dinner!',
        createdAt: new Date(new Date(DEMO_CHAT_THREADS[0].lastMessageAt).getTime() - 10000).toISOString(),
    },
    {
        id: generateId(),
        threadId: DEMO_CHAT_THREADS[0].id,
        senderId: DEMO_FRIENDS_PROFILES[0].id,
        body: 'Got it! I will accept it right away.',
        createdAt: DEMO_CHAT_THREADS[0].lastMessageAt,
    }
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
    {
        id: generateId(),
        userId: DEMO_USER.id,
        type: 'loan_request',
        title: 'New Loan Request',
        body: 'Liam requested 150.00 for Concert tickets',
        data: null,
        isRead: false,
        createdAt: getRandomDateRecent(),
        metadata: { loanId: DEMO_SHARED_LOANS[1].id },
        actions: null,
    },
    {
        id: generateId(),
        userId: DEMO_USER.id,
        type: 'connection_accepted',
        title: 'Connection Accepted',
        body: 'Sophia accepted your connection request',
        data: null,
        isRead: true,
        createdAt: getRandomDateWithinYear(),
        metadata: null,
        actions: null,
    }
];

export const initialDemoState = {
    transactions: DEMO_TRANSACTIONS,
    goals: DEMO_GOALS,
    budgets: DEMO_BUDGETS,
    categories: DEMO_CATEGORIES,
    persons: DEMO_PERSONS,
    connections: DEMO_CONNECTIONS,
    sharedLoans: DEMO_SHARED_LOANS,
    chatThreads: DEMO_CHAT_THREADS,
    chatMessages: DEMO_CHAT_MESSAGES,
    notifications: DEMO_NOTIFICATIONS,
};
