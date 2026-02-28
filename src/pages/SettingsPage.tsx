import {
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
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CategoryManagementModal } from '@/components/settings/CategoryManagementModal';
import { api } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getErrorMessage } from '@/lib/errors';
import { ConfirmActionDialog } from '@/components/page/ConfirmActionDialog';
import { PageHeader } from '@/components/page/PageHeader';

interface SettingsPageProps {
  onModalStateChange?: (isOpen: boolean) => void;
}

export const SettingsPage = ({ onModalStateChange }: SettingsPageProps = {}) => {
  const [dailyReminders, setDailyReminders] = useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const { signOut, user, profilePhoto, displayName, username } = useAuth();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency, availableCurrencies } = useCurrency();

  // We can leave this if we need it for other things, but for export we'll fetch on demand.
  // Not strictly needed in SettingsPage except maybe for displaying a count, 
  // but let's keep it as is.

  useEffect(() => {
    const hasModalOpen = isCategoryModalOpen || isDeleteDialogOpen || isSignOutDialogOpen;
    onModalStateChange?.(hasModalOpen);
    return () => onModalStateChange?.(false);
  }, [isCategoryModalOpen, isDeleteDialogOpen, isSignOutDialogOpen, onModalStateChange]);

  const handleExportData = async () => {
    try {
      toast.info('Preparing export...');
      const allTransactions = await api.getTransactions();

      if (allTransactions.length === 0) {
        toast.error('No transactions to export');
        return;
      }

      // Create CSV content
      const headers = ['Date', 'Title', 'Category', 'Amount', 'Type', 'Person'];
      const csvContent = [
        headers.join(','),
        ...allTransactions.map(t => [
          t.date,
          `"${t.title.replace(/"/g, '""')}"`, // escape quotes in title
          `"${t.category}"`,
          t.amount,
          t.type,
          t.person ? `"${t.person}"` : ''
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
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to export data'));
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/auth');
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Error signing out'));
    }
  };

  const handleDeleteAccount = async () => {
    if (isDeletingAccount) return;
    setIsDeletingAccount(true);
    try {
      await api.deleteAllUserData();
      await signOut();
      toast.success("Account data deleted and signed out.");
      navigate('/auth');
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Failed to delete account data'));
    } finally {
      setIsDeletingAccount(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleReminderToggle = async (checked: boolean) => {
    setDailyReminders(checked);
    if (checked) {
      if (!("Notification" in window)) {
        toast.error("This browser does not support desktop notification");
        return;
      }

      let permission = Notification.permission;
      if (permission !== "granted") {
        permission = await Notification.requestPermission();
      }

      if (permission === "granted") {
        toast.success("Reminders enabled! We'll notify you daily.");
        new Notification("Reminder Enabled", { body: "We will remind you to track your expenses!" });
      } else {
        toast.error("Permission denied for notifications");
        setDailyReminders(false);
      }
    }
  }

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
    <div className="app-page-shell app-safe-bottom">
      <PageHeader
        title={t('settings')}
        subtitle="Manage account, preferences, and data"
        icon={<User className="w-6 h-6 text-primary" />}
      />

      {/* Profile Section */}
      <div className="app-page-content pt-6 lg:max-w-4xl lg:mx-auto lg:w-full">
        <div className="bg-gradient-to-br from-primary/10 via-secondary/20 to-primary/10 rounded-[2rem] p-6 elevation-1 hover:elevation-2 transition-smooth">
          <div className="flex items-center gap-4">
            {/* Avatar with Google photo or fallback */}
            <div className="relative">
              {profilePhoto ? (
                <div className="w-16 h-16 rounded-full overflow-hidden shadow-md border-2 border-background">
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  {getUserInitials()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-card shadow-sm"></div>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="text-xl font-bold text-foreground tracking-tight">
                {displayName || username || user?.email?.split('@')[0] || 'User'}
              </h2>
              {username && (
                <p className="text-sm font-semibold text-primary/90">@{username}</p>
              )}
              <p className="text-sm text-muted-foreground mt-0.5">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div className="px-4 mb-6 lg:max-w-4xl lg:mx-auto">
        <h3 className="text-sm font-semibold text-primary tracking-wide mb-3 px-2">
          {t('account')}
        </h3>
        <div className="bg-card rounded-[1.5rem] elevation-1 border border-border/40 overflow-hidden">
          <div className="flex items-center px-5 py-4 state-layer interactive-card relative cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mr-4">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">{t('email')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="px-4 mb-6 lg:max-w-4xl lg:mx-auto">
        <h3 className="text-sm font-semibold text-primary tracking-wide mb-3 px-2">
          Preferences
        </h3>
        <div className="bg-card rounded-[1.5rem] elevation-1 border border-border/40 overflow-hidden flex flex-col">

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center mr-4">
                  <Globe className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-sm">{t('language')}</p>
                  <p className="text-xs text-muted-foreground">{language === 'en' ? 'English' : 'Hindi'}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setLanguage('en')}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('hi')}>Hindi (हिंदी)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>


          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center mr-4">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-sm">{t('currency')}</p>
                  <p className="text-xs text-muted-foreground">{currency.code} ({currency.symbol})</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {Object.values(availableCurrencies).map((curr) => (
                <DropdownMenuItem key={curr.code} onClick={() => setCurrency(curr.code)}>
                  {curr.code} ({curr.symbol})
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>


          <div className="flex items-center px-5 py-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mr-4">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <span className="flex-1 font-semibold text-sm">{t('daily_reminders')}</span>
            <Switch checked={dailyReminders} onCheckedChange={handleReminderToggle} />
          </div>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="px-4 mb-6 lg:max-w-4xl lg:mx-auto">
        <h3 className="text-sm font-semibold text-primary tracking-wide mb-3 px-2">
          Data Management
        </h3>
        <div className="bg-card rounded-[1.5rem] elevation-1 border border-border/40 overflow-hidden flex flex-col">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center mr-4">
              <FolderOpen className="w-5 h-5 text-orange-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">{t('manage_categories')}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={handleExportData}
            className="w-full flex items-center px-5 py-4 state-layer interactive-card relative text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mr-4">
              <Download className="w-5 h-5 text-blue-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">{t('export_data')}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* About App Section */}
      <div className="px-4 mb-6 lg:max-w-4xl lg:mx-auto">
        <h3 className="text-sm font-semibold text-primary tracking-wide mb-3 px-2">
          Support & About
        </h3>
        <div className="bg-card rounded-[1.5rem] elevation-1 border border-border/40 overflow-hidden flex flex-col">
          {/* Privacy Policy REMOVED as requested */}

          <button
            onClick={() => toast.info("Developed by Harshvardhan Asnade")}
            className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center mr-4">
              <Info className="w-5 h-5 text-teal-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">{t('about_app')}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("Designed & Developed by Harshvardhan Asnade", { description: "Using Supabase, React, and Tailwind." })}
            className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center mr-4">
              <Shield className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">Credits</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => toast.info("Q: Is my data safe?\nA: Yes, stored securely on Supabase.\n\nQ: Can I export?\nA: Yes, use the Export Data button.", { duration: 5000 })}
            className="w-full flex items-center px-5 py-4 state-layer interactive-card relative text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center mr-4">
              <HelpCircle className="w-5 h-5 text-pink-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">{t('faq')}</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Actions Section */}
      <div className="px-4 mb-6 lg:max-w-4xl lg:mx-auto">
        <h3 className="text-sm font-semibold text-primary tracking-wide mb-3 px-2">
          {t('actions')}
        </h3>
        <div className="bg-card rounded-[1.5rem] elevation-1 border border-border/40 overflow-hidden flex flex-col">
          <button
            onClick={() => setIsSignOutDialogOpen(true)}
            className="w-full flex items-center px-5 py-4 border-b border-border/50 state-layer interactive-card relative text-left hover:bg-slate-500/5"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center mr-4">
              <LogOut className="w-5 h-5 text-slate-600" />
            </div>
            <span className="flex-1 text-left font-semibold text-sm">{t('sign_out')}</span>
          </button>

          <button
            onClick={() => setIsDeleteDialogOpen(true)}
            className="w-full flex items-center px-5 py-4 transition-colors relative text-left hover:bg-destructive/10"
          >
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center mr-4 shrink-0">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1 text-left">
              <span className="font-medium text-sm text-destructive block">{t('delete_account')}</span>
              <span className="text-xs text-destructive/70">All account data will be permanently removed.</span>
            </div>
          </button>
        </div>
      </div>

      {/* Category Management Modal */}
      <CategoryManagementModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      <ConfirmActionDialog
        open={isSignOutDialogOpen}
        onOpenChange={setIsSignOutDialogOpen}
        title="Sign Out"
        description="Are you sure you want to log out of your account on this device?"
        confirmLabel="Sign out"
        onConfirm={handleSignOut}
      />

      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete account data?"
        description="This will permanently remove your transactions, categories, goals, budgets, and network data."
        confirmLabel={isDeletingAccount ? 'Deleting...' : 'Delete account'}
        onConfirm={handleDeleteAccount}
        destructive
      />
    </div>
  );
};
