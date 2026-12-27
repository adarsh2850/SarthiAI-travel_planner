import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase, Calendar, PlusCircle, MessageSquare, ArrowRight,
  Award, Flame, IndianRupee, TrendingUp, MapPin, RefreshCw, Compass
} from "lucide-react";
import { tripsAPI } from "../config/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

// ── Skeleton Card ─────────────────────────────────────────────────────────────
function StatSkeleton() {
  return (
    <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 animate-pulse flex items-center justify-between">
      <div className="space-y-2">
        <div className="w-20 h-2.5 bg-neutral-200 dark:bg-neutral-850 rounded-full" />
        <div className="w-12 h-8 bg-neutral-300 dark:bg-neutral-800 rounded-xl mt-1" />
        <div className="w-24 h-2 bg-neutral-200 dark:bg-neutral-850 rounded-full" />
      </div>
      <div className="w-12 h-12 rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
    </div>
  );
}

function TripRowSkeleton() {
  return (
    <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50 animate-pulse flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-neutral-200 dark:bg-neutral-800 shrink-0" />
        <div className="space-y-2">
          <div className="w-32 h-3.5 bg-neutral-200 dark:bg-neutral-850 rounded-full" />
          <div className="flex gap-2">
            <div className="w-14 h-2.5 bg-neutral-250 dark:bg-neutral-800 rounded-full" />
            <div className="w-16 h-2.5 bg-neutral-250 dark:bg-neutral-800 rounded-full" />
          </div>
        </div>
      </div>
      <div className="w-20 h-8 bg-neutral-200 dark:bg-neutral-850 rounded-xl shrink-0" />
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, subtitle, icon: Icon, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -4 }}
      className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between relative overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none transition-shadow hover:shadow-[0_12px_24px_rgba(0,0,0,0.06)]"
    >
      <div className="space-y-1 z-10">
        <span className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider block">
          {label}
        </span>
        <span className="text-3xl font-black text-neutral-800 dark:text-white block">{value}</span>
        <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium block">{subtitle}</span>
      </div>
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-primary/10 text-primary dark:bg-primary/20 shadow-sm shrink-0 z-10">
        <Icon className="w-5.5 h-5.5" />
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [tripsRes, statsRes] = await Promise.all([
        tripsAPI.getAll(),
        tripsAPI.getDashboardStats(),
      ]);
      setTrips(tripsRes.trips || []);
      setStats(statsRes.stats || null);
    } catch (err) {
      setError(err.message);
      toast.error("Failed to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalTrips = stats?.totalTrips ?? 0;
  const completedTrips = stats?.completedTrips ?? 0;
  const upcomingTrips = stats?.upcomingTrips ?? 0;
  const budgetSaved = stats?.budgetSaved ?? 0;
  const travelStreak = stats?.travelStreak ?? 0;
  const favoriteStyle = stats?.favoriteStyle ?? "N/A";
  const favoriteDestination = stats?.favoriteDestination ?? "N/A";

  return (
    <div className="flex-grow flex flex-col space-y-8 text-left z-10 relative">

      {/* Subtle Ambient Background Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[5%] right-[-10%] w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] left-[-10%] w-[400px] h-[400px] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      {/* Welcome Header */}
      <div className="flex items-end justify-between border-b border-neutral-100 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-800 dark:text-white">
            {user?.name ? `Welcome back, ${user.name.split(" ")[0]} 👋` : "Your Workspace"}
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1.5 font-light">
            Travel Smarter. Experience Better. Manage your AI-powered itineraries.
          </p>
        </div>
        {error && (
          <button
            onClick={fetchData}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-foreground transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Skeleton stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => <StatSkeleton key={i} />)}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-4">
                <div className="w-28 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-full animate-pulse" />
                {[...Array(3)].map((_, i) => <TripRowSkeleton key={i} />)}
              </div>
              <div className="lg:col-span-4">
                <div className="w-28 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-full animate-pulse mb-4" />
                <div className="p-6 rounded-3xl bg-neutral-100 dark:bg-neutral-800/20 border border-neutral-200 dark:border-neutral-800 animate-pulse h-64" />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Stat Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                label="Completed Trips"
                value={completedTrips}
                subtitle="Explored locations"
                icon={Briefcase}
                delay={0}
              />
              <StatCard
                label="Optimized Savings"
                value={new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(budgetSaved)}
                subtitle="AI optimized budget"
                icon={IndianRupee}
                delay={0.05}
              />
              <StatCard
                label="Streak Index"
                value={`${travelStreak}x`}
                subtitle="Consecutive active gaps"
                icon={Flame}
                delay={0.1}
              />
              <StatCard
                label="Upcoming Journeys"
                value={upcomingTrips}
                subtitle="Scheduled departures"
                icon={Calendar}
                delay={0.15}
              />
            </div>

            {/* Board Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* Left Column */}
              <div className="lg:col-span-8 space-y-8">

                {/* Recent Trips */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pl-1">
                    <h3 className="text-xl font-bold text-neutral-800 dark:text-white">Recent Trips</h3>
                    <Link to="/dashboard/trips" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                      <span>View all</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {trips.length > 0 ? (
                      trips.slice(0, 3).map((trip, idx) => (
                        <motion.div
                          key={trip._id || trip.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.07 }}
                          className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5"
                        >
                          <div className="flex items-center gap-4 w-full sm:w-auto">
                            <img
                              src={trip.image || `https://loremflickr.com/300/300/${encodeURIComponent(trip.destination?.split(',')[0].trim())},travel`}
                              alt={trip.destination}
                              className="w-14 h-14 rounded-2xl object-cover border border-neutral-100 dark:border-neutral-800 shrink-0"
                            />
                            <div>
                              <h4 className="font-extrabold text-neutral-800 dark:text-white text-base">{trip.destination}</h4>
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold">{trip.days} Days</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold">{trip.budget}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-primary/10 dark:bg-primary/20 text-primary font-bold">{trip.travelers}</span>
                                {trip.status && trip.status !== "completed" && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold capitalize">{trip.status}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Link
                            to={`/dashboard/trip/${trip._id || trip.id}`}
                            className="w-full sm:w-auto px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm hover:shadow-md"
                          >
                            <span>Manage</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-16 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/30 rounded-3xl text-center space-y-4"
                      >
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                          <MapPin className="w-7 h-7" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-neutral-800 dark:text-white">No journeys created</h4>
                          <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 font-light">
                            Create your first AI-generated itinerary to unlock insights.
                          </p>
                        </div>
                        <Link
                          to="/dashboard/create"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs transition-all cursor-pointer"
                        >
                          <PlusCircle className="w-4 h-4" />
                          Plan Your First Trip
                        </Link>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Travel Memory Timeline */}
                <div className="space-y-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
                  <h3 className="text-xl font-bold text-neutral-800 dark:text-white pl-1 flex items-center space-x-2">
                    <Calendar className="w-5.5 h-5.5 text-primary" />
                    <span>Travel Memory Timeline</span>
                  </h3>
                  {trips.length > 0 ? (
                    <div className="relative border-l border-neutral-200 dark:border-neutral-800 ml-4 pl-6 space-y-6 py-2 text-left">
                      {trips.map((trip) => (
                        <div key={trip._id} className="relative group">
                          {/* Timeline Dot Node */}
                          <div className="absolute -left-[31px] top-2 w-4 h-4 rounded-full bg-white dark:bg-neutral-900 border-2 border-primary group-hover:bg-accent group-hover:border-accent transition-colors" />
                          
                          <div className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/30 transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:-translate-y-0.5">
                            <span className="text-[10px] font-bold text-primary">{trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : "Planned"}</span>
                            <h4 className="font-extrabold text-sm text-neutral-800 dark:text-white group-hover:text-primary transition-colors mt-0.5">{trip.destination}</h4>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 font-light leading-relaxed">
                              Explored for {trip.days} days in {trip.travelers} mode.
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              <span className="text-[9px] px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold">{trip.travelStyle}</span>
                              <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold">{trip.budget}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 pl-1 font-light">Generate timelines by planning your first destination above.</p>
                  )}
                </div>

                {/* Travel Insights Cards */}
                {trips.length > 0 && (
                  <div className="space-y-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
                    <h3 className="text-xl font-bold text-neutral-800 dark:text-white pl-1">Travel DNA Insights</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] transition-all"
                      >
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Award className="w-5.5 h-5.5" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Favourite Style Vibe</span>
                          <h4 className="font-extrabold text-sm text-neutral-800 dark:text-white">{favoriteStyle}</h4>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-450 font-light leading-normal">
                            Your most common trip mood category signature.
                          </p>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] transition-all"
                      >
                        <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                          <Compass className="w-5.5 h-5.5" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Favourite Coordinates</span>
                          <h4 className="font-extrabold text-sm text-neutral-800 dark:text-white">{favoriteDestination}</h4>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-450 font-light leading-normal">
                            The destination city you explore the most.
                          </p>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Quick Actions */}
              <div className="lg:col-span-4 space-y-6">
                <h3 className="text-xl font-bold text-neutral-800 dark:text-white pl-1">Quick Actions</h3>

                <div className="grid grid-cols-1 gap-4">
                  <Link
                    to="/dashboard/create"
                    className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/30 text-left block group transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-105 transition-transform border border-transparent shadow-sm">
                      <PlusCircle className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-neutral-800 dark:text-white text-base">Plan New Journey</h4>
                    <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-1 leading-normal font-light">
                      Launch the multi-step wizard to generate a custom AI itinerary.
                    </p>
                  </Link>

                  <Link
                    to="/dashboard/chat"
                    className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/20 text-left block group transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform border border-transparent">
                      <MessageSquare className="w-5 h-5 text-primary" />
                    </div>
                    <h4 className="font-extrabold text-neutral-800 dark:text-white text-base">Ask AI Assistant</h4>
                    <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-1 leading-normal font-light">
                      Request guides, restaurant picks, or budget optimizations instantly.
                    </p>
                  </Link>

                  {trips.length > 0 && (
                    <Link
                      to="/dashboard/trips"
                      className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-accent/25 text-left block group transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-650 dark:text-neutral-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform border border-transparent">
                        <TrendingUp className="w-5 h-5 text-accent" />
                      </div>
                      <h4 className="font-extrabold text-neutral-800 dark:text-white text-base">View All Trips</h4>
                      <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-1 leading-normal font-light">
                        Browse, search and manage all {totalTrips} of your itineraries.
                      </p>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
