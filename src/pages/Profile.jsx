import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Mail, Sparkles, IndianRupee, Save, Award, Compass, ShieldCheck, Loader2, Lock, Heart, ArrowRight, Flame, Zap } from "lucide-react";
import { userAPI, tripsAPI } from "../config/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { cn } from "../utils/cn";

// ── Achievement calculation based on user travel history ───────────────────────
function computeAchievements(trips) {
  const styles = trips.map((t) => t.travelStyle);
  const budgets = trips.map((t) => t.budget);
  const durations = trips.map((t) => Number(t.days) || 0);

  // Derive countries count
  const countries = new Set();
  trips.forEach((t) => {
    const parts = t.destination.split(",");
    countries.add(parts[parts.length - 1]?.trim() || t.destination.trim());
  });
  const countriesVisited = countries.size;

  return [
    {
      name: "World Explorer",
      desc: "Visited 3+ distinct countries",
      icon: Compass,
      color: "text-sky-500 bg-sky-50 dark:bg-sky-950/20 border-none",
      unlocked: countriesVisited >= 3,
    },
    {
      name: "Adventure Seeker",
      desc: "Planned an Adventure itinerary",
      icon: ShieldCheck,
      color: "text-primary bg-primary/10 dark:bg-primary/20 border-none",
      unlocked: styles.includes("Adventure"),
    },
    {
      name: "Luxury Traveler",
      desc: "Created a Luxury trip",
      icon: Sparkles,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-none",
      unlocked: budgets.includes("Luxury"),
    },
    {
      name: "Budget Master",
      desc: "Planned an Economy itinerary",
      icon: IndianRupee,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-none",
      unlocked: budgets.includes("Economy"),
    },
    {
      name: "Weekend Wanderer",
      desc: "Duration <= 3 days",
      icon: Flame,
      color: "text-orange-500 bg-orange-50 dark:bg-orange-950/20 border-none",
      unlocked: durations.some(d => d > 0 && d <= 3),
    },
  ];
}

function derivePersonality(trips) {
  if (!trips.length) return "Curious Wanderer";
  const counts = {};
  trips.forEach((t) => {
    if (t.travelStyle) counts[t.travelStyle] = (counts[t.travelStyle] || 0) + 1;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  
  const map = {
    Adventure: "Thrill Seeker",
    Relaxation: "Zen Nomad",
    Cultural: "Culture Vulture",
    Foodie: "Culinary Explorer",
    Romantic: "Romantic Voyager",
    Backpacker: "Wandering Soul",
    Family: "Family Guide"
  };
  return map[top] || "Global Explorer";
}



export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [defaultStyle, setDefaultStyle] = useState(user?.preferences?.vibe || "Cultural");
  const [defaultBudget, setDefaultBudget] = useState(user?.preferences?.budget || "Comfort");
  const [isSaving, setIsSaving] = useState(false);

  const [trips, setTrips] = useState([]);

  useEffect(() => {
    tripsAPI.getAll()
      .then(({ trips: data }) => setTrips(data || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { user: updated } = await userAPI.updateProfile({
        name,
        email: user?.email,
        preferences: { vibe: defaultStyle, budget: defaultBudget },
      });
      updateUser(updated);
      toast.success("Profile saved successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const achievements = computeAchievements(trips);
  const personality = derivePersonality(trips);

  // Calculate Adventure Score
  const adventureTrips = trips.filter(t => t.travelStyle === "Adventure").length;
  const adventureScore = Math.max(15, Math.min(100, Math.round((adventureTrips / (trips.length || 1)) * 100 + 15)));

  return (
    <div className="flex-grow flex flex-col space-y-8 text-left z-10 relative max-w-5xl mx-auto w-full">

      {/* Subtle Ambient Background Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[5%] left-[-10%] w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-10%] w-[400px] h-[400px] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-850 dark:text-white">
          Sarthi Identity
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1.5 font-light">
          Manage your personal details, AI default settings, and unlock specialized travel achievements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

        {/* ── Left Column: Travel DNA & Badges ────────────────────────── */}
        <div className="md:col-span-4 space-y-6">

          {/* Travel DNA Profile Widget */}
          <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center space-y-4 relative overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none">
            <div className="relative w-28 h-28 mx-auto rounded-full border-4 border-neutral-100 dark:border-neutral-850 shadow-sm overflow-hidden group">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile Avatar"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-primary flex items-center justify-center">
                  <span className="text-white font-extrabold text-3xl">
                    {name.charAt(0).toUpperCase() || "?"}
                  </span>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-extrabold text-neutral-800 dark:text-white text-lg">{name || "Your Name"}</h3>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{user?.email || ""}</span>
            </div>

            {/* Travel DNA Metrics */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3 text-left">
              <div>
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-neutral-450 dark:text-neutral-500 mb-1">
                  <span>Adventure Score</span>
                  <span className="text-primary">{adventureScore}%</span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${adventureScore}%` }}
                    transition={{ duration: 0.8 }}
                    className="bg-primary h-full rounded-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-950/50 border border-neutral-200 dark:border-neutral-800 text-center">
                  <span className="text-[9px] uppercase font-bold text-neutral-500 dark:text-neutral-400 block">Archetype</span>
                  <span className="text-xs font-black text-neutral-800 dark:text-white block mt-0.5 leading-tight">{personality}</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-950/50 border border-neutral-200 dark:border-neutral-800 text-center">
                  <span className="text-[9px] uppercase font-bold text-neutral-500 dark:text-neutral-400 block">Signature Vibe</span>
                  <span className="text-xs font-black text-primary block mt-0.5 leading-tight">{defaultStyle}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4 text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-white flex items-center space-x-1.5">
              <Award className="w-4 h-4 text-primary animate-pulse" />
              <span>Achievement Badges</span>
            </h4>

            <div className="space-y-3 pt-1">
              {achievements.map((badge, idx) => {
                const BadgeIcon = badge.icon;
                return (
                  <div
                    key={idx}
                    className={cn(
                      "flex items-center space-x-3 p-2.5 rounded-2xl border transition-all duration-300",
                      badge.unlocked
                        ? "bg-neutral-50 dark:bg-neutral-950 border-neutral-100 dark:border-neutral-850 shadow-sm"
                        : "bg-neutral-100/30 dark:bg-neutral-950/20 border-neutral-200/50 dark:border-neutral-850/50 opacity-40 grayscale"
                    )}
                  >
                    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border", badge.color)}>
                      {badge.unlocked ? <BadgeIcon className="w-4.5 h-4.5" /> : <Lock className="w-4 h-4 text-neutral-550" />}
                    </div>
                    <div className="text-left flex-grow">
                      <h5 className="text-xs font-extrabold text-neutral-800 dark:text-white leading-tight">{badge.name}</h5>
                      <p className="text-[9px] text-neutral-500 dark:text-neutral-450 mt-0.5 leading-tight">{badge.desc}</p>
                    </div>
                    {badge.unlocked && (
                      <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md shrink-0">
                        Unlocked
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* ── Right Column: Settings Form ──────────────────────────────── */}
        <div className="md:col-span-8 space-y-8">
          
          <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none space-y-6">
            <h3 className="text-base font-bold text-neutral-800 dark:text-white border-b pb-3 border-neutral-100 dark:border-neutral-800 flex items-center space-x-2">
              <Zap className="w-4.5 h-4.5 text-primary" />
              <span>Profile Settings & Preferences</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-1.5 text-left">
                <label htmlFor="prof-name" className="text-xs font-bold text-neutral-550 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" /><span>Account Name</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:border-primary rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-xs font-semibold text-neutral-800 dark:text-white placeholder-neutral-450 dark:placeholder-neutral-500"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5 text-left">
                <label htmlFor="prof-email" className="text-xs font-bold text-neutral-550 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" /><span>Email Address</span>
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  title="Contact support to update verified account email addresses."
                  className="w-full px-4 py-3 bg-neutral-100 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-xs font-semibold text-neutral-500 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Default AI Preferences */}
            <h3 className="text-base font-bold text-neutral-800 dark:text-white border-b pb-3 border-neutral-100 dark:border-neutral-800 pt-4">
              AI Travel Defaults
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Default Vibe */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-550 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary" /><span>Default Travel Style</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Adventure", "Relaxation", "Cultural", "Foodie", "Romantic"].map((styleOpt) => (
                    <button
                      type="button"
                      key={styleOpt}
                      onClick={() => setDefaultStyle(styleOpt)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                        defaultStyle === styleOpt
                          ? "bg-primary/15 border-primary text-primary"
                          : "bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600"
                      )}
                    >
                      {styleOpt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Budget */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-550 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-500" /><span>Default Budget Tier</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Economy", "Comfort", "Luxury"].map((budgetOpt) => (
                    <button
                      type="button"
                      key={budgetOpt}
                      onClick={() => setDefaultBudget(budgetOpt)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                        defaultBudget === budgetOpt
                          ? "bg-primary/15 border-primary text-primary"
                          : "bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600"
                      )}
                    >
                      {budgetOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 btn-primary font-bold rounded-2xl flex items-center space-x-2 transition-all text-xs cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed border-none"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Persistent Bucket List Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4 text-left">
            <h3 className="text-base font-bold text-neutral-850 dark:text-white pl-1 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-primary fill-primary" />
              <span>Your Travel Bucket List</span>
            </h3>
            {user?.bucketList && user.bucketList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {user.bucketList.map((dest, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-955 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-neutral-800 dark:text-white block">{dest}</span>
                      <span className="text-[10px] text-neutral-500 dark:text-neutral-450">Curated Vibe Coordinate</span>
                    </div>
                    <button
                      onClick={() => navigate(`/dashboard/create?destination=${encodeURIComponent(dest)}`)}
                      className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer border border-transparent"
                    >
                      <span>Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500 dark:text-neutral-450 font-light pl-1">
                Your bucket list is currently empty. Explore premium coordinate tabs to build your roster!
              </p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

