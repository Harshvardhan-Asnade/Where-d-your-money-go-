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
    fullName: DEMO_USER.user_metadata.full_name,
    avatarUrl: DEMO_USER.user_metadata.avatar_url,
};

// --- PEOPLE / CONNECTIONS ---
const friendNames = [
    'Emma', 'Liam', 'Sophia', 'Noah', 'Olivia', 'Ethan', 'Ava', 'Mason', 'Isabella', 'William',
    'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander',
    'Abigail', 'Michael', 'Emily', 'Daniel', 'Elizabeth', 'Jacob', 'Mila', 'Logan', 'Ella', 'Jackson'
];

const DEMO_PERSONS: Person[] = friendNames.map(name => ({
    id: generateId(),
    name,
    userId: DEMO_USER.id,
    createdAt: oneYearAgo.toISOString()
}));

const DEMO_FRIENDS_PROFILES = friendNames.map((name, index) => ({
    id: generateId(),
    username: `${name.toLowerCase()}_${index}`,
    email: `${name.toLowerCase()}@demo.com`,
    fullName: `${name} Doe`, // Simple placeholder last name
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
}));

export const DEMO_CONNECTIONS: PersonConnection[] = DEMO_FRIENDS_PROFILES.map((profile) => ({
    id: generateId(),
    userId: DEMO_USER.id,
    connectedUserId: profile.id,
    createdAt: oneYearAgo.toISOString(),
    connectedProfile: {
        id: profile.id,
        username: profile.username,
        email: profile.email,
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl,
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
const generateSharedLoans = (): SharedLoanRequest[] => {
    const loans: SharedLoanRequest[] = [];
    // Generate some pending requests sent by demo user
    for (let i = 0; i < 5; i++) {
        const friend = DEMO_FRIENDS_PROFILES[i];
        loans.push({
            id: generateId(),
            creatorId: DEMO_USER.id,
            counterpartyId: friend.id,
            amount: Math.floor(Math.random() * 100) + 20,
            direction: 'gave',
            status: 'pending',
            note: ['Dinner', 'Movies', 'Uber', 'Drinks', 'Coffee'][Math.floor(Math.random() * 5)],
            dueDate: null,
            reminderOffsets: [],
            outstanding: 0,
            createdAt: getRandomDateRecent(),
            updatedAt: getRandomDateRecent(),
            creatorProfile: DEMO_PROFILE,
            counterpartyProfile: friend,
        });
    }

    // Generate some accepted, active loans (Liam in example)
    for (let i = 5; i < 15; i++) {
        const friend = DEMO_FRIENDS_PROFILES[i];
        const isDebt = Math.random() > 0.5;
        const amount = Math.floor(Math.random() * 200) + 50;
        loans.push({
            id: generateId(),
            creatorId: isDebt ? friend.id : DEMO_USER.id,
            counterpartyId: isDebt ? DEMO_USER.id : friend.id,
            amount: amount,
            direction: 'gave',
            status: 'accepted',
            note: ['Concert tickets', 'Trip expenses', 'Groceries', 'Rent share'][Math.floor(Math.random() * 4)],
            dueDate: new Date(today.getTime() + (Math.floor(Math.random() * 14) + 1) * 24 * 60 * 60 * 1000).toISOString(),
            reminderOffsets: [],
            outstanding: amount,
            createdAt: getRandomDateWithinYear(),
            updatedAt: getRandomDateRecent(),
            creatorProfile: isDebt ? friend : DEMO_PROFILE,
            counterpartyProfile: isDebt ? DEMO_PROFILE : friend,
        });
    }

    // Generate some pending requests received by demo user
    for (let i = 15; i < 20; i++) {
        const friend = DEMO_FRIENDS_PROFILES[i];
        loans.push({
            id: generateId(),
            creatorId: friend.id,
            counterpartyId: DEMO_USER.id,
            amount: Math.floor(Math.random() * 80) + 10,
            direction: 'gave', // friend lent to demo user
            status: 'pending',
            note: 'Lunch yesterday',
            dueDate: null,
            reminderOffsets: [],
            outstanding: 0,
            createdAt: getRandomDateRecent(),
            updatedAt: getRandomDateRecent(),
            creatorProfile: friend,
            counterpartyProfile: DEMO_PROFILE,
        });
    }

    return loans;
};

export const DEMO_SHARED_LOANS = generateSharedLoans();

// --- CHAT ---
const generateChatData = () => {
    const threads: ChatThread[] = [];
    const messages: ChatMessage[] = [];

    // Create threads for 25 out of 30 friends
    for (let i = 0; i < 25; i++) {
        const friend = DEMO_FRIENDS_PROFILES[i];
        const lastMessageAt = getRandomDateRecent();

        const thread: ChatThread = {
            id: generateId(),
            userA: DEMO_USER.id,
            userB: friend.id,
            lastMessageAt: lastMessageAt,
            createdAt: oneYearAgo.toISOString(),
            peerProfile: friend,
        };
        threads.push(thread);

        // Add 2-5 messages per thread
        const numMessages = Math.floor(Math.random() * 4) + 2;
        let msgTime = new Date(lastMessageAt).getTime() - (numMessages * 3600000); // Start hours ago

        for (let j = 0; j < numMessages; j++) {
            const isSender = Math.random() > 0.5;
            msgTime += Math.floor(Math.random() * 1800000); // Add random minutes

            messages.push({
                id: generateId(),
                threadId: thread.id,
                senderId: isSender ? DEMO_USER.id : friend.id,
                body: ['Hey!', 'Done.', 'Can you send it?', 'Thanks!', 'Got it, let me check.', '💸 Sent!'][Math.floor(Math.random() * 6)],
                createdAt: new Date(msgTime).toISOString(),
            });
        }
    }

    // Ensure the last message in the thread matches the generated lastMessageAt exactly for the last message added
    threads.forEach(t => {
        const threadMsgs = messages.filter(m => m.threadId === t.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        if (threadMsgs.length > 0) {
            t.lastMessageAt = threadMsgs[threadMsgs.length - 1].createdAt;
        }
    });

    return { threads: threads.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()), messages };
};

const chatData = generateChatData();
export const DEMO_CHAT_THREADS = chatData.threads;
export const DEMO_CHAT_MESSAGES = chatData.messages;

export const DEMO_NOTIFICATIONS: AppNotification[] = [
    {
        id: generateId(),
        userId: DEMO_USER.id,
        type: 'loan_request',
        title: 'New Loan Request',
        body: `${DEMO_FRIENDS_PROFILES[16].fullName} requested 50.00 for Lunch yesterday`,
        data: null,
        isRead: false,
        createdAt: getRandomDateRecent(),
        metadata: { loanId: DEMO_SHARED_LOANS[15]?.id }, // Assuming index 15 corresponds to the pending received
        actions: null,
    },
    {
        id: generateId(),
        userId: DEMO_USER.id,
        type: 'loan_request',
        title: 'New Loan Request',
        body: `${DEMO_FRIENDS_PROFILES[17].fullName} requested 25.00 for Coffee`,
        data: null,
        isRead: false,
        createdAt: getRandomDateRecent(),
        metadata: { loanId: DEMO_SHARED_LOANS[16]?.id },
        actions: null,
    },
    ...DEMO_FRIENDS_PROFILES.slice(25, 28).map(friend => ({
        id: generateId(),
        userId: DEMO_USER.id,
        type: 'connection_accepted' as const,
        title: 'Connection Accepted',
        body: `${friend.fullName} accepted your connection request`,
        data: null,
        isRead: true,
        createdAt: getRandomDateWithinYear(),
        metadata: null,
        actions: null,
    }))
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
