import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, Compass, ArrowRight, ArrowLeft, ShieldCheck,
  Sparkles, Heart, Footprints, Utensils, Award, Loader2
} from "lucide-react";
import { cn } from "../utils/cn";
import { tripsAPI } from "../config/api";
import { useToast } from "../components/ui/Toast";

export default function CreateTrip() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const destParam = searchParams.get("destination") || "";
  const toast = useToast();
  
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
    setIsGenerating(true);
    try {
      const payload = {
        destination: destination.trim(),
        days,
        budget,
        travelStyle,
        travelers,
        foodPreference,
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      };

      const { trip } = await tripsAPI.create(payload);
      navigate(`/dashboard/loading?tripId=${trip._id}`);
    } catch (err) {
      toast.error(err.message || "Failed to create trip. Please try again.");
      setIsGenerating(false);
    }
  };

  // Slide variants for framer motion
  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0
    })
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center py-6 relative z-10 text-left">
      
      {/* Background Decorative Glow Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[10%] left-[-15%] w-[450px] h-[450px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-15%] w-[450px] h-[450px] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-[0_12px_36px_rgba(0,0,0,0.06)] dark:shadow-none rounded-3xl p-6 sm:p-8 space-y-8">
        
        {/* Progress Header */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest pl-1">
            <span>Configure AI Engine Settings</span>
            <span>Step {step} of 4</span>
          </div>

          {/* Progress Bar indicator */}
          <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: "25%" }}
              animate={{ width: step === 1 ? "25%" : step === 2 ? "50%" : step === 3 ? "75%" : "100%" }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Wizard Form Panel */}
        <div className="overflow-hidden min-h-[320px] flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-800 dark:text-white">
                    Where is your next destination?
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Specify the destination you would like to explore.</p>
                </div>

                {/* Destination Input */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider pl-1">Destination Name</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400 dark:text-neutral-500" />
                    <input
                      type="text"
                      placeholder="e.g. Tokyo, Japan or Paris, France"
                      value={destination}
                      onChange={(e) => { setDestination(e.target.value); if (destError) setDestError(""); }}
                      className={cn(
                        "w-full pl-11 pr-4 py-3.5 bg-neutral-50 dark:bg-neutral-900 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-xs font-semibold text-neutral-800 dark:text-white",
                        destError
                          ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                          : "border-neutral-200 dark:border-neutral-800 focus:border-primary focus:ring-primary/10"
                      )}
                    />
                  </div>
                  {destError && <span className="text-xs text-rose-550 pl-1">{destError}</span>}
                </div>

                {/* Days Input */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider pl-1">Duration (Days)</label>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => setDays(Math.max(1, days - 1))}
                      className="w-12 h-12 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xl font-bold flex items-center justify-center text-neutral-850 dark:text-white active:scale-95 transition-all cursor-pointer"
                    >
                      -
                    </button>
                    <div className="w-16 h-12 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl flex items-center justify-center font-extrabold text-sm text-neutral-800 dark:text-white shadow-sm">
                      {days}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDays(Math.min(14, days + 1))}
                      className="w-12 h-12 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xl font-bold flex items-center justify-center text-neutral-850 dark:text-white active:scale-95 transition-all cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1 pl-1">Max sandbox plan budget limit is 14 days.</p>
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
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-800 dark:text-white">
                    Budget and Style Settings
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Configure how you wish to allocate expenses and travel.</p>
                </div>

                {/* Budget Selection Cards */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider pl-1 block">Budget Tier</span>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: "Economy", label: "Economy", desc: "Eco local stays", price: "₹", color: "text-emerald-500" },
                      { id: "Comfort", label: "Comfort", desc: "Mid-range cozy", price: "₹₹", color: "text-primary" },
                      { id: "Luxury", label: "Luxury", desc: "Premium suites", price: "₹₹₹", color: "text-accent" }
                    ].map((item) => {
                      const isSelected = budget === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setBudget(item.id)}
                          className={cn(
                            "p-4 rounded-3xl border text-left flex flex-col justify-between h-28 transition-all duration-300 bg-white dark:bg-neutral-900 shadow-sm cursor-pointer",
                            isSelected 
                              ? "border-primary bg-primary/5 dark:bg-primary/10 ring-1 ring-primary"
                              : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                          )}
                        >
                          <span className={cn("text-xs font-bold", item.color)}>{item.price}</span>
                          <div>
                            <h4 className="font-extrabold text-xs text-neutral-800 dark:text-white mt-1">{item.label}</h4>
                            <p className="text-[9px] text-neutral-500 dark:text-neutral-450 mt-0.5 leading-tight">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Style Selection Cards */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-wider pl-1 block">Travel Style Vibe</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { id: "Adventure", label: "Adventure", icon: Footprints, color: "text-primary" },
                      { id: "Relaxation", label: "Relaxation", icon: Heart, color: "text-emerald-500" },
                      { id: "Cultural", label: "Cultural", icon: Compass, color: "text-primary" },
                      { id: "Foodie", label: "Foodie", icon: Sparkles, color: "text-amber-500" }
                    ].map((item) => {
                      const isSelected = travelStyle === item.id;
                      const Icon = item.icon;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setTravelStyle(item.id)}
                          className={cn(
                            "p-4 rounded-3xl border text-center flex flex-col items-center justify-center h-28 gap-2 transition-all duration-300 bg-white dark:bg-neutral-900 shadow-sm cursor-pointer",
                            isSelected 
                              ? "border-primary bg-primary/5 dark:bg-primary/10 ring-1 ring-primary"
                              : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                          )}
                        >
                          <Icon className={cn("w-5 h-5 transition-colors", isSelected ? item.color : "text-neutral-450 dark:text-neutral-500")} />
                          <span className="font-extrabold text-[11px] text-neutral-800 dark:text-white">{item.label}</span>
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
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-800 dark:text-white">
                    Travel Group Size
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Who is matching coordinates on this trip?</p>
                </div>

                {/* Travelers Cards selection */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { id: "Solo", label: "Solo", emoji: "🎒", desc: "Single walker" },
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
                          "p-4 rounded-3xl border text-center flex flex-col items-center justify-between h-36 transition-all duration-300 bg-white dark:bg-neutral-900 shadow-sm cursor-pointer",
                          isSelected 
                            ? "border-primary bg-primary/5 dark:bg-primary/10 ring-1 ring-primary"
                            : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                        )}
                      >
                        <span className="text-2xl">{item.emoji}</span>
                        <div>
                          <h4 className="font-extrabold text-xs text-neutral-800 dark:text-white mt-1">{item.label}</h4>
                          <p className="text-[9px] text-neutral-500 dark:text-neutral-450 leading-tight mt-0.5">{item.desc}</p>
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
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-800 dark:text-white">
                    Food Preferences
                  </h2>
                  <p className="text-xs text-neutral-550 dark:text-neutral-400">What local coordinates match your dining taste?</p>
                </div>

                {/* Food Preference Cards selection */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: "Local/Street", label: "Street & Local Food", icon: Utensils, desc: "Traditional stalls, night markets, and authentic bites." },
                    { id: "Fine Dining", label: "Fine Dining", icon: Award, desc: "Premium restaurants, reservation tables, and chef specials." },
                    { id: "Vegetarian", label: "Vegan/Vegetarian", icon: Heart, desc: "Plant-based dining options and organic local greens." },
                    { id: "Halal/Kosher", label: "Halal / Kosher Conformity", icon: ShieldCheck, desc: "Dining conforming strictly to religious dietary guidelines." }
                  ].map((item) => {
                    const isSelected = foodPreference === item.id;
                    const FoodIcon = item.icon;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setFoodPreference(item.id)}
                        className={cn(
                          "p-5 rounded-3xl border text-left flex flex-col justify-between h-36 transition-all duration-300 bg-white dark:bg-neutral-900 shadow-sm cursor-pointer",
                          isSelected 
                            ? "border-primary bg-primary/5 dark:bg-primary/10 ring-1 ring-primary"
                            : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
                        )}
                      >
                        <FoodIcon className={cn("w-5.5 h-5.5 transition-colors", isSelected ? "text-primary" : "text-neutral-450 dark:text-neutral-500")} />
                        <div>
                          <h4 className="font-extrabold text-xs text-neutral-800 dark:text-white mt-1">{item.label}</h4>
                          <p className="text-[9px] text-neutral-500 dark:text-neutral-450 mt-0.5 leading-normal">{item.desc}</p>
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
        <div className="flex justify-between items-center pt-6 border-t border-neutral-100 dark:border-neutral-800">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-5 py-2.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-200 font-bold rounded-2xl text-xs flex items-center space-x-1.5 transition-all shadow-sm hover:shadow cursor-pointer"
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
                className="px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs flex items-center space-x-1.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Generate Itinerary</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
