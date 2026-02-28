import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, X, Share } from "lucide-react";

export function PWAInstallGuide() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isInstallable, setIsInstallable] = useState(false);
    const [isIOSPrompt, setIsIOSPrompt] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [isStandalone, setIsStandalone] = useState(false);

    useEffect(() => {
        // Check if app is already installed
        if (window.matchMedia("(display-mode: standalone)").matches) {
            setIsStandalone(true);
            return;
        }

        const isIOS =
            /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
        const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);

        if (isIOS && isSafari) {
            setIsIOSPrompt(true);
        }

        const handleBeforeInstallPrompt = (e: Event) => {
            // Prevent the mini-infobar from appearing on mobile
            e.preventDefault();
            // Stash the event so it can be triggered later.
            setDeferredPrompt(e);
            // Update UI notify the user they can install the PWA
            setIsInstallable(true);
        };

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt
            );
        };
    }, []);

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            // Show the install prompt
            deferredPrompt.prompt();
            // Wait for the user to respond to the prompt
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User response to the install prompt: ${outcome}`);
            // We've used the prompt, and can't use it again, throw it away
            setDeferredPrompt(null);
            setIsInstallable(false);
            setIsVisible(false);
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
    };

    if (!isVisible || isStandalone) {
        return null;
    }

    if (isInstallable) {
        return (
            <div className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-xl p-4 mb-6 flex items-start gap-4 shadow-sm relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />

                <div className="bg-primary/20 p-2.5 rounded-full flex-shrink-0 mt-0.5 relative z-10">
                    <Download className="w-5 h-5 text-primary" />
                </div>

                <div className="flex-1 relative z-10">
                    <h4 className="font-semibold text-foreground text-sm leading-tight mb-1 tracking-tight">
                        Install the App
                    </h4>
                    <p className="text-muted-foreground text-xs leading-relaxed max-w-[90%]">
                        Get quick access from your home screen and a better full-screen experience.
                    </p>
                    <div className="mt-3">
                        <Button
                            onClick={handleInstallClick}
                            size="sm"
                            className="h-8 text-xs font-medium px-4 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                        >
                            Download App
                        </Button>
                    </div>
                </div>

                <button
                    onClick={handleDismiss}
                    className="p-1.5 -mr-1 -mt-1 text-muted-foreground/60 hover:text-muted-foreground hover:bg-secondary/50 rounded-full transition-colors relative z-10"
                    aria-label="Dismiss message"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    if (isIOSPrompt) {
        return (
            <div className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-xl p-4 mb-6 relative overflow-hidden text-sm">
                <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />

                <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-2.5 rounded-full flex-shrink-0 mt-0.5 relative z-10">
                        <Download className="w-5 h-5 text-primary" />
                    </div>

                    <div className="flex-1 relative z-10">
                        <h4 className="font-semibold text-foreground text-sm leading-tight mb-1 tracking-tight">
                            Install the App
                        </h4>
                        <p className="text-muted-foreground text-xs leading-relaxed max-w-[95%]">
                            To install this app on your iPhone or iPad, tap the <Share className="inline w-3 h-3 mx-1 text-primary" /> icon in the Safari menu bar and select <strong>"Add to Home Screen"</strong>.
                        </p>
                    </div>

                    <button
                        onClick={handleDismiss}
                        className="p-1.5 -mr-1 -mt-1 text-muted-foreground/60 hover:text-muted-foreground hover:bg-secondary/50 rounded-full transition-colors relative z-10"
                        aria-label="Dismiss message"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        );
    }

    return null;
}
