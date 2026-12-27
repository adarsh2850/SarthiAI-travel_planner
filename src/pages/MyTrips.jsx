import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, Calendar, IndianRupee, Users, Eye, Search,
  SlidersHorizontal, Compass, MapPin, RefreshCw
} from "lucide-react";
import { tripsAPI } from "../config/api";
import { useToast } from "../components/ui/Toast";
import ConfirmModal from "../components/ui/ConfirmModal";
import { cn } from "../utils/cn";

// Skeleton card
function TripCardSkeleton() {
  return (
    <div className="rounded-3xl overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 animate-pulse">
      <div className="h-44 bg-neutral-200 dark:bg-neutral-800" />
      <div className="p-5 space-y-4">
        <div className="w-40 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
        <div className="flex gap-2">
          <div className="w-16 h-3 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
          <div className="w-16 h-3 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
          <div className="w-12 h-3 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
        </div>
        <div className="flex gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
          <div className="w-10 h-9 rounded-xl bg-neutral-200 dark:bg-neutral-800" />
          <div className="flex-1 h-9 rounded-xl bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

export default function MyTrips() {
  const toast = useToast();

  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [budgetFilter, setBudgetFilter] = useState("All");
  const [vibeFilter, setVibeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("recent");

  // Confirm modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTrips = useCallback(async () => {
    setIsLoading(true);
    try {
      const { trips: data } = await tripsAPI.getAll();
      setTrips(data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load trips.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const requestDelete = (tripId) => {
    setDeletingId(tripId);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await tripsAPI.delete(deletingId);
      setTrips((prev) => prev.filter((t) => (t._id || t.id) !== deletingId));
      toast.success("Trip deleted successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to delete trip.");
    } finally {
      setIsDeleting(false);
      setConfirmOpen(false);
      setDeletingId(null);
    }
  };

  // Filter + sort
  const filteredTrips = trips
    .filter((trip) => {
      const matchSearch = trip.destination.toLowerCase().includes(search.toLowerCase());
      const matchBudget = budgetFilter === "All" || trip.budget === budgetFilter;
      const matchVibe = vibeFilter === "All" || trip.travelStyle === vibeFilter;
      return matchSearch && matchBudget && matchVibe;
    })
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (sortBy === "alphabet") {
        return a.destination.localeCompare(b.destination);
      } else if (sortBy === "days-desc") {
        return Number(b.days) - Number(a.days);
      } else if (sortBy === "days-asc") {
        return Number(a.days) - Number(b.days);
      } else {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

  return (
    <div className="flex-grow flex flex-col space-y-6 text-left z-10 relative">

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={confirmOpen}
        title="Delete Trip"
        message="This will permanently delete this itinerary. This action cannot be undone."
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => { if (!isDeleting) { setConfirmOpen(false); setDeletingId(null); } }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-850 dark:text-white">
            My Trips
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1.5 font-light">
            Browse and manage all your AI-generated travel itineraries.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTrips}
            disabled={isLoading}
            className="p-2.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors disabled:opacity-50 cursor-pointer bg-white dark:bg-neutral-900"
            title="Refresh trips"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </button>
          <Link
            to="/dashboard/create"
            className="px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Itinerary</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="p-5 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="space-y-1.5 sm:col-span-2 text-left">
            <label className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1">
              <Search className="w-3.5 h-3.5 text-primary" /><span>Search Destination</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Kyoto, Dubai..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:border-primary focus:ring-primary/10 rounded-2xl focus:outline-none focus:ring-4 transition-all text-xs font-semibold text-neutral-800 dark:text-white"
            />
          </div>

          {/* Budget Filter */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1">Budget Tier</label>
            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-955 border border-neutral-200 dark:border-neutral-800 focus:border-primary rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-xs font-semibold text-neutral-700 dark:text-neutral-350 cursor-pointer"
            >
              <option value="All">All Budgets</option>
              <option value="Economy">Economy</option>
              <option value="Comfort">Comfort</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          {/* Vibe Filter */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1">
              <Compass className="w-3.5 h-3.5 text-primary" /><span>Travel Vibe</span>
            </label>
            <select
              value={vibeFilter}
              onChange={(e) => setVibeFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-955 border border-neutral-200 dark:border-neutral-800 focus:border-primary rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-xs font-semibold text-neutral-700 dark:text-neutral-350 cursor-pointer"
            >
              <option value="All">All Vibes</option>
              <option value="Adventure">Adventure</option>
              <option value="Relaxation">Relaxation</option>
              <option value="Cultural">Cultural</option>
              <option value="Foodie">Foodie</option>
              <option value="Romantic">Romantic</option>
              <option value="Backpacker">Backpacker</option>
            </select>
          </div>

          {/* Sort */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1 flex items-center space-x-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" /><span>Sort By</span>
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 bg-neutral-50 dark:bg-neutral-955 border border-neutral-200 dark:border-neutral-800 focus:border-primary rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-xs font-semibold text-neutral-700 dark:text-neutral-350 cursor-pointer"
            >
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="alphabet">Destination (A-Z)</option>
              <option value="days-desc">Days (High to Low)</option>
              <option value="days-asc">Days (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="pt-2">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <TripCardSkeleton key={i} />)}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredTrips.length > 0 ? (
              <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTrips.map((trip) => {
                  const tripId = trip._id || trip.id;
                  return (
                    <motion.div
                      layout
                      key={tripId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, y: 10 }}
                      transition={{ duration: 0.3 }}
                      className="group rounded-3xl overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/30 transition-all duration-300 flex flex-col shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:-translate-y-0.5"
                    >
                      {/* Photo */}
                      <div className="h-44 overflow-hidden relative">
                        <img
                          src={trip.image || `https://loremflickr.com/600/400/${encodeURIComponent(trip.destination?.split(',')[0].trim())},travel`}
                          alt={trip.destination}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] font-bold text-primary border border-white/10 uppercase tracking-wider">
                          {trip.travelStyle} Vibe
                        </div>
                        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] font-bold text-accent border border-white/10 uppercase tracking-wider">
                          {trip.foodPreference || "Local/Street"}
                        </div>
                        {trip.status && trip.status !== "completed" && (
                          <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded-lg bg-amber-550 text-[10px] font-bold text-white capitalize">
                            {trip.status}
                          </div>
                        )}
                      </div>

                      {/* Body */}
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4 text-neutral-800 dark:text-white">
                        <div>
                          <h3 className="font-extrabold text-neutral-800 dark:text-white text-base line-clamp-1">
                            {trip.destination}
                          </h3>
                          <div className="flex space-x-3 mt-3 text-xs text-neutral-500 dark:text-neutral-400 font-semibold">
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3.5 h-3.5 text-primary" /><span>{trip.days} Days</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <IndianRupee className="w-3.5 h-3.5 text-amber-500" /><span>{trip.budget}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Users className="w-3.5 h-3.5 text-primary" /><span>{trip.travelers}</span>
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
                          <button
                            onClick={() => requestDelete(tripId)}
                            className="p-2.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer bg-white dark:bg-neutral-900"
                            title="Delete itinerary"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/dashboard/trip/${tripId}`}
                            className="flex-grow px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-750 text-neutral-850 dark:text-neutral-200 font-bold rounded-2xl text-xs flex items-center justify-center space-x-1.5 transition-all border-none cursor-pointer"
                          >
                            <Eye className="w-4 h-4 text-primary" />
                            <span>Open Trip</span>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 border border-neutral-200 dark:border-neutral-800 rounded-3xl text-center space-y-4 max-w-sm mx-auto bg-neutral-50 dark:bg-neutral-900/30"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-neutral-800 dark:text-white">No itineraries found</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 px-4 font-light">
                    {trips.length > 0 ? "Try adjusting your filters." : "Create your first AI-powered trip."}
                  </p>
                </div>
                <Link
                  to="/dashboard/create"
                  className="px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs inline-flex items-center space-x-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" /><span>Create Trip</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

