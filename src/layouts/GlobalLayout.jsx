import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function GlobalLayout() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground transition-colors duration-500 overflow-x-hidden selection:bg-violet-500/20 selection:text-violet-900 dark:selection:text-violet-100">
      
      {/* Background Decorative Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Blob 1: Violet Glow */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-gradient-to-tr from-violet-600/10 via-indigo-600/5 to-transparent blur-[120px] dark:from-violet-500/10 dark:via-indigo-500/5 dark:blur-[160px] animate-pulse-slow" />
        
        {/* Blob 2: Rose/Orange Glow */}
        <div className="absolute bottom-[20%] right-[-10%] w-[45%] aspect-square rounded-full bg-gradient-to-br from-rose-500/10 via-amber-500/5 to-transparent blur-[120px] dark:from-rose-500/5 dark:via-amber-500/2 dark:blur-[160px] animate-pulse-slow" style={{ animationDelay: "2s" }} />

        {/* Global Grid Overlay */}
        <div className="absolute inset-0 bg-grid-pattern opacity-100 pointer-events-none" />
      </div>

      {/* Main Layout Elements */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        {/* Animated Page Transition Outlet */}
        <main className="flex-grow flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex-grow flex flex-col"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </div>
  );
}
