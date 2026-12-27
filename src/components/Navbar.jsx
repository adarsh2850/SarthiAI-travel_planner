import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Compass, Calendar, Menu, X, Sun, Moon, LogOut, LayoutDashboard, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";
import { cn } from "../utils/cn";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/login");
  };

  const navLinks = [
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Planner", path: "/planner", icon: Calendar },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#DDDDDD] dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF385C] text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#222222] dark:text-white">
              Sarthi<span className="text-[#FF385C]">AI</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center space-x-1.5 text-sm font-bold transition-colors duration-200",
                      isActive
                        ? "text-[#FF385C]"
                        : "text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white"
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Actions & Theme & Profile */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-[#717171] hover:text-[#222222] dark:text-neutral-400 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 rounded-full border border-[#DDDDDD] dark:border-neutral-800 hover:shadow-md transition-all cursor-pointer bg-white dark:bg-neutral-900"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-[#222222] dark:text-white pr-2">
                    {user?.name?.split(" ")[0] || "User"}
                  </span>
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 shadow-lg z-20">
                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-850 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#717171] hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-500/5 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-xs font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold bg-[#FF385C] hover:bg-[#FF5A5F] text-white px-4 py-2 rounded-full transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-[#717171] dark:text-neutral-400"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white cursor-pointer"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-4 space-y-3 transition-colors duration-300">
          <div className="flex flex-col space-y-2.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-850"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="border-t border-[#DDDDDD] dark:border-neutral-800 pt-3">
            {isAuthenticated ? (
              <div className="flex flex-col space-y-2">
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-neutral-850"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-bold text-[#717171] hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-500/5 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2 px-3">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-center text-sm font-bold text-[#717171] hover:text-[#222222] dark:text-neutral-450 dark:hover:text-white py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="text-center text-sm font-bold bg-[#FF385C] hover:bg-[#FF5A5F] text-white py-2.5 rounded-full"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
