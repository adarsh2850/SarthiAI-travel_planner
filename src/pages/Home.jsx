import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, MapPin, Calendar, Users, Plane, Hotel, Compass, Star, ArrowRight, Check,
  Brain, Coins, Sparkles, MessageSquare, ChevronDown, Award, Globe, ShieldCheck,
  History, Heart
} from "lucide-react";
import { travelService, TRAVEL_TYPES } from "../services/travelService";
import { cn } from "../utils/cn";

export default function Home() {
  const navigate = useNavigate();
  const searchWidgetRef = useRef(null);

  // Search states
  const [activeTab, setActiveTab] = useState(TRAVEL_TYPES.PLANNER);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateVal, setDateVal] = useState("");
  const [guestsVal, setGuestsVal] = useState("1 Guest");

  // Reality Check states
  const [realityCheckQuery, setRealityCheckQuery] = useState("");
  const [realityCheckDate, setRealityCheckDate] = useState("");
  const [realityCheckResult, setRealityCheckResult] = useState(null);

  // Flight search states
  const [flightFrom, setFlightFrom] = useState("San Francisco (SFO)");
  const [flightTo, setFlightTo] = useState("Tokyo (NRT)");
  const [flightsResult, setFlightsResult] = useState([]);
  const [hasSearchedFlights, setHasSearchedFlights] = useState(false);

  // Hotel search states
  const [hotelLocation, setHotelLocation] = useState("Tokyo");
  const [hotelsResult, setHotelsResult] = useState([]);
  const [hasSearchedHotels, setHasSearchedHotels] = useState(false);

  // FAQ state
  const [activeFaqIndex, setActiveFaqIndex] = useState(null);

  // Destination Showcase hover state
  const [hoveredDestId, setHoveredDestId] = useState(null);

  // Favourites state
  const [favorites, setFavorites] = useState([2, 5]);

  const toggleFavorite = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  const scrollToSearch = () => {
    searchWidgetRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleExploreSearch = (e) => {
    e.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleRealityCheckSubmit = (e) => {
    e.preventDefault();
    if (!realityCheckQuery.trim()) {
      alert("Please specify a destination coordinates to run a reality check.");
      return;
    }
    const check = travelService.getRealityCheck(realityCheckQuery);
    setRealityCheckResult({
      destination: realityCheckQuery,
      date: realityCheckDate,
      ...check
    });
  };

  const handleFlightSearch = (e) => {
    e.preventDefault();
    setFlightsResult(travelService.getFlights());
    setHasSearchedFlights(true);
  };

  const handleHotelSearch = (e) => {
    e.preventDefault();
    setHotelsResult(travelService.getHotels());
    setHasSearchedHotels(true);
  };

  const features = [
    {
      icon: Brain,
      title: "AI Trip Planning",
      description: "Generate complete day-by-day itineraries tailored to your unique travel vibe, duration, and pacing.",
      color: "text-[#FF385C] bg-[#FF385C]/5"
    },
    {
      icon: Coins,
      title: "Budget Optimization",
      description: "Analyze flight and hotel price patterns to find the optimal season and days to book your journey.",
      color: "text-[#00A699] bg-[#00A699]/5"
    },
    {
      icon: Sparkles,
      title: "Smart Recommendations",
      description: "Discover hand-selected local cafes, scenic view-points, and hidden spots recommended by guides.",
      color: "text-[#FF5A5F] bg-[#FF5A5F]/5"
    },
    {
      icon: MessageSquare,
      title: "AI Travel Assistant",
      description: "Access offline itineraries and ask questions to get round-the-clock recommendations wherever you are.",
      color: "text-[#FF385C] bg-[#FF385C]/5"
    },
    {
      icon: History,
      title: "Trip Memory Timeline",
      description: "Sarthi AI automatically learns from your past routes and selections, matching coordinates to your traveler profile.",
      color: "text-[#00A699] bg-[#00A699]/5"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Tell us your preferences",
      description: "Specify destination, date, guest size, and vibe parameters using our clean wizard questionnaires."
    },
    {
      step: "02",
      title: "AI creates itinerary",
      description: "Sarthi AI models compile chronological schedules, maps, dining segments, and local highlights."
    },
    {
      step: "03",
      title: "Save and explore",
      description: "Cache timelines directly to local storage to navigate address coordinates offline."
    },
    {
      step: "04",
      title: "Chat with AI Assistant",
      description: "Ask questions, swap timelines, or generate budget options inside the chat dashboard."
    }
  ];

  const showcaseDestinations = [
    {
      id: 1,
      title: "Paris, France",
      rating: 4.85,
      reviews: 1940,
      price: "₹1,20,350",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
      tag: "Historic",
      highlights: ["Eiffel Tower Visit", "Louvre Museum Tour", "Seine Cruise", "Montmartre Stroll"]
    },
    {
      id: 2,
      title: "Tokyo, Japan",
      rating: 4.95,
      reviews: 2420,
      price: "₹99,600",
      image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
      tag: "Cultural",
      highlights: ["Shibuya Crossing", "Senso-ji Temple", "teamLab Digital Art", "Shinjuku Alley Walk"]
    },
    {
      id: 3,
      title: "Dubai, UAE",
      rating: 4.75,
      reviews: 1150,
      price: "₹1,90,900",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
      tag: "Modernity",
      highlights: ["Burj Khalifa Ascent", "Desert Safari Walk", "Dubai Mall Fountain", "Palm Jumeirah Tour"]
    },
    {
      id: 4,
      title: "Goa, India",
      rating: 4.65,
      reviews: 980,
      price: "₹37,350",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
      tag: "Coastal",
      highlights: ["Anjuna Beach Cafe", "Old Goa Cathedral", "Spice Plantation Tour", "Mandovi River Boat"]
    },
    {
      id: 5,
      title: "Manali, India",
      rating: 4.7,
      reviews: 840,
      price: "₹31,540",
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      tag: "Adventure",
      highlights: ["Solang Valley Paragliding", "Hadimba Temple", "Rohtang Pass Snow Trek", "Jogini Waterfall Walk"]
    },
    {
      id: 6,
      title: "Bali, Indonesia",
      rating: 4.9,
      reviews: 2110,
      price: "₹70,550",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
      tag: "Tropical",
      highlights: ["Ubud Rice Terrace", "Uluwatu Cliff Sunset", "Nusa Penida Boat Tour", "Monkey Forest walk"]
    }
  ];

  const testimonials = [
    {
      text: "Sarthi AI completely altered how we organized our Kyoto trip. The timeline matches our pacing and the search parameters save offline details perfectly.",
      author: "Sarah M.",
      role: "Solo Explorer",
      rating: 5,
      country: "United States 🇺🇸",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80"
    },
    {
      text: "The budget optimization module is incredibly accurate. We saved around ₹30,000 on hotel allocations in Dubai. Visual elements are top-grade.",
      author: "David K.",
      role: "Family Traveler",
      rating: 5,
      country: "United Kingdom 🇬🇧",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80"
    },
    {
      text: "I love the clean Airbnb layout. Dragging events, adding markers, and writing checklist details offline in the Swiss Alps was a complete game-changer.",
      author: "Elena R.",
      role: "Adventure Guide",
      rating: 5,
      country: "Switzerland 🇨🇭",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&h=80&q=80"
    }
  ];

  const faqs = [
    {
      question: "How does AI generate itineraries?",
      answer: "Sarthi AI parses millions of geolocations, official city maps, reviews, transport timing charts, and restaurant logs, feeding details to the llama-3.3-70b-versatile engine to calculate geographic routes and pacing."
    },
    {
      question: "Can I save trips?",
      answer: "Yes, absolutely. All generated travel itineraries save directly inside your local hardware browser cache, allowing you to reload and edit plans whenever you return."
    },
    {
      question: "Does Sarthi AI support offline mode?",
      answer: "Yes. Our client application is constructed as an offline-first container. Address listings, timelines, and guide comments are stored in cache and run without an active internet connection."
    },
    {
      question: "Can I regenerate a day?",
      answer: "Yes. Using our integrated AI Chat Assistant panel, you can type requests such as 'regenerate day 2 to make it more relaxed' or 'swap the afternoon slots' and the model updates the timeline."
    },
    {
      question: "Can I personalize recommendations?",
      answer: "Absolutely. In your Profile settings, you can toggle default vibe presets (Adventure, Relax, Culture, Foodie) and budget parameters. The generator reads these default settings during itinerary compiles."
    }
  ];

  return (
    <div className="flex-grow flex flex-col items-center bg-[#FFFFFF] dark:bg-neutral-950 text-[#222222] dark:text-neutral-100 transition-colors duration-300">
      
      {/* 1. HERO SECTION */}
      <section className="w-full relative overflow-hidden bg-white dark:bg-neutral-900 border-b border-[#DDDDDD] dark:border-neutral-800">
        <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 max-w-4xl mx-auto"
          >
            {/* Status Pill */}
            <motion.span
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#F7F7F7] dark:bg-neutral-950 border border-[#DDDDDD] dark:border-neutral-800 text-xs font-bold text-[#FF385C]"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF385C] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF385C]" />
              </span>
              <span>Sarthi AI — Plan Smarter. Explore Better.</span>
            </motion.span>

            {/* Hero Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#222222] dark:text-white leading-[1.05]"
            >
              Plan Perfect Trips <span className="text-[#FF385C] block sm:inline">With AI</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg sm:text-xl text-[#717171] dark:text-neutral-450 max-w-2xl mx-auto font-light leading-relaxed"
            >
              Generate personalized itineraries, check destination realities, optimize budgets, and travel with confidence.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <button
                onClick={scrollToSearch}
                className="group w-full sm:w-auto px-8 py-4 btn-primary text-white font-bold rounded-full text-base flex items-center justify-center space-x-2.5 cursor-pointer shadow-md"
              >
                <span>Start Planning</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <Link
                to="/explore"
                className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-neutral-900 hover:bg-[#F7F7F7] dark:hover:bg-neutral-850 text-[#222222] dark:text-white font-bold rounded-full border border-[#DDDDDD] dark:border-neutral-800 transition-colors duration-200 text-base flex items-center justify-center space-x-2"
              >
                <Compass className="w-5 h-5 text-[#00A699]" />
                <span>Explore Itineraries</span>
              </Link>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-[#DDDDDD] dark:border-neutral-800 max-w-lg mx-auto"
            >
              {[
                { num: "50K+", label: "Itineraries Created" },
                { num: "180+", label: "Countries Covered" },
                { num: "4.9★", label: "Explorer Rating" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-xl font-extrabold text-[#222222] dark:text-white">{stat.num}</div>
                  <div className="text-[10px] text-[#717171] dark:text-neutral-450 font-bold uppercase tracking-wider mt-0.5">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. SMART SEARCH WIDGET (Airbnb Capsule style) */}
      <section ref={searchWidgetRef} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-[0_12px_24px_rgba(0,0,0,0.04)]"
        >
          {/* Tabs */}
          <div className="flex space-x-2 border-b border-[#DDDDDD] dark:border-neutral-800 pb-4 mb-6 overflow-x-auto scrollbar-none">
            {[
              { id: TRAVEL_TYPES.PLANNER, label: "Explore Itineraries", icon: Compass },
              { id: "reality_check", label: "Reality Check", icon: ShieldCheck },
              { id: TRAVEL_TYPES.FLIGHTS, label: "Search Flights", icon: Plane },
              { id: TRAVEL_TYPES.HOTELS, label: "Find Lodging", icon: Hotel },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setHasSearchedFlights(false);
                    setHasSearchedHotels(false);
                  }}
                  className={cn(
                    "relative px-4 py-2.5 rounded-full text-sm font-bold flex items-center space-x-2 whitespace-nowrap transition-colors duration-200 cursor-pointer",
                    isSelected
                      ? "text-[#FF385C]"
                      : "text-[#717171] hover:text-[#222222] dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {isSelected && (
                    <motion.div
                      layoutId="active-search-tab"
                      className="absolute inset-0 bg-[#FF385C]/5 dark:bg-[#FF385C]/10 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <AnimatePresence mode="wait">
            {activeTab === TRAVEL_TYPES.PLANNER && (
              <motion.form
                key="explore-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleExploreSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
              >
                <div className="md:col-span-5 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Where to?</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF385C]" />
                    <input
                      type="text"
                      placeholder="e.g. Tokyo, Paris, Bali"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-3 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">When?</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00A699]" />
                    <input
                      type="date"
                      value={dateVal}
                      onChange={(e) => setDateVal(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Who?</label>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF5A5F]" />
                    <select
                      value={guestsVal}
                      onChange={(e) => setGuestsVal(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white appearance-none cursor-pointer"
                    >
                      <option>1 Guest</option>
                      <option>2 Guests</option>
                      <option>4 Guests</option>
                      <option>6+ Guests</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 btn-primary text-white font-bold rounded-2xl flex items-center justify-center space-x-2 text-xs cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </div>
              </motion.form>
            )}

            {activeTab === "reality_check" && (
              <motion.form
                key="reality-check-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleRealityCheckSubmit}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-6 text-left space-y-1.5">
                    <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Where are you thinking of going?</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF385C]" />
                      <input
                        type="text"
                        placeholder="e.g. Paris in August, Rome, Tokyo"
                        value={realityCheckQuery}
                        onChange={(e) => setRealityCheckQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-4 text-left space-y-1.5">
                    <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">When?</label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00A699]" />
                      <input
                        type="month"
                        value={realityCheckDate}
                        onChange={(e) => setRealityCheckDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#00A699] hover:bg-[#008489] text-white font-bold rounded-2xl flex items-center justify-center space-x-2 text-xs cursor-pointer shadow-sm transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Check Score</span>
                    </button>
                  </div>
                </div>

                {/* Reality Check Result */}
                {realityCheckResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-3xl bg-[#F7F7F7] dark:bg-neutral-950 border border-[#DDDDDD] dark:border-neutral-850 text-left space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDDDDD] dark:border-neutral-800 pb-4">
                      <div>
                        <h4 className="font-extrabold text-base text-[#222222] dark:text-white flex items-center gap-2">
                          <span>Reality Report: {realityCheckResult.destination}</span>
                          {realityCheckResult.date && <span className="text-xs font-semibold text-[#717171]">({realityCheckResult.date})</span>}
                        </h4>
                        <p className="text-xs text-[#717171] dark:text-neutral-450 font-light mt-1">
                          Calculated against tourist densities, seasonal hazards, and safety registers.
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-[#717171] uppercase font-bold tracking-wider mb-1">Reality Score</span>
                          <span className={cn(
                            "px-3 py-1.5 rounded-full font-black text-sm border",
                            realityCheckResult.score < 50 
                              ? "bg-rose-500/10 text-rose-500 border-rose-500/20"
                              : realityCheckResult.score < 75
                                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          )}>
                            {realityCheckResult.score}/100
                          </span>
                        </div>

                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-[#717171] uppercase font-bold tracking-wider mb-1">Verdict</span>
                          <span className={cn(
                            "px-3 py-1.5 rounded-full font-bold text-xs uppercase text-white shadow-sm",
                            realityCheckResult.score < 50 
                              ? "bg-rose-600 border-rose-600/20"
                              : realityCheckResult.score < 75
                                ? "bg-amber-500 border-amber-500/20"
                                : "bg-[#00A699] border-[#00A699]/20"
                          )}>
                            {realityCheckResult.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-[#717171] dark:text-neutral-450 uppercase tracking-wider block">Weather Alert</span>
                        <p className="text-xs text-[#222222] dark:text-neutral-300 leading-relaxed font-semibold">
                          {realityCheckResult.weatherAdvisory}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold text-[#717171] dark:text-neutral-450 uppercase tracking-wider">
                          <span>Crowd Index</span>
                          <span className="text-[#FF385C] font-extrabold">{realityCheckResult.crowdLevel}</span>
                        </div>
                        <p className="text-xs text-[#717171] dark:text-neutral-400 leading-relaxed font-light">
                          {realityCheckResult.crowdAlert}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-xs font-bold text-[#717171] dark:text-neutral-450 uppercase tracking-wider block">Tourist Pitfalls</span>
                        <ul className="space-y-1 text-xs text-[#717171] dark:text-neutral-400 list-disc list-inside font-light">
                          {realityCheckResult.scamAlerts.map((scam, i) => (
                            <li key={i} className="leading-tight">{scam}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#DDDDDD] dark:border-neutral-800 flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#717171] uppercase tracking-wider">Sustainability:</span>
                        <span className="text-xs font-extrabold text-emerald-600">{realityCheckResult.ecoScore}/100 Eco Score</span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/create?destination=${encodeURIComponent(realityCheckResult.destination)}`)}
                        className="px-4 py-2 bg-[#FF385C] hover:bg-[#e61e4d] text-white text-xs font-bold rounded-full transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Plan Itinerary anyway</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.form>
            )}

            {activeTab === TRAVEL_TYPES.FLIGHTS && (
              <motion.form
                key="flights-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleFlightSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
              >
                <div className="md:col-span-4 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                    <input
                      type="text"
                      value={flightFrom}
                      onChange={(e) => setFlightFrom(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-4 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF385C]" />
                    <input
                      type="text"
                      value={flightTo}
                      onChange={(e) => setFlightTo(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Departure</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00A699]" />
                    <input
                      type="date"
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 btn-primary text-white font-bold rounded-2xl flex items-center justify-center space-x-2 text-xs cursor-pointer shadow-md"
                  >
                    <Plane className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </div>
              </motion.form>
            )}

            {activeTab === TRAVEL_TYPES.HOTELS && (
              <motion.form
                key="hotels-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleHotelSearch}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
              >
                <div className="md:col-span-6 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                    <input
                      type="text"
                      value={hotelLocation}
                      onChange={(e) => setHotelLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-4 text-left space-y-1.5">
                  <label className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">Dates</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00A699]" />
                    <input
                      type="date"
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F7F7F7] dark:bg-neutral-950/80 border border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FF385C]/10 transition-all text-xs font-bold text-[#222222] dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 btn-primary text-white font-bold rounded-2xl flex items-center justify-center space-x-2 text-xs cursor-pointer shadow-md"
                  >
                    <Hotel className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Inline search results layout */}
          <AnimatePresence>
            {hasSearchedFlights && flightsResult.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-8 pt-8 border-t border-[#DDDDDD] dark:border-neutral-800 text-left space-y-4"
              >
                <h3 className="text-sm font-bold text-[#222222] dark:text-white flex items-center space-x-2">
                  <Plane className="w-4.5 h-4.5 text-[#FF385C]" />
                  <span>Available Connections ({flightFrom} to {flightTo})</span>
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {flightsResult.map((flight) => (
                    <div
                      key={flight.id}
                      className="p-4 rounded-3xl bg-[#F7F7F7] dark:bg-neutral-950/60 border border-[#DDDDDD] dark:border-neutral-850 hover:border-[#FF385C]/35 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-2xl bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 flex items-center justify-center text-lg">{flight.logo}</div>
                        <div>
                          <div className="font-extrabold text-[#222222] dark:text-white text-sm">{flight.airline}</div>
                          <div className="text-xs text-[#717171]">{flight.stops}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-8">
                        <div>
                          <div className="text-sm font-extrabold text-[#222222] dark:text-white">{flight.departure} - {flight.arrival}</div>
                          <div className="text-xs text-[#717171]">Duration: {flight.duration}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-black text-[#FF385C]">{flight.price}</div>
                          <button
                            onClick={() => alert("Booking module redirected to partner client.")}
                            className="mt-1 text-xs font-bold text-[#00A699] hover:underline flex items-center space-x-0.5 cursor-pointer"
                          >
                            <span>Book Flight</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {hasSearchedHotels && hotelsResult.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-8 pt-8 border-t border-[#DDDDDD] dark:border-neutral-800 text-left space-y-4"
              >
                <h3 className="text-sm font-bold text-[#222222] dark:text-white flex items-center space-x-2">
                  <Hotel className="w-4.5 h-4.5 text-[#FF385C]" />
                  <span>Stays in {hotelLocation}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {hotelsResult.map((hotel) => (
                    <div
                      key={hotel.id}
                      className="rounded-3xl overflow-hidden bg-[#F7F7F7] dark:bg-neutral-950/60 border border-[#DDDDDD] dark:border-neutral-850 hover:border-[#FF385C]/35 flex flex-col transition-all"
                    >
                      <div className="h-40 overflow-hidden relative">
                        <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover hover:scale-102 transition-transform duration-300" />
                        <div className="absolute top-3 right-3 px-2 py-1 rounded-xl bg-black/60 backdrop-blur-md text-white text-[10px] font-bold flex items-center space-x-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{hotel.rating}</span>
                        </div>
                      </div>
                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="text-[10px] font-bold text-[#717171] uppercase tracking-wider">{hotel.location}</div>
                          <h4 className="font-extrabold text-sm text-[#222222] dark:text-white line-clamp-1 mt-1">{hotel.name}</h4>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#DDDDDD]/60 dark:border-neutral-800/80">
                          <span className="text-[10px] font-semibold text-[#717171]">{hotel.reviews} reviews</span>
                          <div className="text-right">
                            <div className="text-sm font-black text-[#FF385C]">{hotel.price}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 3. CURATED DESTINATIONS SHOWCASE */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-left">
        <div className="space-y-2 mb-10">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white">
            Curated destinations
          </h2>
          <p className="text-[#717171] dark:text-neutral-450 text-sm sm:text-base font-light">
            Hover over any location to preview its generated Day 1 schedule landmarks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {showcaseDestinations.map((dest) => {
            const isFav = favorites.includes(dest.id);
            return (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                onHoverStart={() => setHoveredDestId(dest.id)}
                onHoverEnd={() => setHoveredDestId(null)}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-850 hover:border-neutral-400 dark:hover:border-neutral-700 hover:shadow-lg transition-all duration-300 flex flex-col relative min-h-[420px]"
              >
                {/* Cover Photo */}
                <div className="h-52 overflow-hidden relative shrink-0">
                  <img
                    src={dest.image}
                    alt={dest.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  
                  {/* Tag Overlay */}
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-[#222222] dark:text-white border border-[#DDDDDD]/30">
                    {dest.tag}
                  </div>

                  {/* Favorite Overlay */}
                  <button 
                    onClick={(e) => toggleFavorite(dest.id, e)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-white/90 hover:bg-white dark:bg-neutral-900/90 hover:scale-105 shadow-sm transition-all text-[#717171] hover:text-[#FF385C] cursor-pointer"
                  >
                    <Heart className={cn("w-4 h-4", isFav ? "fill-[#FF385C] text-[#FF385C]" : "text-[#717171]")} />
                  </button>

                  {/* Dynamic Hover Stop Preview Panel Overlay */}
                  <AnimatePresence>
                    {hoveredDestId === dest.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xs flex flex-col justify-center p-6 text-white text-left z-20"
                      >
                        <div className="space-y-3.5">
                          <span className="text-[10px] font-black uppercase text-[#FF385C] tracking-widest block">Day 1 Preview</span>
                          <div className="space-y-2 pl-3 border-l-2 border-[#FF385C]">
                            {dest.highlights.slice(0, 3).map((h, i) => (
                              <div key={i} className="text-xs font-semibold text-neutral-100 flex items-center space-x-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF385C] shrink-0" />
                                <span className="truncate">{h}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <span className="text-[9px] text-neutral-400 italic mt-4 block">AI covers complete details</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-grow flex flex-col justify-between space-y-4 relative overflow-hidden">
                  
                  {/* Standard view */}
                  <div className="transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-extrabold text-[#222222] dark:text-white">{dest.title}</h3>
                      <div className="flex items-center space-x-1 text-xs font-bold text-[#222222] dark:text-white">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{dest.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#717171] mt-1 font-medium">{dest.reviews} reviews</p>
                  </div>

                  {/* Footer price row */}
                  <div className="pt-4 border-t border-[#DDDDDD] dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#717171] block uppercase font-bold tracking-wider">Total Est.</span>
                      <span className="text-base font-black text-[#FF385C]">{dest.price}</span>
                    </div>
                    
                    <button
                      onClick={() => navigate(`/explore?search=${encodeURIComponent(dest.title)}`)}
                      className="px-4 py-2.5 bg-[#FF385C] hover:bg-[#e61e4d] text-white font-bold rounded-xl text-xs flex items-center space-x-1 transition-all active:scale-95 cursor-pointer shadow-sm"
                    >
                      <span>View Itinerary</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURES GRID SECTION (Airbnb style) */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative border-t border-[#DDDDDD] dark:border-neutral-850">
        
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="space-y-4 max-w-2xl mx-auto mb-16 relative z-10"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white">
            Designed for modern explorers
          </h2>
          <p className="text-[#717171] dark:text-neutral-450 text-sm sm:text-base leading-relaxed font-light">
            Skip the spreadsheet headache. Our AI models assist you at every step of your travel timeline.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-left relative z-10">
          {features.map((feat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-850 flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="space-y-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border border-[#DDDDDD]/40 dark:border-neutral-800", feat.color)}>
                  <feat.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#222222] dark:text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#717171] dark:text-neutral-450 leading-relaxed font-light">
                    {feat.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. HOW IT WORKS — NUMBERED STEPS */}
      <section className="w-full relative py-20 transition-colors duration-300 overflow-hidden bg-[#F7F7F7] dark:bg-neutral-950 border-y border-[#DDDDDD] dark:border-neutral-850">
        <div className="absolute inset-0 bg-dot-pattern opacity-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-4 max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white">
              How it works
            </h2>
            <p className="text-[#717171] dark:text-neutral-450 text-sm sm:text-base leading-relaxed font-light">
              From inspiration to mapping the final stop, Sarthi AI makes it seamless.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="relative p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 shadow-sm flex flex-col text-left space-y-4 group"
              >
                {/* Step number circle */}
                <div className="flex justify-between items-start">
                  <div className="w-9 h-9 rounded-xl bg-[#FF385C]/10 flex items-center justify-center">
                    <span className="text-[#FF385C] font-extrabold text-xs">{step.step}</span>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#222222] dark:text-white">{step.title}</h3>
                  <p className="text-xs text-[#717171] dark:text-neutral-400 leading-relaxed font-light">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <button
              onClick={scrollToSearch}
              className="group px-6 py-3.5 btn-primary text-white text-xs font-bold rounded-full flex items-center space-x-2 transition-all cursor-pointer shadow-md"
            >
              <span>Build an Itinerary</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. UNIQUE SECTION: TRAVEL DNA */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Header left */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#00A699]/10 text-xs font-bold text-[#00A699] border border-[#00A699]/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Identity Feature</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white leading-tight">
              Unlock Your Travel DNA
            </h2>
            <p className="text-sm text-[#717171] dark:text-neutral-450 leading-relaxed font-light">
              Our AI compiler calculates your travel coordinates against a customized DNA profile. The system tracks budget preferences, adventure indexes, and location densities to construct templates matching your traveler personality.
            </p>
          </div>

          {/* Profile widget card right */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 shadow-md relative overflow-hidden"
            >
              <div className="space-y-6">
                {/* Header row */}
                <div className="flex justify-between items-center pb-4 border-b border-[#DDDDDD] dark:border-neutral-800">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-[#FF385C]/10 flex items-center justify-center text-lg">🎒</div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#222222] dark:text-white">Traveler DNA Profile</h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#717171]">Sandbox Verified</span>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-xl bg-[#00A699]/10 text-[#00A699] font-bold border border-[#00A699]/20 uppercase tracking-wider">
                    Explorer
                  </span>
                </div>

                {/* Grid details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Style */}
                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#717171] block pl-1">Preferred Style</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Cultural", "Historic", "Foodie"].map((style, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-[#F7F7F7] dark:bg-neutral-950 border border-[#DDDDDD] dark:border-neutral-850 text-[#222222] dark:text-neutral-400 font-bold">
                          {style}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#717171] block pl-1">Budget Index</span>
                    <div className="flex items-center space-x-1.5 pl-1">
                      <span className="w-2 h-2 rounded-full bg-[#00A699]" />
                      <span className="text-xs font-bold text-[#222222] dark:text-neutral-350">Comfort (Moderate)</span>
                    </div>
                  </div>

                  {/* Adventure Score Meter */}
                  <div className="space-y-2 sm:col-span-2 text-left">
                    <div className="flex justify-between items-center pl-1 text-xs font-bold">
                      <span className="text-[10px] uppercase tracking-wider text-[#717171]">Adventure Index</span>
                      <span className="text-[#FF385C]">85% Vibe Signature</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#F7F7F7] dark:bg-neutral-850 rounded-full overflow-hidden border border-[#DDDDDD]/40">
                      <div className="h-full bg-gradient-to-r from-[#FF385C] to-[#00A699]" style={{ width: "85%" }} />
                    </div>
                  </div>

                  {/* Favorite Destinations */}
                  <div className="space-y-2 sm:col-span-2 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#717171] block pl-1">Pinned Coordinates</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Kyoto, JP 🇯🇵", "Alps, CH 🇨🇭", "Amalfi, IT 🇮🇹"].map((dest, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-[#FF385C]/5 dark:bg-[#FF385C]/10 border border-[#FF385C]/10 text-[#FF385C] font-bold">
                          {dest}
                        </span>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* 7. TESTIMONIALS SECTION */}
      <section className="w-full py-20 bg-[#F7F7F7] dark:bg-neutral-950 border-t border-[#DDDDDD] dark:border-neutral-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-2 max-w-2xl mb-12"
          >
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white">
              Loved by travelers
            </h2>
            <p className="text-[#717171] dark:text-neutral-450 text-sm sm:text-base font-light">
              Here is what explorers are saying about their AI itinerary building experience.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((test, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow relative"
              >
                <div className="space-y-4">
                  <div className="flex space-x-0.5">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-[#FF385C] fill-[#FF385C]" />
                    ))}
                  </div>
                  <p className="text-xs text-[#222222] dark:text-neutral-350 leading-relaxed font-light">
                    "{test.text}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-5 border-t border-[#DDDDDD] dark:border-neutral-800">
                  <div className="flex items-center space-x-3">
                    <img
                      src={test.avatar}
                      alt={test.author}
                      className="w-10 h-10 rounded-full object-cover border border-[#DDDDDD]"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-[#222222] dark:text-white">{test.author}</h4>
                      <span className="text-[10px] text-[#717171] font-medium block">{test.role}</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-[#FF385C] bg-[#FF385C]/5 px-2 py-0.5 rounded-lg border border-[#FF385C]/15">
                    {test.country}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-left">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="space-y-2 text-center max-w-2xl mx-auto mb-12"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#222222] dark:text-white">
            Frequently asked questions
          </h2>
          <p className="text-[#717171] dark:text-neutral-450 text-sm sm:text-base font-light">
            Got questions about how Sarthi AI works? We have answers.
          </p>
        </motion.div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaqIndex === idx;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="rounded-3xl border border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-xs"
              >
                <button
                  onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4.5 flex items-center justify-between font-bold text-[#222222] dark:text-white text-sm sm:text-base hover:text-[#FF385C] transition-colors cursor-pointer"
                >
                  <span className="text-left pr-4">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 text-[#717171]" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-5 pt-1 text-xs text-[#717171] dark:text-neutral-400 leading-relaxed font-light border-t border-[#DDDDDD]/60 dark:border-neutral-850">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Trust banners (Airbnb light minimal styled) */}
      <section className="w-full py-16 bg-[#F7F7F7] dark:bg-neutral-900 border-t border-[#DDDDDD] dark:border-neutral-850 text-[#222222] dark:text-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-10 items-center"
          >
            {[
              { icon: Award, color: "text-[#FF385C]", bg: "bg-[#FF385C]/5 border-[#FF385C]/10", title: "Top Rated Planner", desc: "Trusted by over 50,000 global travel makers worldwide." },
              { icon: Globe, color: "text-[#00A699]", bg: "bg-[#00A699]/5 border-[#00A699]/10", title: "Global Coverage", desc: "Itineraries available across 180+ countries and regions." },
              { icon: ShieldCheck, color: "text-[#FF5A5F]", bg: "bg-[#FF5A5F]/5 border-[#FF5A5F]/10", title: "Secure & Sandbox Private", desc: "All data stays locally in your browser sandbox." },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center space-y-4 group">
                <div className={cn("w-14 h-14 rounded-full border flex items-center justify-center shadow-xs transition-transform duration-200", item.bg)}>
                  <item.icon className={cn("w-6 h-6", item.color)} />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#222222] dark:text-white">{item.title}</h4>
                  <p className="text-xs text-[#717171] dark:text-neutral-450 max-w-xs mx-auto mt-1 font-light">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

    </div>
  );
}
