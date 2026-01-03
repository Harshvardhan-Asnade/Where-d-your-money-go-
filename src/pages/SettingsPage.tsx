import {
  ArrowLeft,
  Mail,
  Download,
  Globe,
  FolderOpen,
  DollarSign,
  Bell,
  Shield,
  Info,
  HelpCircle,
  LogOut,
  Trash2,
  ChevronRight,
  User,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CategoryManagementModal } from '@/components/settings/CategoryManagementModal';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const SettingsPage = () => {
  const [dailyReminders, setDailyReminders] = useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const { signOut, user, profilePhoto, displayName } = useAuth();
  const navigate = useNavigate();

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: api.getTransactions,
  });

  const handleExportData = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export');
      return;
    }

    // Create CSV content
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Type', 'Person'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        `"${t.title}"`,
        t.category,
        t.amount,
        t.type,
        t.person || ''
      ].join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Transactions exported successfully!');
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/auth');
    } catch (error: any) {
      toast.error('Error signing out');
    }
  };

  // Get user's initials for avatar fallback
  const getUserInitials = () => {
    if (displayName) {
      return displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (!user?.email) return 'U';
    const email = user.email;
    return email.charAt(0).toUpperCase();
  };

  // Fallback avatar if no Google photo
  const avatarUrl = profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-card px-4 py-3 flex items-center gap-4 card-shadow sticky top-0 z-10">
        <button
          className="p-2 rounded-full hover:bg-muted/50 transition-all active:scale-95"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      {/* Profile Section */}
      <div className="p-6">
        <div className="bg-gradient-to-br from-primary/10 via-secondary/20 to-primary/10 rounded-3xl p-6 card-shadow-hover">
          <div className="flex items-center gap-4">
            {/* Avatar with Google photo or fallback */}
            <div className="relative">
              {profilePhoto ? (
                <div className="w-16 h-16 rounded-full overflow-hidden card-shadow border-2 border-white">
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold card-shadow">
                  {getUserInitials()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-card"></div>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">
                {displayName || user?.email?.split('@')[0] || 'User'}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
          Account
        </h3>
        <div className="bg-card rounded-2xl card-shadow overflow-hidden">
          <div className="flex items-center px-5 py-4 hover:bg-muted/30 transition-all cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mr-4">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Email</p>
              <p className="text-xs text-muted-foreground">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Data & Preferences Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
          Preferences
        </h3>
        <div className="bg-card rounded-2xl card-shadow overflow-hidden">
          <button
            onClick={handleExportData}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mr-4">
              <Download className="w-5 h-5 text-blue-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">Export Data</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("Multi-language support coming soon!")}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center mr-4">
              <Globe className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-sm">Language</p>
              <p className="text-xs text-muted-foreground">English</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center mr-4">
              <FolderOpen className="w-5 h-5 text-orange-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">Manage Categories</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("Multi-currency support coming soon!")}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center mr-4">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-sm">Currency</p>
              <p className="text-xs text-muted-foreground">₹ INR</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <div className="flex items-center px-5 py-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mr-4">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <span className="flex-1 font-medium text-sm">Daily Reminders</span>
            <Switch checked={dailyReminders} onCheckedChange={setDailyReminders} />
          </div>
        </div>
      </div>

      {/* About App Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
          About
        </h3>
        <div className="bg-card rounded-2xl card-shadow overflow-hidden">
          <button
            onClick={() => toast.info("Privacy Policy: Your data is stored securely on Supabase.")}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center mr-4">
              <Shield className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">Privacy Policy</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("Where Did My Money Go v1.0.0")}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center mr-4">
              <Info className="w-5 h-5 text-teal-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">About App</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("FAQ section needs to be implemented.")}
            className="w-full flex items-center px-5 py-4 hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center mr-4">
              <HelpCircle className="w-5 h-5 text-pink-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">FAQ</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Actions Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
          Actions
        </h3>
        <div className="bg-card rounded-2xl card-shadow overflow-hidden">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center px-5 py-4 border-b border-border hover:bg-muted/30 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center mr-4">
              <LogOut className="w-5 h-5 text-slate-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm">Sign Out</span>
          </button>

          <button
            onClick={() => toast.error("Account deletion is disabled in this demo.", { duration: 3000 })}
            className="w-full flex items-center px-5 py-4 hover:bg-destructive/10 transition-all active:scale-[0.99]"
          >
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center mr-4">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <span className="flex-1 text-left font-medium text-sm text-destructive">Delete Account</span>
          </button>
        </div>
      </div>

      {/* Category Management Modal */}
      <CategoryManagementModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />
    </div>
  );
};
