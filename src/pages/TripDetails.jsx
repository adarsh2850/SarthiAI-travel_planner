import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Calendar, IndianRupee, Users, Clock, MapPin, Camera,
  Utensils, Moon, Compass, ShieldCheck, Sparkles,
  RefreshCw, Loader2, Coffee, Landmark, Eye, Wind, Droplets,
  Sun, Sunrise, Sunset, Copy, Check, Percent, Tag
} from "lucide-react";
import { tripsAPI } from "../config/api";
import { useToast } from "../components/ui/Toast";
import { travelService } from "../services/travelService";
import { cn } from "../utils/cn";
import MapComponent from "../components/MapComponent";

// Map icon string from Groq → Lucide component
const ICON_MAP = {
  "plane": Compass,
  "map-pin": MapPin,
  "coffee": Coffee,
  "landmark": Landmark,
  "sparkles": Sparkles,
  "image": Camera,
  "eye": Eye,
  "utensils": Utensils,
  "camera": Camera,
  "moon": Moon,
};

// Default high-quality hotel images for preview
const HOTEL_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1544097658-09b6183a8b6f?auto=format&fit=crop&w=600&q=80",
];

// Default places images
const PLACE_IMAGES = {
  "attraction": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
  "cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80",
  "restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
  "hidden gem": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80",
};

function getIcon(iconStr) {
  return ICON_MAP[iconStr] || MapPin;
}

const formatCost = (costStr) => {
  if (!costStr) return "Free";
  const str = String(costStr).trim();
  if (str.toLowerCase() === "free") return "Free";
  const num = parseFloat(str.replace(/[^\d.]/g, ""));
  if (isNaN(num)) return str;
  
  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
  
  if (str.includes("$")) {
    return inrFormatter.format(num * 83.5);
  }
  return inrFormatter.format(num);
};

function ActivitySkeleton() {
  return (
    <div className="p-5 rounded-3xl bg-neutral-50 dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-800 animate-pulse flex flex-col sm:flex-row gap-5">
      <div className="w-full sm:w-36 h-28 rounded-2xl bg-neutral-200 dark:bg-neutral-800 shrink-0" />
      <div className="flex-grow space-y-3">
        <div className="w-24 h-2.5 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
        <div className="w-48 h-4 bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
        <div className="pt-2 flex justify-between">
          <div className="w-20 h-2.5 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
          <div className="w-12 h-3 bg-[#FF385C]/20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function TripDetails() {
  const { id } = useParams();
  const toast = useToast();

  const [trip, setTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(1);
  const [regeneratingDay, setRegeneratingDay] = useState(null);
  
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  
  const [hotelSortBy, setHotelSortBy] = useState("rating"); // rating, price, distance
  const [placeTypeFilter, setPlaceTypeFilter] = useState("all"); // all, attraction, cafe, restaurant, hidden gem
  
  const [copiedCoupon, setCopiedCoupon] = useState("");

  const fetchTrip = useCallback(async () => {
    setIsLoading(true);
    try {
      const { trip: data } = await tripsAPI.getById(id);
      setTrip(data);
    } catch (err) {
      toast.error(err.message || "Failed to load trip details.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const fetchWeather = useCallback(async () => {
    setWeatherLoading(true);
    try {
      const data = await tripsAPI.getWeather(id);
      setWeather(data);
    } catch (err) {
      console.error("Failed to load weather data:", err);
    } finally {
      setWeatherLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTrip();
    fetchWeather();
  }, [fetchTrip, fetchWeather]);

  const handleRegenerateDay = async (dayNumber) => {
    setRegeneratingDay(dayNumber);
    try {
      const { trip: updated } = await tripsAPI.regenerateDay(id, dayNumber);
      setTrip(updated);
      toast.success(`Day ${dayNumber} regenerated successfully!`);
    } catch (err) {
      toast.error(err.message || "Failed to regenerate day.");
    } finally {
      setRegeneratingDay(null);
    }
  };

  const copyToClipboard = (couponCode) => {
    navigator.clipboard.writeText(couponCode);
    setCopiedCoupon(couponCode);
    toast.success(`Coupon "${couponCode}" copied to clipboard!`);
    setTimeout(() => setCopiedCoupon(""), 2000);
  };

  // ── Loading State ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex-grow flex flex-col space-y-8 z-10 relative">
        <div className="w-28 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-full animate-pulse" />
        <div className="h-64 sm:h-80 rounded-3xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="space-y-4">
          <ActivitySkeleton />
          <ActivitySkeleton />
        </div>
      </div>
    );
  }

  // ── Not Found ─────────────────────────────────────────────────────────────
  if (!trip) {
    return (
      <div className="py-20 text-center space-y-4">
        <h3 className="text-lg font-bold text-neutral-800 dark:text-white">Trip not found</h3>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">We couldn't retrieve the requested itinerary.</p>
        <Link to="/dashboard/trips" className="text-xs font-bold text-[#FF385C] hover:underline">
          Return to My Trips
        </Link>
      </div>
    );
  }

  const aiDays = trip.itinerary?.days || [];
  const dayTabs = Array.from({ length: Number(trip.days || 1) }, (_, i) => i + 1);

  const currentDayData = aiDays.find((d) => d.day === activeDay);
  const currentEvents = currentDayData?.events || [];

  // Sort Hotels
  const sortedHotels = [...(trip.hotels || [])].sort((a, b) => {
    if (hotelSortBy === "rating") return b.rating - a.rating;
    if (hotelSortBy === "price") return a.pricePerNight - b.pricePerNight;
    if (hotelSortBy === "distance") {
      const distA = parseFloat(a.distance) || 0;
      const distB = parseFloat(b.distance) || 0;
      return distA - distB;
    }
    return 0;
  });

  // Filter Places
  const filteredPlaces = (trip.places || []).filter(place => {
    if (placeTypeFilter === "all") return true;
    return place.type?.toLowerCase() === placeTypeFilter;
  });

  // Budget calculations
  const totalBudgetSavings = (trip.budgetAlternatives || []).reduce((sum, item) => sum + (Number(item.savings) || 0), 0);

  // Reality Check
  const check = travelService.getRealityCheck(trip.destination);
  const isAvoid = check.score < 50;
  const isCaution = check.score >= 50 && check.score < 75;

  return (
    <div className="flex-grow flex flex-col space-y-8 text-left z-10 relative pb-24">
      {/* Back button */}
      <div>
        <Link
          to="/dashboard/trips"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-neutral-450 dark:text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors uppercase tracking-widest pl-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My Trips</span>
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-neutral-900 h-64 sm:h-80 shadow-md">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-65 filter blur-xs scale-102"
          style={{ backgroundImage: `url('${trip.image || `https://loremflickr.com/1200/600/${encodeURIComponent(trip.destination?.split(',')[0].trim())},travel`}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        <div className="absolute bottom-6 left-6 right-6 text-white space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF385C] flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#FF385C]" />
              <span>Premium Travel Platform</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold mt-0.5">{trip.destination}</h1>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="flex items-center space-x-1.5 bg-white/20 dark:bg-neutral-800/60 px-3.5 py-1.5 rounded-2xl backdrop-blur-md border border-transparent shadow-sm">
              <Calendar className="w-4 h-4 text-[#FF385C]" /><span>{trip.days} Days</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/20 dark:bg-neutral-800/60 px-3.5 py-1.5 rounded-2xl backdrop-blur-md border border-transparent shadow-sm">
              <IndianRupee className="w-4 h-4 text-amber-400" /><span>{trip.budget} Budget</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/20 dark:bg-neutral-800/60 px-3.5 py-1.5 rounded-2xl backdrop-blur-md border border-transparent shadow-sm">
              <Users className="w-4 h-4 text-[#00A699]" /><span>{trip.travelers}</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/20 dark:bg-neutral-800/60 px-3.5 py-1.5 rounded-2xl backdrop-blur-md border border-transparent shadow-sm">
              <Compass className="w-4 h-4 text-sky-400" /><span>{trip.travelStyle} Vibe</span>
            </span>
            <span className="flex items-center space-x-1.5 bg-white/20 dark:bg-neutral-800/60 px-3.5 py-1.5 rounded-2xl backdrop-blur-md border border-transparent shadow-sm">
              <Utensils className="w-4 h-4 text-[#FF5A5F]" /><span>{trip.foodPreference || "Local/Street"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Reality Check & Weather Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Destination Reality Check */}
        <div className={cn(
          "p-6 rounded-3xl border shadow-sm bg-white dark:bg-neutral-900 lg:col-span-7 flex flex-col justify-between relative overflow-hidden",
          isAvoid ? "border-rose-200 dark:border-rose-950/40" : isCaution ? "border-amber-200 dark:border-amber-950/40" : "border-emerald-200 dark:border-emerald-950/40"
        )}>
          <div className="space-y-4 text-left">
            <div className="flex items-center space-x-2">
              <ShieldCheck className={cn("w-5 h-5 shrink-0", isAvoid ? "text-rose-500" : isCaution ? "text-amber-500" : "text-emerald-500")} />
              <h4 className="font-extrabold text-base text-neutral-800 dark:text-white">
                Safety & Crowd Index
              </h4>
              <span className={cn(
                "text-[10px] uppercase font-bold px-2 py-0.5 rounded-md",
                isAvoid ? "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400" : isCaution ? "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
              )}>
                {check.status} ({check.score}/100)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-1">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-neutral-450 dark:text-neutral-500 tracking-wider block">Crowd Density ({check.crowdLevel})</span>
                <p className="text-xs text-neutral-550 dark:text-neutral-400 font-light leading-relaxed">{check.crowdAlert}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-neutral-450 dark:text-neutral-500 tracking-wider block">Local Scams</span>
                <ul className="space-y-0.5 list-disc list-inside">
                  {check.scamAlerts.map((scam, idx) => (
                    <li key={idx} className="text-xs text-neutral-550 dark:text-neutral-400 font-light truncate" title={scam}>{scam}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-neutral-450 dark:text-neutral-500 tracking-wider block">Climatic Warning</span>
                <p className="text-xs text-neutral-550 dark:text-neutral-400 font-light leading-relaxed">{check.weatherAdvisory}</p>
              </div>
            </div>
          </div>
          <div className="border-t border-neutral-100 dark:border-neutral-800 pt-3 mt-4 flex justify-between items-center text-xs">
            <span className="text-neutral-400">Destination Eco Score</span>
            <span className="font-black text-emerald-600">{check.ecoScore}/100</span>
          </div>
        </div>

        {/* Live Weather Widget */}
        <div className="p-6 rounded-3xl border border-neutral-250 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-base text-neutral-800 dark:text-white flex items-center space-x-1.5">
              <Sun className="w-5 h-5 text-amber-500 animate-spin-slow" />
              <span>Live Weather Forecast</span>
            </h4>
            {weather?.isFallback && (
              <span className="text-[9px] font-black uppercase text-amber-500 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md">Simulated</span>
            )}
          </div>

          {weatherLoading ? (
            <div className="flex-grow flex items-center justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-[#FF385C]" />
            </div>
          ) : weather ? (
            <div className="space-y-4 mt-3">
              {/* Current Temperature Details */}
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <img 
                    src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
                    alt={weather.description} 
                    className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-full shrink-0" 
                  />
                  <div>
                    <h5 className="text-2xl font-black">{weather.temp}°C</h5>
                    <p className="text-[11px] capitalize text-neutral-400 font-medium">{weather.description} (Feels like {weather.feelsLike}°C)</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] text-neutral-500 dark:text-neutral-400 font-semibold border-l border-neutral-100 dark:border-neutral-800 pl-4">
                  <div className="flex items-center space-x-1"><Droplets className="w-3.5 h-3.5 text-sky-400" /><span>Hum: {weather.humidity}%</span></div>
                  <div className="flex items-center space-x-1"><Wind className="w-3.5 h-3.5 text-neutral-400" /><span>Wind: {weather.windSpeed} km/h</span></div>
                  <div className="flex items-center space-x-1"><Sunrise className="w-3.5 h-3.5 text-amber-400" /><span>SR: {weather.sunrise}</span></div>
                  <div className="flex items-center space-x-1"><Sunset className="w-3.5 h-3.5 text-[#FF5A5F]" /><span>SS: {weather.sunset}</span></div>
                </div>
              </div>

              {/* 5-day forecast */}
              <div className="border-t border-neutral-100 dark:border-neutral-850 pt-3 flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                {weather.forecast.map((f, idx) => (
                  <div key={idx} className="flex-1 min-w-[70px] p-2 bg-neutral-50 dark:bg-neutral-900/40 rounded-2xl border border-neutral-200/50 dark:border-neutral-800/60 text-center shrink-0">
                    <span className="text-[9px] font-bold text-neutral-450 block truncate">{f.date}</span>
                    <img 
                      src={`https://openweathermap.org/img/wn/${f.icon}.png`} 
                      alt={f.description} 
                      className="w-8 h-8 mx-auto" 
                    />
                    <span className="text-xs font-black text-neutral-800 dark:text-white">{f.temp}°C</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500 py-6 text-center">Unable to load weather forecast.</p>
          )}
        </div>
      </div>

      {/* Itinerary Board & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Schedule and Switcher */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-3xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider pl-1">
              Itinerary Schedule
            </h3>
            <div className="grid grid-cols-4 lg:grid-cols-1 gap-2">
              {dayTabs.map((dayNum) => {
                const isActive = activeDay === dayNum;
                const hasData = aiDays.some((d) => d.day === dayNum);
                return (
                  <button
                    key={dayNum}
                    onClick={() => setActiveDay(dayNum)}
                    className={cn(
                      "py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center lg:justify-start lg:px-4 space-x-2 transition-all cursor-pointer",
                      isActive
                        ? "bg-[#FF385C] text-white shadow-md shadow-[#FF385C]/15"
                        : "bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FF385C]/20 dark:hover:bg-[#FF385C]/35 text-neutral-600 dark:text-neutral-350"
                    )}
                  >
                    <span>Day {dayNum}</span>
                    {!hasData && <span className="hidden lg:inline text-[9px] opacity-60 ml-auto">—</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: Timeline Events */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex justify-between items-center pl-1">
            <div>
              <h3 className="text-xl font-bold text-neutral-800 dark:text-white">Day {activeDay} Schedule</h3>
              {currentDayData?.title && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 font-medium">{currentDayData.title}</p>
              )}
            </div>
            <button
              onClick={() => handleRegenerateDay(activeDay)}
              disabled={regeneratingDay === activeDay}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-neutral-600 dark:text-neutral-350 hover:text-[#FF385C] dark:hover:text-[#FF385C] hover:bg-neutral-50 dark:hover:bg-neutral-800 bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              title="Regenerate this day with AI"
            >
              {regeneratingDay === activeDay ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">Regenerate</span>
            </button>
          </div>

          <div className="relative pl-6 space-y-6 border-l border-neutral-200 dark:border-neutral-800 ml-3.5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDay}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {regeneratingDay === activeDay ? (
                  <>
                    <ActivitySkeleton />
                    <ActivitySkeleton />
                  </>
                ) : currentEvents.length > 0 ? (
                  currentEvents.map((event, idx) => {
                    const SlotIcon = getIcon(event.icon);
                    return (
                      <div key={idx} className="relative group/timeline text-left text-neutral-800 dark:text-white">
                        {/* Timeline dot */}
                        <div className="absolute top-2 left-[-39px] w-7.5 h-7.5 rounded-full bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 flex items-center justify-center text-[#FF385C] group-hover/timeline:border-[#FF385C] group-hover/timeline:text-[#FF385C] transition-all shadow-sm z-10">
                          <SlotIcon className="w-3.5 h-3.5" />
                        </div>

                        <div className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 hover:border-[#FF385C]/30 flex flex-col gap-3.5 transition-all shadow-sm hover:shadow-md">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase font-bold text-[#FF385C] tracking-wider">
                                {event.time}
                              </span>
                              {event.duration && (
                                <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 flex items-center space-x-1">
                                  <Clock className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
                                  <span>{event.duration}</span>
                                </span>
                              )}
                            </div>

                            <h4 className="font-extrabold text-neutral-800 dark:text-white text-sm">{event.title}</h4>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light mt-1">
                              {event.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850/60 flex justify-between items-center text-xs font-bold">
                            <span className="text-neutral-450 uppercase">Estimated Cost</span>
                            <span className="text-[#FF385C]">{formatCost(event.cost)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-16 text-center space-y-4 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl bg-neutral-50 dark:bg-neutral-900/30">
                    <MapPin className="w-10 h-10 text-neutral-450 mx-auto" />
                    <div>
                      <h4 className="font-bold text-neutral-800 dark:text-white">No itinerary for Day {activeDay}</h4>
                      <p className="text-xs text-neutral-550 dark:text-neutral-450 mt-1">Click Regenerate to compile Day {activeDay}.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Side: Interactive Map */}
        <div className="lg:col-span-4 h-[450px] lg:h-[500px] lg:sticky lg:top-6">
          <MapComponent 
            center={trip.coordinates} 
            events={currentEvents} 
            hotels={trip.hotels} 
            places={trip.places} 
            activeDay={activeDay} 
          />
        </div>
      </div>

      {/* Row: Smart Hotel Recommendations & Places Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        {/* Smart Hotel Recommendations (6 columns) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-neutral-800 dark:text-white flex items-center space-x-1.5">
                <Compass className="w-5 h-5 text-sky-400" />
                <span>Smart Hotel Recommendations</span>
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">Top stays matching your budget tier (INR prices)</p>
            </div>
            <div className="flex items-center space-x-2 text-xs bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl shrink-0">
              <span className="text-[10px] text-neutral-400 font-bold uppercase pl-1.5">Sort:</span>
              <select
                value={hotelSortBy}
                onChange={(e) => setHotelSortBy(e.target.value)}
                className="bg-transparent text-foreground text-xs font-bold focus:outline-none cursor-pointer pr-1"
              >
                <option value="rating" className="bg-card text-foreground">Rating</option>
                <option value="price" className="bg-card text-foreground">Price</option>
                <option value="distance" className="bg-card text-foreground">Distance</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden">
            {sortedHotels.length > 0 ? (
              sortedHotels.map((hotel, idx) => (
                <div key={idx} className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 hover:border-[#FF385C]/35 transition-all shadow-sm flex gap-4">
                  <div 
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-cover bg-center shrink-0 border border-neutral-100 dark:border-neutral-800"
                    style={{ backgroundImage: `url('${HOTEL_IMAGES[idx % HOTEL_IMAGES.length]}')` }}
                  />
                  <div className="flex-grow flex flex-col justify-between text-xs">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-sm text-neutral-800 dark:text-white line-clamp-1">{hotel.name}</h4>
                        <span className="font-bold text-amber-500 flex items-center shrink-0 ml-2">★ {hotel.rating}</span>
                      </div>
                      <p className="text-[10px] text-neutral-400 mt-0.5">{hotel.distance}</p>
                      
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {hotel.amenities?.slice(0, 3).map((am, aIdx) => (
                          <span key={aIdx} className="text-[9px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-350 px-2 py-0.5 rounded-full font-medium">
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850 mt-2.5 flex justify-between items-center">
                      <span className="font-black text-emerald-600 text-sm">
                        {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(hotel.pricePerNight)}/night
                      </span>
                      <a 
                        href={`https://www.agoda.com/search?query=${encodeURIComponent(hotel.name + " " + trip.destination.split(",")[0].trim())}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-1.5 bg-[#FF385C] hover:bg-[#FF5A5F] text-white text-[10px] font-extrabold rounded-xl transition-all shadow-sm cursor-pointer border-none text-center no-underline inline-block"
                      >
                        Book Now
                      </a>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-neutral-500 py-8 text-center bg-neutral-50 dark:bg-neutral-900/30 rounded-3xl">No hotel recommendations found.</p>
            )}
          </div>
        </div>

        {/* Place Recommendations (6 columns) */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <h3 className="text-lg font-black text-neutral-800 dark:text-white flex items-center space-x-1.5">
              <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
              <span>Place Recommendations</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">Top curated coordinates based on travel style and budget</p>
          </div>

          {/* Place Category Filter Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
            {[
              { id: "all", label: "All Sights" },
              { id: "attraction", label: "Attractions" },
              { id: "cafe", label: "Cafes" },
              { id: "restaurant", label: "Restaurants" },
              { id: "hidden gem", label: "Hidden Gems" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setPlaceTypeFilter(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-bold shrink-0 transition-all border cursor-pointer",
                  placeTypeFilter === tab.id
                    ? "bg-[#00A699] text-white border-transparent shadow-sm"
                    : "bg-white dark:bg-neutral-900 text-neutral-550 dark:text-neutral-400 border-neutral-250 dark:border-neutral-800 hover:bg-neutral-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden">
            {filteredPlaces.length > 0 ? (
              filteredPlaces.map((place, idx) => (
                <div key={idx} className="rounded-3xl border border-neutral-250 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden flex flex-col justify-between">
                  <div 
                    className="h-32 w-full bg-cover bg-center border-b border-neutral-100 dark:border-neutral-850"
                    style={{ backgroundImage: `url('${PLACE_IMAGES[place.type?.toLowerCase()] || PLACE_IMAGES.attraction}')` }}
                  />
                  <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                          {place.type}
                        </span>
                        <span className="text-[10px] font-bold text-amber-500">★ {place.rating}</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-neutral-800 dark:text-white line-clamp-1">{place.name}</h4>
                      <p className="text-[10px] text-neutral-550 dark:text-neutral-400 font-light leading-normal line-clamp-3">
                        {place.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850 flex justify-between items-center text-[10px] font-bold">
                      <span className="text-neutral-400">Est. Cost:</span>
                      <span className="text-[#00A699]">{formatCost(place.cost)}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center text-neutral-500 bg-neutral-50 dark:bg-neutral-900/30 rounded-3xl sm:col-span-2">
                No place recommendations for this category.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row: Budget Optimizer & Exclusive Coupons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        {/* Budget Optimizer (7 columns) */}
        <div className="p-6 rounded-3xl border border-neutral-250 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-neutral-800 dark:text-white flex items-center space-x-1.5">
                <Percent className="w-5 h-5 text-emerald-500" />
                <span>Budget Optimizer Advice</span>
              </h3>
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1 rounded-xl flex items-center gap-1">
                <IndianRupee className="w-3 h-3" />
                Save {new Intl.NumberFormat("en-IN", { style: "decimal", maximumFractionDigits: 0 }).format(totalBudgetSavings)} Total!
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1 font-light leading-relaxed">Cheaper dynamic swaps proposed by Sarthi AI to optimize your travel wallet.</p>

            <div className="space-y-3.5 mt-5">
              {trip.budgetAlternatives?.map((alt, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-200/60 dark:border-neutral-800/60 flex flex-col gap-1.5 text-xs text-left">
                  <div className="flex justify-between items-start font-bold">
                    <span className="text-rose-500 line-through truncate max-w-[45%]" title={alt.original}>{alt.original}</span>
                    <span className="text-emerald-500 truncate max-w-[45%]" title={alt.alternative}>➔ {alt.alternative}</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 font-light leading-relaxed">{alt.reason}</p>
                  <div className="text-[10px] font-bold text-emerald-600 text-right pt-0.5 border-t border-neutral-100/70 dark:border-neutral-850/60">
                    Saved {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(alt.savings)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coupons Panel (5 columns) */}
        <div className="p-6 rounded-3xl border border-neutral-250 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-neutral-800 dark:text-white flex items-center space-x-1.5">
              <Tag className="w-5 h-5 text-amber-500" />
              <span>Sarthi Exclusive Offers</span>
            </h3>
            <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-1 font-light leading-relaxed">Copy verified coupons to claim affiliate booking markdowns.</p>
            
            <div className="space-y-4 mt-5">
              {[
                { code: "SARTHI10", desc: "Get 10% flat discount on Sarthi boutique hotels worldwide.", badge: "10% OFF" },
                { code: "WEEKEND500", desc: "Save flat ₹500 on weekend restaurant culinary bookings.", badge: "₹500 OFF" },
                { code: "LUX15", desc: "Save 15% on high-end luxury vacation resorts and spas.", badge: "15% LUXURY" },
              ].map((coupon, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-gradient-to-r from-neutral-50 to-white dark:from-neutral-900/40 dark:to-neutral-900 border border-neutral-200 dark:border-neutral-800 flex justify-between items-center gap-4 hover:scale-[1.01] transition-transform">
                  <div className="space-y-1 text-left flex-grow">
                    <div className="flex items-center space-x-2">
                      <span className="text-[9px] uppercase font-black text-[#FF385C] bg-[#FF385C]/5 px-2 py-0.5 rounded border border-[#FF385C]/15">{coupon.badge}</span>
                    </div>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-normal font-light pt-0.5">{coupon.desc}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(coupon.code)}
                    className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-primary text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 cursor-pointer shadow-sm hover:text-[#FF385C] shrink-0"
                  >
                    {copiedCoupon === coupon.code ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Bar: Affiliate Booking Actions */}
      <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="bg-white/95 dark:bg-neutral-900/95 border border-neutral-250 dark:border-neutral-800 p-3 rounded-full shadow-2xl flex items-center space-x-3 pointer-events-auto backdrop-blur-md">
          <span className="text-[10px] uppercase font-black text-neutral-400 tracking-wider pl-4 hidden md:inline border-r border-neutral-100 dark:border-neutral-850 pr-4">Book with partners:</span>
          
          <a 
            href={`https://www.agoda.com/search?query=${encodeURIComponent("Hotels in " + trip.destination.split(",")[0].trim())}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-[#FF385C] hover:bg-[#FF5A5F] text-white text-xs font-black rounded-full transition-all cursor-pointer shadow-md hover:-translate-y-0.5 border-none text-center no-underline"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Book Hotel</span>
          </a>
          
          <button 
            onClick={() => toast.success(`Redirecting to Skyscanner for cheap flight itineraries...`)}
            className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-[#00A699] hover:opacity-90 text-white text-xs font-black rounded-full transition-all cursor-pointer shadow-md hover:-translate-y-0.5 border-none"
          >
            <Compass className="w-3.5 h-3.5 rotate-45" />
            <span>Book Flight</span>
          </button>
          
          <button 
            onClick={() => toast.success(`Redirecting to OpenTable/Zomato tables reservation...`)}
            className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-full transition-all cursor-pointer shadow-md hover:-translate-y-0.5 border-none"
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Book Restaurant</span>
          </button>
        </div>
      </div>
    </div>
  );
}
