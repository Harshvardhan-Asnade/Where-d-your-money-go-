import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <motion.div
        className="text-center"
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

        <h1 className="text-7xl font-black text-primary mb-3 tracking-tight">404</h1>
        <p className="text-xl font-semibold text-foreground mb-2">Page not found</p>
        <p className="text-sm text-muted-foreground mb-10 max-w-[260px] mx-auto leading-relaxed">
          Looks like this page went missing — just like your money.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 rounded-full font-semibold shadow-md hover:bg-primary/90 active:scale-95 transition-all"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
