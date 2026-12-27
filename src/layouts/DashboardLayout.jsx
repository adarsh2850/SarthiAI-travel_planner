import React, { useState } from "react";
import { Link, NavLink, useLocation, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, PlusCircle, Calendar, Bot, User, ArrowLeft, Menu, X, Sun, Moon, Map, LogOut
} from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { useAuth } from "../context/AuthContext";
import { cn } from "../utils/cn";

export default function DashboardLayout() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Plan Trip", path: "/dashboard/create", icon: PlusCircle },
    { name: "My Trips", path: "/dashboard/trips", icon: Calendar },
    { name: "AI Assistant", path: "/dashboard/chat", icon: Bot },
    { name: "Profile Settings", path: "/dashboard/profile", icon: User },
  ];

  // Helper to format breadcrumbs
  const getBreadcrumbs = () => {
    const segments = location.pathname.split("/").filter(Boolean);
    return segments.map((seg, i) => {
      const formatted = seg.charAt(0).toUpperCase() + seg.slice(1);
      return {
        name: formatted === "Trips" ? "My Trips" : formatted === "Create" ? "Plan Trip" : formatted,
        path: "/" + segments.slice(0, i + 1).join("/")
      };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-6 px-4">
      <div className="space-y-8">
        {/* Brand Header */}
        <Link to="/" className="flex items-center space-x-2.5 px-2">
          <div className="w-9 h-9 rounded-full bg-[#FF385C] flex items-center justify-center text-white shadow-sm">
            <Map className="w-4.5 h-4.5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-[#222222] dark:text-white">
            Sarthi<span className="text-[#FF385C]">AI</span>
          </span>
        </Link>

        {/* Links Navigation */}
        <nav className="space-y-1">
          {links.map((link) => {
            const isActive = location.pathname === link.path || (link.path !== "/dashboard" && location.pathname.startsWith(link.path));
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileSidebarOpen(false)}
                className={() =>
                  cn(
                    "flex items-center space-x-3 px-4 py-3 rounded-full text-sm font-bold transition-all duration-200 group relative",
                    isActive
                      ? "text-[#FF385C] bg-[#FF385C]/5"
                      : "text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-900/60"
                  )
                }
              >
                <link.icon className={cn(
                  "w-5 h-5 transition-transform group-hover:scale-102",
                  isActive ? "text-[#FF385C]" : "text-[#717171]"
                )} />
                <span>{link.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="active-dash-link"
                    className="absolute left-0 top-3 bottom-3 w-1 bg-[#FF385C] rounded-r-full"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="pt-4 border-t border-[#DDDDDD] dark:border-neutral-800 space-y-1">
        <Link
          to="/"
          className="flex items-center space-x-3 px-4 py-3 rounded-full text-sm font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-400 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-900/60 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-[#717171]" />
          <span>Exit Dashboard</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-full text-sm font-bold text-[#717171] hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-500/5 transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5 text-[#717171]" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-white dark:bg-neutral-950 text-[#222222] dark:text-neutral-100 transition-colors duration-300">
      
      {/* Background Gradients */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden bg-[#F7F7F7] dark:bg-neutral-950">
        <div className="absolute inset-0 bg-dot-pattern opacity-10" />
      </div>

      {/* Desktop Sidebar (Left side panel) */}
      <aside className="hidden lg:block w-64 border-r border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900 shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-0 bottom-0 left-0 w-64 z-50 border-r border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl"
            >
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-neutral-800 text-[#717171] hover:text-[#222222] dark:hover:text-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Content wrapper */}
      <div className="flex-grow flex flex-col min-h-screen relative z-10 overflow-x-hidden">
        
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 w-full bg-white dark:bg-neutral-900 border-b border-[#DDDDDD] dark:border-neutral-800 h-16 flex items-center px-4 sm:px-6 justify-between transition-colors">
          
          {/* Mobile hamburger & Breadcrumbs */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-full bg-[#F7F7F7] dark:bg-neutral-950 border border-[#DDDDDD] dark:border-neutral-800 text-[#717171] hover:bg-[#EAEAEA] dark:hover:bg-neutral-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Navigator */}
            <div className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold text-[#717171]">
              <span className="hover:text-[#222222] dark:hover:text-white">Workspace</span>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.path}>
                  <span>/</span>
                  <span className={cn(
                    "font-bold",
                    idx === breadcrumbs.length - 1 
                      ? "text-[#FF385C]" 
                      : "hover:text-[#222222] dark:hover:text-white"
                  )}>
                    {crumb.name}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Right Header Panel actions */}
          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle Button */}
            <motion.button
              onClick={toggleTheme}
              whileTap={{ scale: 0.98 }}
              className="p-2 rounded-full bg-[#F7F7F7] dark:bg-neutral-950 hover:bg-[#EAEAEA] dark:hover:bg-neutral-800 text-[#717171] transition-colors border border-[#DDDDDD] dark:border-neutral-800 cursor-pointer"
              aria-label="Toggle dark mode"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Moon className="w-4 h-4 text-[#FF385C]" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Profile Avatar */}
            <Link
              to="/dashboard/profile"
              className="w-8 h-8 rounded-full border border-[#DDDDDD] dark:border-neutral-800 overflow-hidden flex-shrink-0 hover:ring-2 hover:ring-[#FF385C]/35 transition-all"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#FF385C] flex items-center justify-center">
                  <span className="text-white font-extrabold text-xs">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Page Inner Container */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 flex flex-col z-10 relative bg-white dark:bg-neutral-950">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex-grow flex flex-col"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

    </div>
  );
}
