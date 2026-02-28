import { Wallet, ShoppingBag, BarChart3, Settings, Users, LogOut, Activity } from 'lucide-react';
import { TabType } from '@/types/expense';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { isFeatureEnabled } from '@/lib/featureFlags';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';

interface SidebarProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
}

const navItems: { id: TabType; label: string; icon: typeof Wallet }[] = [
    { id: 'expenses', label: 'Home', icon: Wallet },
    { id: 'buckets', label: 'Buckets', icon: ShoppingBag },
    { id: 'trends', label: 'Trends', icon: BarChart3 },
    { id: 'timeline', label: 'Timeline', icon: Activity },
    ...(isFeatureEnabled('shared_network_chat_v1') ? [{ id: 'network' as TabType, label: 'Network', icon: Users }] : []),
    { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar = ({ activeTab, onTabChange }: SidebarProps) => {
    const { signOut, profilePhoto, displayName, username } = useAuth();
    const avatarUrl = profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username || 'default'}`;

    return (
        <aside className="hidden lg:flex flex-col w-72 bg-card border-r border-border h-screen sticky top-0 p-6">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-12 px-2">
                <Logo width={36} height={36} className="text-primary" />
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70 tracking-tight">
                    WhereDidMyMoneyGo
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative",
                                isActive
                                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive && "stroke-[2.5px]")} />
                            <span className="font-semibold">{item.label}</span>

                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active-indicator"
                                    className="absolute left-0 w-1 h-6 bg-primary-foreground rounded-r-full"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* User & Sign Out */}
            <div className="mt-auto space-y-4">
                <div className="flex items-center gap-3 px-2 py-3 bg-muted/40 rounded-2xl border border-border/50">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-background shadow-sm shrink-0">
                        <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{displayName || 'User'}</p>
                        <p className="text-xs text-muted-foreground truncate">@{username}</p>
                    </div>
                </div>

                <button
                    onClick={signOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-destructive hover:bg-destructive/10 transition-colors group"
                >
                    <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <span className="font-semibold">Sign Out</span>
                </button>
            </div>
        </aside>
    );
};
