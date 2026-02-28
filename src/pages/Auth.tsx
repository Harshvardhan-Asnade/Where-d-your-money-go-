
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight, CheckCircle2, AtSign, Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

import { IS_DEMO_MODE_KEY } from "@/lib/demoApi";
import { PWAInstallGuide } from "@/components/pwa/PWAInstallGuide";
import { getErrorMessage } from "@/lib/errors";
import { InlineError } from "@/components/page/InlineError";

// Username validation: 3-20 chars, lowercase letters, numbers, underscores only
const validateUsername = (value: string): string | null => {
    if (value.length < 3) return "Username must be at least 3 characters";
    if (value.length > 20) return "Username must be at most 20 characters";
    if (!/^[a-z0-9_]+$/.test(value)) return "Only lowercase letters, numbers, and underscores";
    return null;
};

export default function Auth() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [usernameError, setUsernameError] = useState<string | null>(null);
    const [authError, setAuthError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const emailRef = useRef<HTMLInputElement | null>(null);
    const nameRef = useRef<HTMLInputElement | null>(null);
    const passwordRef = useRef<HTMLInputElement | null>(null);
    const usernameRef = useRef<HTMLInputElement | null>(null);

    const validateEmail = (value: string) => {
        if (!value) return null;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
        return null;
    };
    const [emailError, setEmailError] = useState<string | null>(null);

    const getPasswordStrength = (pass: string) => {
        let score = 0;
        if (!pass) return { score: 0, label: "", color: "bg-muted" };
        if (pass.length > 5) score += 1;
        if (pass.length > 8) score += 1;
        if (/[A-Z]/.test(pass)) score += 1;
        if (/[0-9]/.test(pass)) score += 1;
        if (/[^A-Za-z0-9]/.test(pass)) score += 1;

        if (score < 2) return { score, label: "Weak", color: "bg-red-500" };
        if (score < 4) return { score, label: "Good", color: "bg-yellow-500" };
        return { score, label: "Strong", color: "bg-green-500" };
    };

    const handleUsernameChange = (value: string) => {
        const cleaned = value.toLowerCase().replace(/[^a-z0-9_]/g, "");
        setUsername(cleaned);
        setAuthError(null);
        if (cleaned.length > 0) {
            setUsernameError(validateUsername(cleaned));
        } else {
            setUsernameError(null);
        }
    };

    const handleEmailChange = (value: string) => {
        setEmail(value);
        setAuthError(null);
        if (value.length > 0) {
            setEmailError(validateEmail(value));
        } else {
            setEmailError(null);
        }
    };

    useEffect(() => {
        setAuthError(null);
        const timer = window.setTimeout(() => {
            if (isSignUp) {
                nameRef.current?.focus();
            } else {
                emailRef.current?.focus();
            }
        }, 120);
        return () => window.clearTimeout(timer);
    }, [isSignUp]);

    const handleDemo = () => {
        localStorage.setItem(IS_DEMO_MODE_KEY, 'true');
        toast.success('Welcome to Demo Mode! Explore the app freely.');
        // Force reload so AuthContext picks up the change
        window.location.href = '/';
    };

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthError(null);
        setIsLoading(true);

        try {
            if (isSignUp) {
                // Validate username before submitting
                const uErr = validateUsername(username);
                const eErr = validateEmail(email);
                if (uErr || eErr) {
                    if (uErr) setUsernameError(uErr);
                    if (eErr) setEmailError(eErr);
                    setIsLoading(false);
                    return;
                }

                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                            username: username,
                        },
                    },
                });
                if (error) throw error;
                toast.success("Account created! Check your email to confirm your account.");
                // Switch to sign-in mode so user can log in after confirming email
                setIsSignUp(false);
                setUsername("");
                setFullName("");
                setPassword("");
            } else {
                const eErr = validateEmail(email);
                if (eErr) {
                    setEmailError(eErr);
                    setIsLoading(false);
                    return;
                }

                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                toast.success("Signed in successfully!");
                navigate("/");
            }
        } catch (error: unknown) {
            const message = getErrorMessage(error, "Authentication failed");
            setAuthError(message);
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/`,
                }
            });
            if (error) throw error;
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Google login failed"));
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            toast.error("Enter your email address first, then click Forgot Password.");
            return;
        }
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth`,
            });
            if (error) throw error;
            toast.success("Password reset link sent to " + email);
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, "Password reset failed"));
        }
    };

    return (
        <div className="min-h-screen w-full flex overflow-hidden bg-background">
            {/* Left Panel - Branding (Hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-primary text-primary-foreground overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-primary to-primary" />
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl opacity-50" />
                <div className="absolute top-1/2 -left-24 w-72 h-72 bg-secondary/10 rounded-full blur-3xl opacity-30" />
                <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent" />

                <div className="relative z-10 w-full flex flex-col justify-between p-12 xl:p-16">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-white/10 backdrop-blur-md p-2 border border-white/10">
                            <Logo width={32} height={32} />
                        </div>
                        <span className="text-xl font-bold tracking-tight">Where Did My Money Go</span>
                    </div>

                    <div className="max-w-md">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.6 }}
                            className="text-5xl font-bold leading-tight mb-6"
                        >
                            Master your money, <br />
                            <span className="text-secondary">build your future.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4, duration: 0.6 }}
                            className="text-lg text-primary-foreground/80 mb-8"
                        >
                            Join thousands of users who are taking control of their financial destiny with our premium tracking tools.
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6, duration: 0.6 }}
                            className="space-y-4"
                        >
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-secondary" />
                                <span>Smart Budgeting & Analytics</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-secondary" />
                                <span>Seamless Bank Integration</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-secondary" />
                                <span>Goal-Oriented Savings</span>
                            </div>
                        </motion.div>
                    </div>

                    <div className="text-sm text-primary-foreground/40 space-y-1">
                        <p>© 2026 Where Did My Money Go Inc. All rights reserved.</p>
                        <p className="opacity-80">Developed by <span className="text-secondary font-medium">Harshvardhan Asnade</span></p>
                    </div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                <div className="absolute inset-0 bg-primary/5 lg:hidden -z-10" />

                <div className="w-full max-w-[420px] mx-auto flex flex-col justify-center min-h-[500px]">
                    <PWAInstallGuide />

                    <div className="space-y-8 mt-2">
                        <div className="lg:hidden flex justify-center mb-8">
                            <Logo width={48} height={48} />
                        </div>

                        <div className="space-y-2 text-center lg:text-left">
                            <motion.h2
                                key={isSignUp ? "signup-title" : "signin-title"}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-3xl font-bold tracking-tight text-foreground"
                            >
                                {isSignUp ? "Create an account" : "Welcome back"}
                            </motion.h2>
                            <p className="text-muted-foreground">
                                {isSignUp
                                    ? "Enter your details below to create your account"
                                    : "Please enter your details to sign in."}
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="relative">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full relative group overflow-hidden border-primary/20 hover:border-primary/50 h-14 bg-primary/5 hover:bg-primary/10 transition-all duration-300"
                                    onClick={handleGoogleLogin}
                                >
                                    <div className="absolute inset-0 w-full h-full bg-secondary/10 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
                                    <svg className="mr-3 h-5 w-5 relative z-10" aria-hidden="true" focusable="false" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                                        <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                                    </svg>
                                    <span className="relative z-10 text-base font-semibold text-foreground">Continue with Google</span>
                                </Button>
                                <div className="absolute -top-3 -right-2 bg-gradient-to-r from-secondary to-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg shadow-primary/20 transform rotate-3 animate-pulse">
                                    RECOMMENDED
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full h-12 rounded-2xl border-dashed border-2 border-secondary/50 hover:bg-secondary/10 hover:border-secondary transition-all duration-300 group"
                                onClick={handleDemo}
                            >
                                <span className="mr-2 text-secondary group-hover:scale-110 transition-transform">🚀</span>
                                <span className="text-base font-medium">Try Demo — No Sign Up</span>
                            </Button>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-border" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-4 text-muted-foreground font-medium tracking-wider">
                                        Or With Email
                                    </span>
                                </div>
                            </div>

                            <form onSubmit={handleAuth} className="space-y-4">
                                <AnimatePresence mode="popLayout">
                                    {isSignUp && (
                                        <motion.div
                                            key="signup-fields"
                                            initial={{ opacity: 0, height: 0, overflow: "hidden" }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="space-y-3"
                                        >
                                            {/* Full Name */}
                                            <Input
                                                id="fullname"
                                                type="text"
                                                placeholder="Full Name"
                                                value={fullName}
                                                onChange={(e) => { setFullName(e.target.value); setAuthError(null); }}
                                                required={isSignUp}
                                                autoComplete="name"
                                                enterKeyHint="next"
                                                ref={nameRef}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        usernameRef.current?.focus();
                                                    }
                                                }}
                                                className="h-14 px-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background focus:border-primary transition-all duration-300 placeholder:text-muted-foreground/50"
                                            />

                                            {/* Username */}
                                            <div className="space-y-1">
                                                <div className="relative">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                                                        <AtSign className="w-4 h-4" />
                                                    </span>
                                                    <Input
                                                        id="username"
                                                        type="text"
                                                        placeholder="Username"
                                                        value={username}
                                                        onChange={(e) => handleUsernameChange(e.target.value)}
                                                        required={isSignUp}
                                                        maxLength={20}
                                                        autoComplete="username"
                                                        enterKeyHint="next"
                                                        ref={usernameRef}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                emailRef.current?.focus();
                                                            }
                                                        }}
                                                        className={`h-14 pl-10 pr-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background transition-all duration-300 placeholder:text-muted-foreground/50 ${usernameError
                                                            ? "border-red-500/50 focus:border-red-500"
                                                            : username.length >= 3
                                                                ? "border-green-500/50 focus:border-green-500"
                                                                : "focus:border-primary"
                                                            }`}
                                                    />
                                                </div>
                                                {usernameError ? (
                                                    <p className="text-xs text-red-500 pl-1">{usernameError}</p>
                                                ) : username.length >= 3 ? (
                                                    <p className="text-xs text-green-600 pl-1 flex items-center gap-1">
                                                        <CheckCircle2 className="w-3 h-3" /> @{username} looks good!
                                                    </p>
                                                ) : (
                                                    <p className="text-xs text-muted-foreground pl-1">3–20 chars · lowercase, numbers, underscores only</p>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="space-y-1">
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Email Address"
                                        value={email}
                                        onChange={(e) => handleEmailChange(e.target.value)}
                                        required
                                        autoComplete="email"
                                        enterKeyHint="next"
                                        ref={emailRef}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                passwordRef.current?.focus();
                                            }
                                        }}
                                        className={`h-14 px-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background transition-all duration-300 placeholder:text-muted-foreground/50 ${emailError ? "border-red-500/50 focus:border-red-500" : "focus:border-primary"}`}
                                    />
                                    {emailError && (
                                        <p className="text-xs text-red-500 pl-1">{emailError}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Password"
                                            value={password}
                                            onChange={(e) => { setPassword(e.target.value); setAuthError(null); }}
                                            required
                                            minLength={6}
                                            autoComplete={isSignUp ? "new-password" : "current-password"}
                                            enterKeyHint="done"
                                            ref={passwordRef}
                                            className="h-14 px-4 pr-12 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background focus:border-primary transition-all duration-300 placeholder:text-muted-foreground/50"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>

                                    <AnimatePresence>
                                        {isSignUp && password.length > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="space-y-1.5 px-1 pb-1"
                                            >
                                                <div className="flex gap-1 h-1.5 w-full">
                                                    {[1, 2, 3, 4].map((level) => {
                                                        const strength = getPasswordStrength(password);
                                                        return (
                                                            <div
                                                                key={level}
                                                                className={`h-full flex-1 rounded-full transition-colors duration-300 ${strength.score >= level ? strength.color : "bg-muted"
                                                                    }`}
                                                            />
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex justify-between items-center text-xs" aria-live="polite">
                                                    <span className="text-muted-foreground">Password strength:</span>
                                                    <span className={`font-medium ${getPasswordStrength(password).score < 2 ? 'text-red-500' :
                                                        getPasswordStrength(password).score < 4 ? 'text-yellow-500' :
                                                            'text-green-500'
                                                        }`}>
                                                        {getPasswordStrength(password).label}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {!isSignUp && (
                                        <div className="flex justify-end pt-1">
                                            <button type="button" onClick={handleForgotPassword} className="text-xs font-medium text-primary hover:text-primary/80 transition-colors">
                                                Forgot password?
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {authError && (
                                    <InlineError
                                        message={authError}
                                        className="bg-destructive/8 border-destructive/25"
                                    />
                                )}

                                <Button
                                    className="w-full h-14 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300 group"
                                    type="submit"
                                    disabled={isLoading || !!emailError || (isSignUp && (!!usernameError || username.length < 3 || getPasswordStrength(password).score < 2))}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            {isSignUp ? "Create Account" : "Sign In"}
                                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    )}
                                </Button>

                                <AnimatePresence>
                                    {isSignUp && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="text-xs text-center text-muted-foreground pt-2 space-x-1"
                                        >
                                            <span>By creating an account, you agree to our</span>
                                            <a href="#" className="text-primary hover:underline">Terms of Service</a>
                                            <span>and</span>
                                            <a href="#" className="text-primary hover:underline">Privacy Policy</a>
                                            <span>.</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </form>
                        </div>

                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">
                                {isSignUp ? "Already have an account? " : "Don't have an account? "}
                                <button
                                    onClick={() => { setIsSignUp(!isSignUp); setUsername(""); setUsernameError(null); setAuthError(null); }}
                                    className="text-primary hover:underline font-semibold transition-colors"
                                >
                                    {isSignUp ? "Sign in" : "Sign up"}
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
