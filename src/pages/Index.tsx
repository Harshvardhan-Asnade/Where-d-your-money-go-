import { useState } from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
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
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  const handleProfileClick = () => {
    setActiveTab('settings');
  };

  // FAB is only visible on expenses page
  const hasFAB = activeTab === 'expenses';

  return (
    <div className="min-h-screen bg-background md:max-w-md md:mx-auto md:border-x md:border-border md:shadow-2xl relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.2, ease: 'easeInOut' }}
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

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isHidden={isModalOpen}
        hasFAB={hasFAB}
      />
    </div>
  );
};

export default Index;
