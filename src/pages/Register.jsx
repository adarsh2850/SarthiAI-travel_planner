import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft, Compass, Loader2, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { cn } from "../utils/cn";

export default function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const toast = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const passwordVal = watch("password");

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await registerUser(data.name, data.email, data.password);
      
      const pendingTripStr = localStorage.getItem("pending_trip");
      if (pendingTripStr) {
        try {
          const pendingTrip = JSON.parse(pendingTripStr);
          toast.info("Registering and compiling your AI itinerary...");
          const { tripsAPI } = await import("../config/api");
          const { trip } = await tripsAPI.create(pendingTrip);
          localStorage.removeItem("pending_trip");
          navigate(`/dashboard/loading?tripId=${trip._id}`, { replace: true });
          return;
        } catch (tripErr) {
          console.error("Failed to generate pending trip:", tripErr);
        }
      }
      
      toast.success("Account created! Welcome to Sarthi AI.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignUp = () => {
    toast.info("Google Sign-Up is coming soon! Please use email & password for now.");
  };

  // Password strength indicator
  const pw = watch("password") || "";
  const strength = [
    pw.length >= 8,
    /[A-Z]/.test(pw),
    /[0-9]/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ];
  const strengthScore = strength.filter(Boolean).length;
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["", "bg-rose-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F7F7] dark:bg-neutral-950 text-[#222222] dark:text-neutral-100 transition-colors duration-300 relative">

      {/* Back to Home */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-30 p-2.5 rounded-full bg-white dark:bg-neutral-900 border border-[#DDDDDD] dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-850 text-[#717171] dark:text-neutral-400 hover:text-[#222222] dark:hover:text-white transition-all flex items-center justify-center shadow-sm"
        aria-label="Back to home"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        <span className="text-xs font-bold uppercase tracking-wider pr-1">Back</span>
      </Link>

      {/* ── Left Panel: Register Form ──────────────────────────────────── */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10 min-h-screen">
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-white dark:bg-neutral-900">
          <div className="absolute inset-0 bg-dot-pattern opacity-30" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md p-8 rounded-3xl border border-[#DDDDDD] dark:border-neutral-800 bg-white dark:bg-neutral-900/80 shadow-[0_12px_36px_rgba(0,0,0,0.05)] relative z-10"
        >
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222] dark:text-white">
              Create an account
            </h1>
            <p className="text-sm text-[#717171] dark:text-neutral-400">
              Join Sarthi AI to start planning AI-powered journeys.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

            {/* Name */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="reg-name" className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="John Doe"
                  className={cn(
                    "w-full pl-10 pr-4 py-3 bg-[#F7F7F7] dark:bg-neutral-950/80 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-medium text-[#222222] dark:text-white",
                    errors.name
                      ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                      : "border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] focus:ring-[#FF385C]/10"
                  )}
                  {...register("name", {
                    required: "Name is required",
                    minLength: { value: 2, message: "Name must be at least 2 characters" },
                  })}
                />
              </div>
              {errors.name && <span className="text-xs text-rose-500 pl-1">{errors.name.message}</span>}
            </div>

            {/* Email */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="reg-email" className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  className={cn(
                    "w-full pl-10 pr-4 py-3 bg-[#F7F7F7] dark:bg-neutral-950/80 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-medium text-[#222222] dark:text-white",
                    errors.email
                      ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                      : "border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] focus:ring-[#FF385C]/10"
                  )}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" },
                  })}
                />
              </div>
              {errors.email && <span className="text-xs text-rose-500 pl-1">{errors.email.message}</span>}
            </div>

            {/* Password */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="reg-password" className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className={cn(
                    "w-full pl-10 pr-10 py-3 bg-[#F7F7F7] dark:bg-neutral-950/80 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-medium text-[#222222] dark:text-white",
                    errors.password
                      ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                      : "border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] focus:ring-[#FF385C]/10"
                  )}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#717171] hover:text-[#222222] dark:hover:text-neutral-350"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-rose-500 pl-1">{errors.password.message}</span>}

              {/* Password strength bar */}
              {pw.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-all duration-300",
                          i < strengthScore ? strengthColors[strengthScore] : "bg-neutral-200 dark:bg-neutral-800"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-[#717171] dark:text-neutral-400 font-medium">
                    Strength: <span className="font-bold">{strengthLabels[strengthScore] || "—"}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="reg-confirm" className="text-xs font-bold text-[#717171] dark:text-neutral-400 uppercase tracking-wider pl-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#717171]" />
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className={cn(
                    "w-full pl-10 pr-10 py-3 bg-[#F7F7F7] dark:bg-neutral-950/80 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-medium text-[#222222] dark:text-white",
                    errors.confirmPassword
                      ? "border-rose-500 focus:ring-rose-500/10 focus:border-rose-500"
                      : "border-[#DDDDDD] dark:border-neutral-800 focus:border-[#FF385C] focus:ring-[#FF385C]/10"
                  )}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (val) => val === passwordVal || "Passwords do not match",
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#717171] hover:text-[#222222] dark:hover:text-neutral-350"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <span className="text-xs text-rose-500 pl-1">{errors.confirmPassword.message}</span>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 btn-primary text-white font-bold rounded-2xl transition-all text-sm mt-2 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#DDDDDD] dark:border-neutral-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-neutral-900 px-3.5 text-[#717171] dark:text-neutral-400 font-bold tracking-wider rounded-full">
                Or sign up with
              </span>
            </div>
          </div>

          {/* Google */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            className="w-full py-3 bg-white dark:bg-neutral-950 border border-[#DDDDDD] dark:border-neutral-850 hover:bg-[#F7F7F7] dark:hover:bg-neutral-900 text-[#222222] dark:text-neutral-350 font-semibold rounded-2xl transition-all flex items-center justify-center space-x-2 text-sm shadow-sm cursor-pointer"
          >
            <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="mt-8 text-center text-xs text-[#717171] dark:text-neutral-400">
            Already have an account?{" "}
            <Link to="/login" className="text-[#FF385C] hover:underline font-bold">
              Sign In
            </Link>
          </div>
        </motion.div>
      </div>

      {/* ── Right Panel: Showcase (Airbnb style) ─────────────────────── */}
      <div className="hidden md:flex w-1/2 relative flex-col justify-between p-12 overflow-hidden border-l border-[#DDDDDD] dark:border-neutral-800">
        {/* Full screen cover image */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] hover:scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/60 z-0" />

        <div className="relative z-10 flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#FF385C] shadow-md">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white drop-shadow-sm">
            Sarthi<span className="text-[#FF385C]">AI</span>
          </span>
        </div>

        {/* Feature list in card overlay */}
        <div className="relative z-10 space-y-4 max-w-sm mx-auto p-6 rounded-3xl border border-white/20 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl shadow-2xl">
          <h3 className="text-sm font-extrabold text-[#222222] dark:text-white border-b border-[#DDDDDD] dark:border-neutral-800 pb-2 text-left">
            Everything you need to travel smarter
          </h3>
          <div className="space-y-3 pt-1">
            {[
              { icon: "✈️", text: "AI-generated day-by-day itineraries" },
              { icon: "💬", text: "AI Chat Assistant for real-time guidance" },
              { icon: "📊", text: "Budget analytics & cost optimization" },
              { icon: "🌍", text: "Destination reality checks & safety scores" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F7F7] dark:bg-neutral-950 border border-[#DDDDDD]/40 dark:border-neutral-850">
                <span className="text-lg">{item.icon}</span>
                <span className="text-xs font-bold text-[#717171] dark:text-neutral-350">{item.text}</span>
                <Check className="w-3.5 h-3.5 text-emerald-500 ml-auto shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-left space-y-1">
          <p className="text-sm font-semibold text-white max-w-sm drop-shadow-md">
            "Plan smarter. Travel better. Let AI craft your perfect itinerary."
          </p>
          <span className="text-xs text-white/80 font-bold block">— Sarthi AI</span>
        </div>
      </div>
    </div>
  );
}
