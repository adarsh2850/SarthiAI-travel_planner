import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, Compass, ArrowRight, ArrowLeft, ShieldCheck,
  Sparkles, Heart, Footprints, Utensils, Award, Loader2, Info
} from "lucide-react";
import { cn } from "../utils/cn";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export default function Planner() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const destParam = searchParams.get("destination") || "";
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [destError, setDestError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Wizard States
  const [destination, setDestination] = useState(destParam);
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("Comfort"); // Economy, Comfort, Luxury
  const [travelStyle, setTravelStyle] = useState("Cultural");
  const [travelers, setTravelers] = useState("Solo");
  const [foodPreference, setFoodPreference] = useState("Local/Street");

  const handleNext = () => {
    if (step === 1 && !destination.trim()) {
      setDestError("Please enter a destination to continue.");
      return;
    }
    setDestError("");
    setDirection(1);
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const handleGenerate = async () => {
    const payload = {
      destination: destination.trim(),
      days,
      budget,
      travelStyle,
      travelers,
      foodPreference,
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    };

    if (!isAuthenticated) {
      // Guest User: save payload to localStorage and redirect to register
      localStorage.setItem("pending_trip", JSON.stringify(payload));
      toast.info("Please create an account or sign in to generate your AI itinerary.");
      navigate("/register");
      return;
    }

    // Authenticated User: directly call backend
    setIsGenerating(true);
    try {
      const { tripsAPI } = await import("../config/api");
      const { trip } = await tripsAPI.create(payload);
      navigate(`/dashboard/loading?tripId=${trip._id}`);
    } catch (err) {
      toast.error(err.message || "Failed to create trip. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Slide variants
  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 80 : -80,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      x: direction < 0 ? 80 : -80,
      opacity: 0
    })
  };

  return (
    <div className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10 text-left">
      
      {/* Background Decorative Glowing Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[20%] left-[-15%] w-[450px] h-[450px] bg-gradient-to-tr from-violet-600/10 to-transparent blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-15%] w-[450px] h-[450px] bg-gradient-to-bl from-indigo-600/10 to-transparent blur-[120px]" />
      </div>

      <div className="text-center space-y-3 mb-10">
        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-550 dark:text-indigo-400 flex items-center justify-center space-x-1.5 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
          <span>SARTHI COMPILER ENGINE</span>
        </span>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-900 dark:text-white">
          AI Travel Planner
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm max-w-xl mx-auto font-light leading-relaxed">
          Answer a few questions about your destination, pacing, budget, and vibes, and our AI will build your perfect daily timeline.
        </p>
      </div>

      <div className="w-full max-w-2xl mx-auto bg-white/40 dark:bg-neutral-900/30 backdrop-blur-xl border border-white/30 dark:border-neutral-850/60 shadow-2xl rounded-3xl p-6 sm:p-8 space-y-8">
        
        {/* Progress Header */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest pl-1">
            <span>Configure Trip Details</span>
            <span>Step {step} of 4</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-850 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-teal-500"
              initial={{ width: "25%" }}
              animate={{ width: step === 1 ? "25%" : step === 2 ? "50%" : step === 3 ? "75%" : "100%" }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Wizard Form Panel */}
        <div className="overflow-hidden min-h-[300px] flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    Where is your next destination?
                  </h2>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500">Specify the coordinates and duration for your timeline.</p>
                </div>

                {/* Destination */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1">Destination Name</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400 dark:text-neutral-500" />
                    <input
                      type="text"
                      placeholder="e.g. Kyoto, Japan or Manali, India"
                      value={destination}
                      onChange={(e) => { setDestination(e.target.value); if (destError) setDestError(""); }}
                      className={cn(
                        "w-full pl-11 pr-4 py-3 bg-white dark:bg-neutral-950/80 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-semibold",
                        destError
                          ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                          : "border-neutral-200 dark:border-neutral-800 focus:border-indigo-500 focus:ring-indigo-500/15 dark:focus:ring-indigo-400/15"
                      )}
                    />
                  </div>
                  {destError && <span className="text-xs text-rose-500 pl-1">{destError}</span>}
                </div>

                {/* Duration */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1">Duration (Days)</label>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => setDays(Math.max(1, days - 1))}
                      className="w-12 h-12 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xl font-bold flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-900 active:scale-95 cursor-pointer shadow-sm text-neutral-800 dark:text-white"
                    >
                      -
                    </button>
                    <div className="w-16 h-12 bg-white dark:bg-neutral-950/85 border border-neutral-250 dark:border-neutral-850 rounded-xl flex items-center justify-center font-extrabold text-base text-neutral-900 dark:text-white">
                      {days}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDays(Math.min(14, days + 1))}
                      className="w-12 h-12 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xl font-bold flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-900 active:scale-95 cursor-pointer shadow-sm text-neutral-800 dark:text-white"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 pl-1">AI itinerary builds are capped at 14 days for beta.</p>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    Budget and Style Settings
                  </h2>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500">Configure how you wish to allocate expenses and travel.</p>
                </div>

                {/* Budget Selection Cards */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1 block text-left">Budget Tier</span>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: "Economy", label: "Economy", desc: "Backpacker style", price: "₹" },
                      { id: "Comfort", label: "Comfort", desc: "Mid-range cozy", price: "₹₹" },
                      { id: "Luxury", label: "Luxury", desc: "First class stays", price: "₹₹₹" }
                    ].map((item) => {
                      const isSelected = budget === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setBudget(item.id)}
                          className={cn(
                            "p-4 rounded-2xl border text-left flex flex-col justify-between h-28 transition-all duration-200 bg-white/40 dark:bg-neutral-950/20 cursor-pointer shadow-sm",
                            isSelected 
                              ? "border-indigo-500 ring-2 ring-indigo-500/10 dark:ring-indigo-400/10 bg-indigo-500/5 dark:bg-indigo-400/5" 
                              : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                          )}
                        >
                          <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">{item.price}</span>
                          <div>
                            <h4 className="font-extrabold text-sm text-neutral-900 dark:text-white mt-1">{item.label}</h4>
                            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5 leading-tight font-light">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Style Selection Cards */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider pl-1 block text-left">Travel Style Vibe</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { id: "Adventure", label: "Adventure", icon: Footprints },
                      { id: "Relaxation", label: "Relax", icon: Heart },
                      { id: "Cultural", label: "Culture", icon: Compass },
                      { id: "Foodie", label: "Foodie", icon: Sparkles }
                    ].map((item) => {
                      const isSelected = travelStyle === item.id;
                      const Icon = item.icon;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setTravelStyle(item.id)}
                          className={cn(
                            "p-4 rounded-2xl border text-center flex flex-col items-center justify-center h-28 gap-2.5 transition-all duration-200 bg-white/40 dark:bg-neutral-950/20 cursor-pointer shadow-sm",
                            isSelected 
                              ? "border-indigo-500 ring-2 ring-indigo-500/10 dark:ring-indigo-400/10 bg-indigo-500/5 dark:bg-indigo-400/5" 
                              : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                          )}
                        >
                          <Icon className={cn("w-5 h-5", isSelected ? "text-indigo-600 dark:text-indigo-400 animate-pulse" : "text-neutral-400")} />
                          <span className="font-bold text-xs text-neutral-900 dark:text-white">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    Travel Group Size
                  </h2>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500">Who is joining you on this journey?</p>
                </div>

                {/* Travelers Cards selection */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { id: "Solo", label: "Solo", emoji: "🎒", desc: "Single explorer" },
                    { id: "Couple", label: "Couple", emoji: "👩‍❤️‍👨", desc: "Two explorers" },
                    { id: "Family", label: "Family", emoji: "👨‍👩‍👧‍👦", desc: "Kids pacing" },
                    { id: "Friends", label: "Group", emoji: "👯‍♂️", desc: "Friends meetup" }
                  ].map((item) => {
                    const isSelected = travelers === item.id;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setTravelers(item.id)}
                        className={cn(
                          "p-4 rounded-2xl border text-center flex flex-col items-center justify-between h-36 transition-all duration-200 bg-white/40 dark:bg-neutral-950/20 cursor-pointer shadow-sm",
                          isSelected 
                            ? "border-indigo-500 ring-2 ring-indigo-500/10 dark:ring-indigo-400/10 bg-indigo-500/5 dark:bg-indigo-400/5" 
                            : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                        )}
                      >
                        <span className="text-2xl">{item.emoji}</span>
                        <div>
                          <h4 className="font-extrabold text-xs text-neutral-900 dark:text-white mt-1">{item.label}</h4>
                          <p className="text-[9px] text-neutral-400 dark:text-neutral-500 leading-tight mt-0.5 font-light">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    Food Preferences
                  </h2>
                  <p className="text-xs text-neutral-400 dark:text-neutral-300">What local dining styles do you prefer?</p>
                </div>

                {/* Food Preference Cards selection */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: "Local/Street", label: "Street & Local Food", icon: Utensils, desc: "Traditional stalls, night markets, and authentic bites." },
                    { id: "Fine Dining", label: "Fine Dining", icon: Award, desc: "Premium restaurants, reservation tables, and chef specials." },
                    { id: "Vegetarian", label: "Vegan/Vegetarian", icon: Heart, desc: "Plant-based dining options and organic local greens." },
                    { id: "Halal/Kosher", label: "Halal / Kosher", icon: ShieldCheck, desc: "Dining conforming strictly to religious guidelines." }
                  ].map((item) => {
                    const isSelected = foodPreference === item.id;
                    const FoodIcon = item.icon;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setFoodPreference(item.id)}
                        className={cn(
                          "p-5 rounded-3xl border text-left flex flex-col justify-between h-36 transition-all duration-200 bg-white/40 dark:bg-neutral-950/20 cursor-pointer shadow-sm",
                          isSelected 
                            ? "border-indigo-500 ring-2 ring-indigo-500/10 dark:ring-indigo-400/10 bg-indigo-500/5 dark:bg-indigo-400/5" 
                            : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                        )}
                      >
                        <FoodIcon className={cn("w-5 h-5", isSelected ? "text-indigo-600 dark:text-indigo-400" : "text-neutral-400 dark:text-neutral-500")} />
                        <div>
                          <h4 className="font-extrabold text-sm text-neutral-900 dark:text-white mt-1">{item.label}</h4>
                          <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5 leading-normal font-light">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Buttons navigation */}
        <div className="flex justify-between items-center pt-6 border-t border-neutral-150 dark:border-neutral-800/80">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-3 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-850 text-neutral-700 dark:text-neutral-350 font-bold rounded-xl text-xs sm:text-sm flex items-center space-x-1.5 transition-all cursor-pointer border dark:border-neutral-800"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
          </div>

          <div>
            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center space-x-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 hover:opacity-90 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center space-x-1.5 transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Compiling...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Generate AI Itinerary</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Visual Tip if Guest */}
        {!isAuthenticated && step === 4 && (
          <div className="p-4 bg-indigo-500/5 dark:bg-indigo-400/5 border border-indigo-200/20 dark:border-indigo-400/10 rounded-2xl flex items-start space-x-3 text-left">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h5 className="text-xs font-bold text-indigo-750 dark:text-indigo-400">Account Required</h5>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-450 leading-relaxed font-light">
                Generating itineraries requires saving coordinates and compiling daily timelines on the cloud. You will be redirected to sign up/in before compilation starts.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
