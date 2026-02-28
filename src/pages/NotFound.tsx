import { useLocation, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    console.warn("404 route:", location.pathname);
    headingRef.current?.focus();
  }, [location.pathname]);

  return (
    <main className="app-page-shell flex min-h-screen flex-col items-center justify-center bg-background px-6" aria-labelledby="not-found-title">
      <motion.div
        className="text-center max-w-sm"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        {/* Illustrated icon */}
        <motion.div
          className="w-28 h-28 mx-auto mb-8 bg-primary/10 rounded-[2.5rem] flex items-center justify-center text-6xl"
          animate={{ rotate: [0, -8, 8, -8, 0] }}
          transition={{ duration: 1.5, delay: 0.4, ease: "easeInOut" }}
        >
          🤷
        </motion.div>

        <h1 ref={headingRef} id="not-found-title" tabIndex={-1} className="text-7xl font-black text-primary mb-3 tracking-tight focus:outline-none">
          404
        </h1>
        <p className="text-xl font-semibold text-foreground mb-2">Page not found</p>
        <p className="text-sm text-muted-foreground mb-10 max-w-[260px] mx-auto leading-relaxed">
          Looks like this page went missing — just like your money.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 rounded-full font-semibold shadow-md hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 border border-border bg-card text-foreground px-6 py-3.5 rounded-full font-semibold hover:bg-muted/50 active:scale-95 transition-all"
          >
            Go to Sign In
          </Link>
        </div>
      </motion.div>
    </main>
  );
};

export default NotFound;
