
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ArrowRight, CheckCircle2, Play } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useDemo } from "@/context/DemoContext";

export default function Auth() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const navigate = useNavigate();
    const { enterDemo } = useDemo();

    const handleDemo = () => {
        enterDemo();
        toast.success('Welcome to Demo Mode! Explore the app freely.');
        navigate('/');
    };

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                        },
                    },
                });
                if (error) throw error;
                toast.success("Account created successfully! Please sign in.");
                setIsSignUp(false);
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                toast.success("Signed in successfully!");
                navigate("/");
            }
        } catch (error: any) {
            toast.error(error.message);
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
        } catch (error: any) {
            toast.error(error.message);
        }
    };

    return (
        <div className="min-h-screen w-full flex overflow-hidden bg-background">
            {/* Left Panel - Branding (Hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-primary text-primary-foreground overflow-hidden">
                {/* Abstract Shapes / Background Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-primary to-primary" />
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl opacity-50" />
                <div className="absolute top-1/2 -left-24 w-72 h-72 bg-secondary/10 rounded-full blur-3xl opacity-30" />
                <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent" />

                <div className="relative z-10 w-full flex flex-col justify-between p-12 xl:p-16">
                    {/* Logo Area */}
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-white/10 backdrop-blur-md p-2 border border-white/10">
                            <Logo width={32} height={32} />
                        </div>
                        <span className="text-xl font-bold tracking-tight">Where Did My Money Go</span>
                    </div>

                    {/* Main Content */}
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

                        {/* Feature List */}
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

                    {/* Footer */}
                    <div className="text-sm text-primary-foreground/40 space-y-1">
                        <p>© 2026 Where Did My Money Go Inc. All rights reserved.</p>
                        <p className="opacity-80">Developed by <span className="text-secondary font-medium">Harshvardhan Asnade</span></p>
                    </div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                {/* Mobile Background enhancements */}
                <div className="absolute inset-0 bg-primary/5 lg:hidden -z-10" />

                <div className="w-full max-w-[420px] mx-auto space-y-8">
                    {/* Compact Mobile Header */}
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
                        <Button
                            variant="outline"
                            className="w-full h-12 rounded-2xl border-input hover:bg-muted/50 hover:text-foreground hover:border-primary/50 transition-all duration-300 relative group overflow-hidden"
                            onClick={handleGoogleLogin}
                        >
                            <div className="absolute inset-0 w-full h-full bg-secondary/10 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
                            <svg className="mr-3 h-5 w-5 relative z-10" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                            </svg>
                            <span className="relative z-10 text-base font-medium">Continue with Google</span>
                        </Button>

                        <Button
                            variant="outline"
                            className="w-full h-12 rounded-2xl border-dashed border-2 border-secondary/50 hover:bg-secondary/10 hover:border-secondary transition-all duration-300 group"
                            onClick={handleDemo}
                        >
                            <Play className="mr-2 h-4 w-4 text-secondary group-hover:scale-110 transition-transform" />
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

                        <form onSubmit={handleAuth} className="space-y-5">
                            <AnimatePresence mode="popLayout">
                                {isSignUp && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, overflow: "hidden" }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <div className="space-y-2">
                                            <Input
                                                id="fullname"
                                                type="text"
                                                placeholder="Full Name"
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                required={isSignUp}
                                                className="h-14 px-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background focus:border-primary transition-all duration-300 placeholder:text-muted-foreground/50"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="space-y-2">
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-14 px-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background focus:border-primary transition-all duration-300 placeholder:text-muted-foreground/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    className="h-14 px-4 rounded-2xl bg-muted/30 border-transparent hover:bg-muted/50 focus:bg-background focus:border-primary transition-all duration-300 placeholder:text-muted-foreground/50"
                                />
                                {!isSignUp && (
                                    <div className="flex justify-end">
                                        <button type="button" className="text-xs font-medium text-primary hover:text-primary/80 transition-colors">
                                            Forgot password?
                                        </button>
                                    </div>
                                )}
                            </div>

                            <Button
                                className="w-full h-14 rounded-2xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300 group"
                                type="submit"
                                disabled={isLoading}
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
                        </form>
                    </div>

                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                            {isSignUp ? "Already have an account? " : "Don't have an account? "}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="text-primary hover:underline font-semibold transition-colors"
                            >
                                {isSignUp ? "Sign in" : "Sign up"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
