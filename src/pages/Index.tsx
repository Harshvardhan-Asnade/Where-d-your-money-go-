import { useState } from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
import { ExpensesPage } from '@/pages/ExpensesPage';
import { BucketsPage } from '@/pages/BucketsPage';
import { TrendsPage } from '@/pages/TrendsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TabType } from '@/types/expense';

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabType>('expenses');

  return (
    <div className="min-h-screen bg-background md:max-w-md md:mx-auto md:border-x md:border-border md:shadow-2xl relative">
      {activeTab === 'expenses' && <ExpensesPage />}
      {activeTab === 'buckets' && <BucketsPage />}
      {activeTab === 'trends' && <TrendsPage />}
      {activeTab === 'settings' && <SettingsPage />}

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
