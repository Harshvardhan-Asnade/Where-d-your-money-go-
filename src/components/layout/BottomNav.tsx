import { Wallet, ShoppingBag, BarChart3, Settings, Users, Activity } from 'lucide-react';
import { TabType } from '@/types/expense';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { isFeatureEnabled } from '@/lib/featureFlags';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  isHidden?: boolean;
  hasFAB?: boolean; // Whether the FAB is visible on current page
}

const navItems: { id: TabType; label: string; icon: typeof Wallet }[] = [
  { id: 'expenses', label: 'Home', icon: Wallet },
  { id: 'buckets', label: 'Buckets', icon: ShoppingBag },
  { id: 'trends', label: 'Trends', icon: BarChart3 },
  { id: 'timeline', label: 'Timeline', icon: Activity },
  ...(isFeatureEnabled('shared_network_chat_v1') ? [{ id: 'network' as TabType, label: 'Network', icon: Users }] : []),
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNav = ({ activeTab, onTabChange, isHidden = false, hasFAB = false }: BottomNavProps) => {
  const networkEnabled = isFeatureEnabled('shared_network_chat_v1');

  // Fetch unread chat count for the network badge
  const { data: threads } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: api.listChatThreads,
    enabled: networkEnabled,
    refetchInterval: 30000,
  });

  const unreadChatCount = (threads || []).reduce((sum, t) => sum + (t.unreadCount || 0), 0);

  return (
    <AnimatePresence>
      {!isHidden && (
        <motion.nav
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={cn(
            "fixed h-20 bg-[#0D3E36] rounded-[2.5rem] shadow-2xl z-40 flex items-center justify-evenly px-2 sm:px-4 border border-[#FFFFFF]/10 lg:hidden",
            hasFAB
              ? "left-4 right-[6.5rem] sm:left-6 sm:right-[7.5rem] md:left-1/2 md:-translate-x-[60px] md:w-[22rem]" // With FAB
              : "left-4 right-4 sm:left-6 sm:right-6 md:left-1/2 md:-translate-x-1/2 md:w-[26rem]" // No FAB
          )}
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
          role="navigation"
          aria-label="Main navigation"
          data-testid="bottom-nav"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className="relative p-1 sm:p-2 flex-1 h-16 flex flex-col items-center justify-center transition-smooth gap-1 outline-none focus:outline-none [-webkit-tap-highlight-color:transparent] min-w-0"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                role="tab"
                aria-selected={isActive}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-[#88E2C8]/20 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <motion.div
                  animate={{
                    scale: isActive ? 1.05 : 1,
                    color: isActive ? "#FFFFFF" : "#88E2C8"
                  }}
                  className={cn(
                    "relative z-10 flex flex-col items-center justify-center gap-0.5 transition-colors duration-300",
                    isActive ? "text-white" : "text-[#88E2C8]/50 hover:text-[#88E2C8]"
                  )}
                >
                  <div className="relative">
                    <Icon className={cn("w-6 h-6", isActive && "-mt-1")} strokeWidth={isActive ? 2.5 : 2} />
                    {item.id === 'network' && unreadChatCount > 0 && (
                      <div className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center border border-[#0D3E36]">
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-semibold leading-none opacity-100 truncate w-full text-center px-0.5">
                    {item.label}
                  </span>
                </motion.div>
              </button>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
};
