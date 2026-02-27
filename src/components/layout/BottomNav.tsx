import { Wallet, ShoppingBag, BarChart3, Settings, Users } from 'lucide-react';
import { TabType } from '@/types/expense';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { isFeatureEnabled } from '@/lib/featureFlags';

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
  ...(isFeatureEnabled('shared_network_chat_v1') ? [{ id: 'network' as TabType, label: 'Network', icon: Users }] : []),
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNav = ({ activeTab, onTabChange, isHidden = false, hasFAB = false }: BottomNavProps) => {
  return (
    <AnimatePresence>
      {!isHidden && (
        <motion.nav
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={cn(
            "fixed bottom-6 h-20 bg-[#0D3E36] rounded-[2.5rem] shadow-2xl z-50 flex items-center justify-between px-6 border border-[#FFFFFF]/10",
            hasFAB
              ? "left-6 right-[7.5rem] md:left-1/2 md:-translate-x-[60px] md:w-[20rem]" // With FAB: leave space on right
              : "left-6 right-6 md:left-1/2 md:-translate-x-1/2 md:w-[24rem]" // No FAB: expanded width
          )}
          role="navigation"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className="relative p-2 w-16 h-12 flex items-center justify-center transition-smooth"
                aria-label={`Navigate to ${item.label}`}
                aria-current={isActive ? 'page' : undefined}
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
                    scale: isActive ? 1.1 : 1,
                    color: isActive ? "#FFFFFF" : "#88E2C8"
                  }}
                  className={cn(
                    "relative z-10 flex flex-col items-center justify-center transition-colors duration-300",
                    isActive ? "text-white" : "text-[#88E2C8]/50 hover:text-[#88E2C8]"
                  )}
                >
                  <Icon className={cn("w-7 h-7")} strokeWidth={isActive ? 2.5 : 2} />
                </motion.div>
              </button>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
};
