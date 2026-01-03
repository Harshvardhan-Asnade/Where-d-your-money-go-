import {
  ArrowLeft,
  Mail,
  Crown,
  Mic,
  Download,
  Globe,
  FolderOpen,
  DollarSign,
  Bell,
  Gift,
  Shield,
  Info,
  HelpCircle,
  LogOut,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export const SettingsPage = () => {
  const [dailyReminders, setDailyReminders] = useState(true);
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/auth');
    } catch (error: any) {
      toast.error('Error signing out');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-card px-4 py-4 flex items-center gap-4">
        <button className="p-1" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      {/* Pro Banner */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-amber-600/80 to-amber-500/80 rounded-2xl p-6 text-primary-foreground">
          <Crown className="w-10 h-10 mb-2" />
          <h2 className="text-xl font-bold">Say Pro Unlimited</h2>
          <p className="opacity-90">Unlimited voice notes. Flexible and forever.</p>
        </div>
      </div>

      {/* Account Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Account
        </h3>
        <div className="bg-card rounded-xl card-shadow overflow-hidden">
          <div className="flex items-center px-4 py-4 border-b border-border">
            <Mail className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1">Email</span>
            <span className="text-muted-foreground text-sm">{user?.email || 'user@example.com'}</span>
          </div>
          <div className="flex items-center px-4 py-4 border-b border-border">
            <Crown className="w-5 h-5 text-warning mr-3" />
            <span className="flex-1">Plan</span>
            <span className="text-muted-foreground text-sm">Pro</span>
          </div>
          <div className="flex items-center px-4 py-4">
            <Mic className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1">Voice Records Left</span>
            <span className="text-muted-foreground text-sm">∞</span>
          </div>
        </div>
      </div>

      {/* Data & Preferences Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Data & Preferences
        </h3>
        <div className="bg-card rounded-xl card-shadow overflow-hidden">
          <button
            onClick={() => toast.info("Exporting data feature coming soon!")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <Download className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Export Data</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => toast.info("Multi-language support coming soon!")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <Globe className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Language</span>
            <span className="text-muted-foreground text-sm mr-2">English</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => toast.info("Category management coming soon!")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <FolderOpen className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Manage Categories</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => toast.info("Multi-currency support coming soon!")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <DollarSign className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Currency</span>
            <span className="text-muted-foreground text-sm mr-2">₹ INR</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex items-center px-4 py-4 border-b border-border">
            <Bell className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1">Daily Reminders</span>
            <Switch checked={dailyReminders} onCheckedChange={setDailyReminders} />
          </div>
          <button
            onClick={() => toast.info("Check back at the end of 2026!")}
            className="w-full flex items-center px-4 py-4 hover:bg-muted/50 transition-colors"
          >
            <Gift className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">2026 Wrapped</span>
            <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full mr-2">
              NEW
            </span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* About App Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          About App
        </h3>
        <div className="bg-card rounded-xl card-shadow overflow-hidden">
          <button
            onClick={() => toast.info("Privacy Policy: Your data is stored securely on Supabase.")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <Shield className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Privacy Policy</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => toast.info("Where Did My Money Go v1.0.0")}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <Info className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">About App</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => toast.info("FAQ section needs to be implemented.")}
            className="w-full flex items-center px-4 py-4 hover:bg-muted/50 transition-colors"
          >
            <HelpCircle className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">FAQ</span>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Actions Section */}
      <div className="px-4 mb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Actions
        </h3>
        <div className="bg-card rounded-xl card-shadow overflow-hidden">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center px-4 py-4 border-b border-border hover:bg-muted/50 transition-colors"
          >
            <LogOut className="w-5 h-5 text-muted-foreground mr-3" />
            <span className="flex-1 text-left">Sign Out</span>
          </button>
          <button
            onClick={() => toast.error("Account deletion is disabled in this demo.", { duration: 3000 })}
            className="w-full flex items-center px-4 py-4 text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-5 h-5 mr-3" />
            <span className="flex-1 text-left">Delete Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
