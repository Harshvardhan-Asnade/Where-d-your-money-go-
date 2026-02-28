import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import { PersonsPage } from "./pages/PersonsPage";
import { PersonDetailPage } from "./pages/PersonDetailPage";
import AuthProvider, { useAuth } from "./context/AuthContext";
import LanguageProvider from "./context/LanguageContext";
import CurrencyProvider from "./context/CurrencyContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Logo } from "./components/ui/Logo";
import { PWAUpdatePrompt } from "./components/pwa/PWAUpdatePrompt";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data stays fresh for 30s, cached for 5min
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      // Retry once, but skip retry for client-side 4xx errors (not transient)
      retry: (failureCount, error) => {
        const status = (error as { status?: number })?.status;
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
      throwOnError: false,
    },
    mutations: {
      throwOnError: false,
    },
  },
});

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading, isDemo, signOut } = useAuth();
  const [showDemoBanner, setShowDemoBanner] = useState(true);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background space-y-6">
        <div className="animate-pulse flex flex-col items-center">
          <Logo width={80} height={80} className="mb-4" />
          <div className="flex items-center gap-2 text-primary font-medium tracking-wide">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <>
      {isDemo && showDemoBanner && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-secondary/90 backdrop-blur-md text-secondary-foreground px-4 py-2 flex items-center justify-between text-sm shadow-md transition-all">
          <div className="flex items-center gap-2 mx-auto">
            <span>🚀</span>
            <span className="font-medium">You are in Demo Mode.</span>
            <button onClick={signOut} className="font-bold underline hover:text-primary transition-colors">Sign up</button> to save your data.
          </div>
          <button onClick={() => setShowDemoBanner(false)} className="p-1 hover:bg-black/10 rounded-full absolute right-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      )}
      <div className={isDemo && showDemoBanner ? "pt-10" : ""}>
        {children}
      </div>
    </>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Index />
        </ProtectedRoute>
      } />
      <Route path="/persons" element={
        <ProtectedRoute>
          <PersonsPage />
        </ProtectedRoute>
      } />
      <Route path="/persons/:personName" element={
        <ProtectedRoute>
          <PersonDetailPage />
        </ProtectedRoute>
      } />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <TooltipProvider>
        <AuthProvider>
          <LanguageProvider>
            <CurrencyProvider>
              <PWAUpdatePrompt />
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </CurrencyProvider>
          </LanguageProvider>
        </AuthProvider>
      </TooltipProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;
