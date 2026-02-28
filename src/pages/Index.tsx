import { useEffect, useMemo, useState } from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { ExpensesPage } from '@/pages/ExpensesPage';
import { BucketsPage } from '@/pages/BucketsPage';
import { TrendsPage } from '@/pages/TrendsPage';
import { NetworkPage } from '@/pages/NetworkPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TimelinePage } from '@/pages/TimelinePage';
import { TabType } from '@/types/expense';
import { AnimatePresence, motion } from 'framer-motion';
import { useRealtimeSubscriptions, useRefreshOnFocus } from '@/hooks/useRealtimeSubscriptions';
import { isFeatureEnabled } from '@/lib/featureFlags';

const ACTIVE_TAB_STORAGE_KEY = 'wdmyg-active-tab';

const getStoredTab = (availableTabs: TabType[]): TabType => {
  if (typeof window === 'undefined') return availableTabs[0];
  const raw = window.localStorage.getItem(ACTIVE_TAB_STORAGE_KEY) as TabType | null;
  if (raw && availableTabs.includes(raw)) return raw;
  return availableTabs[0];
};

const Index = () => {
  const networkEnabled = isFeatureEnabled('shared_network_chat_v1');
  const availableTabs = useMemo<TabType[]>(
    () => ['expenses', 'buckets', 'trends', 'timeline', ...(networkEnabled ? ['network' as TabType] : []), 'settings'],
    [networkEnabled],
  );
  const [activeTab, setActiveTab] = useState<TabType>(() => getStoredTab(availableTabs));
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Realtime subscriptions for notifications, invites, loans, chat
  useRealtimeSubscriptions();
  useRefreshOnFocus();

  useEffect(() => {
    if (!availableTabs.includes(activeTab)) {
      setActiveTab(availableTabs[0]);
    }
  }, [activeTab, availableTabs]);

  useEffect(() => {
    window.localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isModalOpen) return;

      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const currentIndex = availableTabs.indexOf(activeTab);
      if (currentIndex < 0) return;

      if (event.altKey && event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveTab(availableTabs[(currentIndex + 1) % availableTabs.length]);
      }

      if (event.altKey && event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveTab(availableTabs[(currentIndex - 1 + availableTabs.length) % availableTabs.length]);
      }

      if ((event.ctrlKey || event.metaKey) && /^[1-5]$/.test(event.key)) {
        const nextIndex = Number(event.key) - 1;
        if (nextIndex < availableTabs.length) {
          event.preventDefault();
          setActiveTab(availableTabs[nextIndex]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, availableTabs, isModalOpen]);

  const pageVariants = {
    initial: { opacity: 0, scale: 0.99 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.99 }
  };

  const handleProfileClick = () => {
    setActiveTab('settings');
  };

  const handleTabChange = (tab: TabType) => {
    if (!availableTabs.includes(tab)) return;
    setActiveTab(tab);
  };

  // FAB is only visible on expenses page
  const hasFAB = activeTab === 'expenses';

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row lg:max-w-screen-2xl lg:mx-auto relative">
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <main className="flex-1 min-h-screen relative md:max-w-md md:mx-auto lg:max-w-none lg:mx-0 md:border-x md:border-border md:shadow-2xl lg:border-none lg:shadow-none bg-card lg:bg-background overflow-x-hidden">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="min-h-[calc(100vh-6rem)] w-full"
          >
            {activeTab === 'expenses' && (
              <ExpensesPage
                onProfileClick={handleProfileClick}
                onModalStateChange={setIsModalOpen}
                onAnalyticsClick={() => setActiveTab('trends')}
              />
            )}
            {activeTab === 'buckets' && <BucketsPage onModalStateChange={setIsModalOpen} />}
            {activeTab === 'trends' && <TrendsPage onModalStateChange={setIsModalOpen} />}
            {activeTab === 'timeline' && <TimelinePage onModalStateChange={setIsModalOpen} />}
            {activeTab === 'network' && <NetworkPage onModalStateChange={setIsModalOpen} />}
            {activeTab === 'settings' && <SettingsPage onModalStateChange={setIsModalOpen} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="lg:hidden">
        <BottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          isHidden={isModalOpen}
          hasFAB={hasFAB}
        />
      </div>
    </div>
  );
};

export default Index;
