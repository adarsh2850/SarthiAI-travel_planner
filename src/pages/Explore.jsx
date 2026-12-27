import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Compass, Star, ArrowRight, Sparkles, ShieldCheck, Heart, Gem, Loader2 } from "lucide-react";
import { travelService } from "../services/travelService";
import { useAuth } from "../context/AuthContext";
import { userAPI, tripsAPI } from "../config/api";
import { cn } from "../utils/cn";

const destinationMoods = {
  "Tokyo, Japan": ["Backpacking", "Food", "Family"],
  "Amalfi Coast, Italy": ["Luxury", "Romantic"],
  "Swiss Alps, Switzerland": ["Adventure", "Luxury", "Family"],
  "Kyoto, Japan": ["Romantic", "Food"],
  "Reykjavik, Iceland": ["Adventure", "Family"],
  "Bali, Indonesia": ["Romantic", "Backpacking", "Food"],
  "Paris, France": ["Luxury", "Romantic", "Food"],
  "Dubai, UAE": ["Luxury", "Family"],
  "Goa, India": ["Backpacking", "Food"],
  "Manali, India": ["Adventure", "Backpacking", "Family"],
};

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();
  
  const searchParamQuery = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(searchParamQuery);
  const [selectedMood, setSelectedMood] = useState("all");
  const [filteredDestinations, setFilteredDestinations] = useState([]);
  const [activeCheckId, setActiveCheckId] = useState(null);
  const [loadingBucket, setLoadingBucket] = useState({});

  const moods = [
    { id: "all", label: "All Moods", emoji: "🌎" },
    { id: "Adventure", label: "Adventure", emoji: "🧗" },
    { id: "Luxury", label: "Luxury", emoji: "💎" },
    { id: "Romantic", label: "Romantic", emoji: "💖" },
    { id: "Backpacking", label: "Backpacking", emoji: "🎒" },
    { id: "Food", label: "Food Explorer", emoji: "🍜" },
    { id: "Family", label: "Family Friendly", emoji: "👨‍👩‍👧‍👦" },
  ];

  const hiddenGems = [
    {
      id: "gem-1",
      title: "Hallstatt, Austria",
      rating: 4.8,
      price: 91850,
      image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80",
      tag: "Historic",
      description: "A fairytale alpine village on Lake Hallstatt, known for its 16th-century houses and salt mine.",
      highlights: ["Lake Ferries", "Skywalk Viewpoint", "Historic Salt Mine", "Bone House"],
      moods: ["Romantic", "Family"],
    },
    {
      id: "gem-2",
      title: "Chefchaouen, Morocco",
      rating: 4.7,
      price: 54275,
      image: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=600&q=80",
      tag: "Cultural",
      description: "Morocco's famous 'Blue Pearl' nestled in the Rif Mountains, filled with cobblestone alleys.",
      highlights: ["Blue Medina", "Rif Mountain Hike", "Spanish Mosque", "Kasbah Museum"],
      moods: ["Backpacking", "Adventure"],
    },
    {
      id: "gem-3",
      title: "Gili Islands, Indonesia",
      rating: 4.9,
      price: 48430,
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
      tag: "Coastal",
      description: "Three tiny paradise islands in Lombok, completely free of cars and motorized vehicles.",
      highlights: ["Snorkeling with Turtles", "Beachside Cinema", "Island Bicycle Tour", "Sunset Swings"],
      moods: ["Romantic", "Backpacking", "Food"],
    },
    {
      id: "gem-4",
      title: "Kotor, Montenegro",
      rating: 4.75,
      price: 79325,
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      tag: "Adventure",
      description: "A dramatic bay surrounded by limestone cliffs, medieval fortresses, and Venetian castles.",
      highlights: ["Kotor Fortress Climb", "Our Lady of the Rocks", "Old Town Cats Museum", "Bay Kayaking"],
      moods: ["Adventure", "Romantic"],
    }
  ];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchResult, setSearchResult] = useState(null);

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });

  const formatCurrency = (val) => {
    if (val === undefined || val === null) return "N/A";
    if (typeof val === "number") {
      return inrFormatter.format(val);
    }
    const str = String(val).trim();
    if (str.toLowerCase() === "free") return "Free";
    
    const num = parseFloat(str.replace(/[^\d.]/g, ""));
    if (isNaN(num)) return str;
    
    if (str.includes("$")) {
      return inrFormatter.format(num * 83.5);
    }
    return inrFormatter.format(num);
  };

  useEffect(() => {
    setSearchQuery(searchParamQuery);
    if (searchParamQuery) {
      const runSearch = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await tripsAPI.explore(searchParamQuery);
          setSearchResult(data);
        } catch (err) {
          console.error("Explore API error:", err);
          setError(err.message || "Failed to fetch suggestions.");
          setSearchResult(null);
        } finally {
          setLoading(false);
        }
      };
      runSearch();
    } else {
      setSearchResult(null);
    }
  }, [searchParamQuery]);

  useEffect(() => {
    let results = travelService.searchDestinations("");

    if (selectedMood !== "all") {
      results = results.filter((dest) => {
        const allowedMoods = destinationMoods[dest.title] || [];
        return allowedMoods.includes(selectedMood) || dest.tag === selectedMood;
      });
    }

    setFilteredDestinations(results);
  }, [selectedMood]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!val) {
      searchParams.delete("search");
      setSearchParams(searchParams);
      setSearchResult(null);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResult(null);
      return;
    }
    setSearchParams({ search: searchQuery.trim() });
  };

  const handlePlanClick = (destinationTitle) => {
    navigate(`/dashboard/create?destination=${encodeURIComponent(destinationTitle)}`);
  };

  const toggleBucketList = async (destinationTitle) => {
    if (!isAuthenticated) {
      navigate("/login?redirect=explore");
      return;
    }

    const currentBucket = user.bucketList || [];
    const isAdded = currentBucket.includes(destinationTitle);
    
    setLoadingBucket((prev) => ({ ...prev, [destinationTitle]: true }));

    try {
      let updatedBucket;
      if (isAdded) {
        const res = await userAPI.removeFromBucketList(destinationTitle);
        updatedBucket = res.bucketList;
      } else {
        const res = await userAPI.addToBucketList(destinationTitle);
        updatedBucket = res.bucketList;
      }
      updateUser({ bucketList: updatedBucket });
    } catch (err) {
      console.error("Failed to update bucket list:", err);
    } finally {
      setLoadingBucket((prev) => ({ ...prev, [destinationTitle]: false }));
    }
  };

  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10 text-left">
      
      {/* Subtle Ambient Background Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[10%] left-[-15%] w-[500px] h-[500px] bg-primary/5 blur-[130px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-15%] w-[500px] h-[500px] bg-accent/5 blur-[130px] rounded-full" />
      </div>

      {/* Header section with Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-neutral-100 dark:border-neutral-800 pb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center space-x-1 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>Premium Inspiration Hub</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-850 dark:text-white flex items-center space-x-3">
            <Compass className="w-8 h-8 text-primary" />
            <span>Discover Inspirations</span>
          </h1>
          <p className="text-neutral-500 dark:text-neutral-450 text-sm mt-2 max-w-xl font-light">
            Browse trending coordinates, select your vibes, or search any destination dynamically with Groq AI.
          </p>
        </div>

        {/* Text Search Box */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400 dark:text-neutral-500" />
          <input
            type="text"
            placeholder="Search city/destination, press Enter..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-11 pr-4 py-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:border-primary focus:ring-primary/10 rounded-2xl focus:outline-none focus:ring-4 transition-all text-xs font-semibold text-neutral-800 dark:text-white shadow-sm"
          />
        </form>
      </div>

      {/* Travel Mood Selector */}
      <div className="mb-8">
        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 block mb-3.5">Filter Curated Moods</span>
        <div className="flex space-x-3 overflow-x-auto scrollbar-none pb-2">
          {moods.map((mood) => {
            const isSelected = selectedMood === mood.id;
            return (
              <button
                key={mood.id}
                onClick={() => setSelectedMood(mood.id)}
                className={cn(
                  "relative px-4 py-2.5 rounded-2xl text-xs font-extrabold tracking-wide transition-all duration-300 whitespace-nowrap border cursor-pointer flex items-center space-x-2",
                  isSelected
                    ? "text-primary bg-primary/15 border-primary"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 bg-neutral-100 dark:bg-neutral-800 border-none"
                )}
              >
                <span className="text-sm">{mood.emoji}</span>
                <span>{mood.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Container */}
      <div className="mb-14">
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
            <p className="text-sm text-neutral-500 dark:text-neutral-450 font-light animate-pulse">
              Sarthi AI is scanning coordinates and generating custom vibes...
            </p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-4 bg-rose-500/10 border border-rose-500/20 rounded-3xl max-w-md mx-auto">
            <h3 className="text-sm font-bold text-rose-500">AI Explorer Search Issue</h3>
            <p className="text-xs text-rose-450 font-light leading-relaxed">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setSearchQuery("");
                setSearchParams({});
                setSearchResult(null);
              }}
              className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-xl text-xs font-bold border-none cursor-pointer"
            >
              Reset Search
            </button>
          </div>
        ) : searchResult ? (
          <div className="space-y-10">
            {/* City Overview Hero Card */}
            <div className="relative rounded-3xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-[0_12px_36px_rgba(0,0,0,0.04)] p-8 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-4 max-w-2xl text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                    {searchResult.tag || "Vibrant Destination"}
                  </span>
                  <div className="px-2.5 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs font-bold text-neutral-800 dark:text-white flex items-center space-x-1">
                    <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                    <span>{searchResult.rating || 4.8}</span>
                  </div>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-850 dark:text-white">
                  {searchResult.title}
                </h2>
                <p className="text-neutral-500 dark:text-neutral-450 text-sm leading-relaxed font-light">
                  {searchResult.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(searchResult.moods || []).map((mood, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-405 font-semibold">
                      #{mood}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col items-stretch md:items-end justify-between self-stretch md:self-auto gap-4">
                <div>
                  <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block uppercase font-bold tracking-wider">Est Daily Budget</span>
                  <span className="text-2xl font-black text-primary">{formatCurrency(searchResult.price)}</span>
                </div>
                <button
                  onClick={() => handlePlanClick(searchResult.title)}
                  className="px-6 py-3 btn-primary font-bold text-sm flex items-center justify-center space-x-2 transition-all shadow-sm border-none cursor-pointer rounded-2xl"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>Plan Itinerary for {searchResult.title}</span>
                </button>
              </div>
            </div>

            {/* Recommendations Section */}
            <div className="space-y-6">
              <h3 className="text-xl font-extrabold text-neutral-850 dark:text-white flex items-center space-x-2">
                <Compass className="w-5 h-5 text-primary animate-spin" style={{ animationDuration: "12s" }} />
                <span>AI Recommendations in {searchResult.title}</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(searchResult.recommendations || []).map((rec, idx) => (
                  <div
                    key={idx}
                    className="group relative rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 flex flex-col justify-between hover:border-primary/30 transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 text-left"
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <span className={cn(
                          "px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider",
                          rec.type === "Attraction" && "bg-blue-500/10 text-blue-500",
                          rec.type === "Cafe" && "bg-amber-500/10 text-amber-500",
                          rec.type === "Restaurant" && "bg-rose-500/10 text-rose-500",
                          rec.type === "Hidden Gem" && "bg-purple-500/10 text-purple-500",
                          rec.type === "Activity" && "bg-emerald-500/10 text-emerald-500"
                        )}>
                          {rec.type}
                        </span>
                        <div className="text-xs font-bold text-[#FACC15] flex items-center space-x-0.5">
                          <span>★</span>
                          <span>{rec.rating || 4.7}</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-base text-neutral-850 dark:text-white group-hover:text-primary transition-colors">
                          {rec.name}
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1.5 leading-relaxed font-light">
                          {rec.description}
                        </p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between mt-5">
                      <div>
                        <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block uppercase font-bold tracking-wider">Est Cost</span>
                        <span className="text-sm font-extrabold text-neutral-805 dark:text-white">
                          {formatCurrency(rec.cost)}
                        </span>
                      </div>
                      <button
                        onClick={() => handlePlanClick(searchResult.title)}
                        className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-800 dark:text-neutral-200 text-[10px] font-extrabold border-none cursor-pointer transition-colors"
                      >
                        Add to Plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-extrabold text-neutral-850 dark:text-white mb-6 flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Curated Inspiration Spotlights</span>
            </h2>

            {filteredDestinations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDestinations.map((destination) => {
                  const isBucket = user?.bucketList?.includes(destination.title);
                  const isLoading = loadingBucket[destination.title];
                  return (
                    <motion.div
                      layout
                      key={destination.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="group rounded-3xl overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-primary/30 flex flex-col relative transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:-translate-y-0.5"
                    >
                      {/* Reality Check Overlay Report */}
                      {activeCheckId === destination.id && (() => {
                        const check = travelService.getRealityCheck(destination.title);
                        return (
                          <div className="absolute inset-0 bg-white/98 dark:bg-neutral-905/98 backdrop-blur-md z-20 p-6 flex flex-col justify-between text-left">
                            <div className="space-y-4">
                              <div className="flex justify-between items-center border-b pb-2 border-neutral-100 dark:border-neutral-800">
                                <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider flex items-center space-x-1">
                                  <ShieldCheck className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                                  <span>Reality Report</span>
                                </span>
                                <span className={cn(
                                  "text-[10px] px-2 py-0.5 rounded-full font-bold",
                                  check.score < 50 
                                    ? "bg-rose-50 text-rose-600" 
                                    : check.score < 75 
                                      ? "bg-amber-50 text-amber-600" 
                                      : "bg-emerald-50 text-emerald-600"
                                )}>
                                  Score: {check.score}/100
                                </span>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Crowd Alert ({check.crowdLevel})</span>
                                <p className="text-xs text-neutral-600 dark:text-neutral-400 font-light leading-relaxed">
                                  {check.crowdAlert}
                                </p>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Scam Risks to Avoid</span>
                                <ul className="space-y-1">
                                  {check.scamAlerts.map((scam, i) => (
                                    <li key={i} className="text-xs text-neutral-500 dark:text-neutral-450 list-disc list-inside font-light leading-tight">
                                      {scam}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Weather Risks</span>
                                <p className="text-xs text-neutral-550 dark:text-neutral-400 font-light leading-tight">
                                  {check.weatherAdvisory}
                                </p>
                              </div>
                            </div>

                            <div className="flex justify-between items-center pt-2.5 border-t border-neutral-100 dark:border-neutral-800">
                              <span className="text-[10px] text-emerald-600 font-bold">Eco Rating: {check.ecoScore}/100</span>
                              <button
                                onClick={(e) => { e.stopPropagation(); setActiveCheckId(null); }}
                                className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-305 font-bold text-[9px] uppercase border-none cursor-pointer transition-all"
                              >
                                Close Check
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Image Container */}
                      <div className="h-56 overflow-hidden relative">
                        <img
                          src={destination.image}
                          alt={destination.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-primary border border-white/10">
                          {destination.tag}
                        </div>
                        <div className="absolute top-4 right-4 flex items-center space-x-1.5">
                          {/* Reality check button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveCheckId(activeCheckId === destination.id ? null : destination.id);
                            }}
                            className="p-1.5 rounded-xl bg-black/60 backdrop-blur-md text-xs font-bold text-orange-400 hover:text-orange-350 flex items-center space-x-1 border border-white/10 transition-colors cursor-pointer"
                            title="Reality Check"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>

                          {/* Bucket List heart toggle */}
                          <button
                            disabled={isLoading}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBucketList(destination.title);
                            }}
                            className={cn(
                              "p-1.5 rounded-xl backdrop-blur-md border border-white/10 flex items-center justify-center transition-all cursor-pointer",
                              isBucket 
                                ? "bg-primary text-white" 
                                : "bg-black/60 text-white hover:text-rose-500"
                            )}
                            title={isBucket ? "Remove from Bucket List" : "Add to Bucket List"}
                          >
                            <Heart className={cn("w-4 h-4", isBucket && "fill-current text-rose-500")} />
                          </button>

                          {/* Rating display */}
                          <div className="px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-xs font-bold text-white flex items-center space-x-1 border border-white/10">
                            <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                            <span>{destination.rating}</span>
                          </div>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-5 text-left text-neutral-850 dark:text-white">
                        <div>
                          <h3 className="text-xl font-extrabold text-neutral-850 dark:text-white leading-tight">
                            {destination.title}
                          </h3>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed font-light">
                            {destination.description}
                          </p>

                          {/* Highlights */}
                          <div className="mt-4 space-y-1">
                            <span className="text-[9px] uppercase font-bold text-neutral-500 dark:text-neutral-450 tracking-wider">
                              Key Sights:
                            </span>
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {destination.highlights.map((h, i) => (
                                <span key={i} className="text-[10px] px-2 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-450 font-semibold border-none">
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block uppercase font-bold tracking-wider">Est Cost</span>
                            <span className="text-lg font-black text-primary">{formatCurrency(destination.price)}</span>
                          </div>
                          
                          <button
                            onClick={() => handlePlanClick(destination.title)}
                            className="px-5 py-2.5 btn-primary font-bold text-xs flex items-center space-x-1.5 transition-all shadow-sm border-none cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                            <span>Plan Itinerary</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 text-center space-y-4 bg-neutral-50 dark:bg-neutral-900/30 rounded-3xl border border-neutral-200 dark:border-neutral-800 p-8">
                <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mx-auto text-neutral-500">
                  <Compass className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-neutral-850 dark:text-white">No custom vibes found</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs mx-auto font-light">
                    We couldn't find any locations matching your search in this vibe mood. Try resetting filters to explore again!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedMood("all");
                    setSearchParams({});
                  }}
                  className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-305 rounded-2xl text-xs font-bold transition-all border-none cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI-Inspired Hidden Gems Section */}
      <div className="pt-8 border-t border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-neutral-850 dark:text-white flex items-center space-x-2">
              <Gem className="w-5 h-5 text-primary animate-pulse" />
              <span>AI-Inspired Hidden Gems</span>
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 font-light">
              Underrated coordinates predicted by AI to offer high eco ratings and lower peak crowd density.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {hiddenGems.map((gem) => {
            const isBucket = user?.bucketList?.includes(gem.title);
            const isLoading = loadingBucket[gem.title];
            return (
              <div 
                key={gem.id}
                className="group relative rounded-3xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col justify-between hover:border-primary/30 transition-all duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:-translate-y-0.5"
              >
                <div>
                  {/* Image */}
                  <div className="h-40 overflow-hidden relative">
                    <img 
                      src={gem.image} 
                      alt={gem.title} 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[9px] font-bold uppercase text-primary border border-white/5">
                      {gem.tag}
                    </div>

                    <div className="absolute top-2 right-2 flex items-center space-x-1">
                      <button
                        disabled={isLoading}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBucketList(gem.title);
                        }}
                        className={cn(
                          "p-1.5 rounded-lg backdrop-blur-md border border-white/10 flex items-center justify-center transition-all cursor-pointer",
                          isBucket 
                            ? "bg-primary text-white" 
                            : "bg-black/60 text-white hover:text-rose-500"
                        )}
                      >
                        <Heart className={cn("w-3.5 h-3.5", isBucket && "fill-current text-rose-500")} />
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 text-left text-neutral-800 dark:text-white">
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="font-extrabold text-sm text-neutral-800 dark:text-white group-hover:text-primary transition-colors">{gem.title}</h4>
                      <span className="text-[10px] font-bold text-[#FACC15] flex items-center whitespace-nowrap">
                        ★ {gem.rating}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-450 mt-1 font-light leading-tight line-clamp-3">
                      {gem.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 text-left flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 mt-2">
                  <span className="text-xs font-black text-emerald-600">{formatCurrency(gem.price)}</span>
                  <button
                    onClick={() => handlePlanClick(gem.title)}
                    className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-800 dark:text-neutral-200 text-[10px] font-bold flex items-center space-x-1 cursor-pointer transition-colors border-none"
                  >
                    <span>Plan</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
