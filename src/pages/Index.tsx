import { useState } from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { ExpensesPage } from '@/pages/ExpensesPage';
import { BucketsPage } from '@/pages/BucketsPage';
import { TrendsPage } from '@/pages/TrendsPage';
import { NetworkPage } from '@/pages/NetworkPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TabType } from '@/types/expense';
import { AnimatePresence, motion } from 'framer-motion';
import { useRealtimeSubscriptions, useRefreshOnFocus } from '@/hooks/useRealtimeSubscriptions';

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabType>('expenses');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Realtime subscriptions for notifications, invites, loans, chat
  useRealtimeSubscriptions();
  useRefreshOnFocus();

  const pageVariants = {
    initial: { opacity: 0, y: 15, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -15, scale: 0.98 }
  };

  const handleProfileClick = () => {
    setActiveTab('settings');
  };

  // FAB is only visible on expenses page
  const hasFAB = activeTab === 'expenses';

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row lg:max-w-screen-2xl lg:mx-auto relative">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="flex-1 min-h-screen relative md:max-w-md md:mx-auto lg:max-w-none lg:mx-0 md:border-x md:border-border md:shadow-2xl lg:border-none lg:shadow-none bg-card lg:bg-background overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }} // M3 Emphasized Decelerate
          >
            {activeTab === 'expenses' && (
              <ExpensesPage
                onProfileClick={handleProfileClick}
                onModalStateChange={setIsModalOpen}
                onAnalyticsClick={() => setActiveTab('trends')}
              />
            )}
            {activeTab === 'buckets' && <BucketsPage />}
            {activeTab === 'trends' && <TrendsPage />}
            {activeTab === 'network' && <NetworkPage />}
            {activeTab === 'settings' && <SettingsPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="lg:hidden">
        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isHidden={isModalOpen}
          hasFAB={hasFAB}
        />
      </div>
    </div>
  );
};

export default Index;
