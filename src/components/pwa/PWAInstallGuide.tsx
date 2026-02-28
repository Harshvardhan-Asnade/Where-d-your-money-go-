import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, X, Share } from "lucide-react";

export function PWAInstallGuide() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
            <div className="bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 rounded-2xl p-3 mb-6 flex items-center gap-3 relative shadow-sm">
                <div className="bg-primary/10 p-2.5 rounded-full flex-shrink-0">
                    <Download className="w-5 h-5 text-primary" />
                </div>

                <div className="flex-1 flex items-center justify-between">
                    <h4 className="font-semibold text-foreground text-sm tracking-tight">
                        Install the App
                    </h4>
                    <Button
                        onClick={handleInstallClick}
                        size="sm"
                        className="h-8 text-xs font-semibold px-4 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                    >
                        Download
                    </Button>
                </div>

                <button
                    onClick={handleDismiss}
                    className="p-1 -mr-1 text-muted-foreground/50 hover:text-foreground transition-colors absolute right-3 top-1/2 -translate-y-1/2"
                    aria-label="Dismiss message"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    if (isIOSPrompt) {
        return (
            <div className="bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 rounded-2xl p-3 mb-6 relative shadow-sm text-sm">
                <div className="flex items-start gap-3 w-full pr-6">
                    <div className="bg-primary/10 p-2.5 rounded-full flex-shrink-0">
                        <Download className="w-5 h-5 text-primary" />
                    </div>

                    <div className="flex-1 flex flex-col justify-center">
                        <h4 className="font-semibold text-foreground text-sm tracking-tight">
                            Install the App
                        </h4>
                        <p className="text-muted-foreground text-xs leading-relaxed mt-1">
                            To install this app on your iPhone or iPad, tap the <Share className="inline w-3 h-3 mx-[2px] text-primary" /> icon in the Safari menu bar and select <strong>"Add to Home Screen"</strong>.
                        </p>
                    </div>

                    <button
                        onClick={handleDismiss}
                        className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors absolute right-2 top-2"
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
