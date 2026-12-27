import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Circle, Bot, XCircle } from "lucide-react";
import { tripsAPI } from "../config/api";

const STAGES = [
  { label: "Analyzing destination vibe and details..." },
  { label: "Checking live weather and forecasts..." },
  { label: "Locating hotels and accommodations..." },
  { label: "Building personalized daily activities..." },
  { label: "Optimizing budget options and savings..." },
];

const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 45; // ~90s max before timeout

const stageMap = {
  "Analyzing destination": 0,
  "Checking weather": 1,
  "Finding hotels": 2,
  "Generating itinerary": 3,
  "Optimizing budget": 4,
  "Completed": 5
};

export default function AiLoading() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get("tripId");

  const [stageIndex, setStageIndex] = useState(0);
  const [status, setStatus] = useState("polling"); // "polling" | "done" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  const pollCountRef = useRef(0);

  // Poll the backend until trip.status === "completed" or "failed"
  useEffect(() => {
    if (!tripId) {
      setStatus("error");
      setErrorMsg("No trip ID provided. Cannot track generation progress.");
      return;
    }

    const poll = async () => {
      pollCountRef.current += 1;

      if (pollCountRef.current > MAX_POLLS) {
        setStatus("error");
        setErrorMsg("Generation is taking longer than expected. Please check My Trips in a moment.");
        return;
      }

      try {
        const { trip } = await tripsAPI.getById(tripId);

        // Bind progress directly to actual database status
        const currentStage = trip.generationStage || "Analyzing destination";
        const idx = stageMap[currentStage] !== undefined ? stageMap[currentStage] : 0;
        setStageIndex(idx);

        if (trip.status === "completed") {
          setStageIndex(STAGES.length);
          setStatus("done");

          // Small delay to show final stage checked state
          setTimeout(() => {
            navigate(`/dashboard/trip/${tripId}`);
          }, 800);
        } else if (trip.status === "failed") {
          setStatus("error");
          setErrorMsg("AI generation failed. The fallback itinerary has been saved.");
          setTimeout(() => {
            navigate(`/dashboard/trip/${tripId}`);
          }, 2500);
        }
      } catch (err) {
        // Network error — keep polling silently unless exceeded max
        if (pollCountRef.current > 5) {
          setStatus("error");
          setErrorMsg(err.message || "Lost connection. Please check My Trips.");
        }
      }
    };

    // Start polling
    const pollInterval = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(pollInterval);
  }, [tripId, navigate]);

  return (
    <div className="flex-grow flex flex-col items-center justify-center py-10 relative z-10">
      <div className="w-full max-w-md p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-[0_12px_36px_rgba(0,0,0,0.06)] dark:shadow-none space-y-8 text-center relative overflow-hidden">

        {status === "error" ? (
          <>
            {/* Error State */}
            <div className="w-20 h-20 mx-auto rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-rose-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-neutral-900 dark:text-white">Generation Issue</h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">{errorMsg}</p>
            </div>
            <button
              onClick={() => navigate("/dashboard/trips")}
              className="px-5 py-2.5 btn-primary font-bold rounded-2xl text-xs transition-all cursor-pointer border-none shadow-sm"
            >
              View My Trips
            </button>
          </>
        ) : (
          <>
            {/* Spinner Visual */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-primary/10 rounded-full" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute inset-0 border-2 border-primary border-t-transparent border-r-transparent rounded-full"
              />
              <div className="absolute w-14 h-14 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center space-x-1 shadow-inner">
                {status === "done" ? (
                  <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </>
                )}
              </div>
            </div>

            {/* Header */}
            <div className="space-y-2 text-neutral-800 dark:text-white">
              <h2 className="text-xl sm:text-2xl font-extrabold flex items-center justify-center space-x-2">
                <Bot className="w-6 h-6 text-primary animate-pulse" />
                <span>
                  {status === "done" ? "Itinerary Ready!" : "Sarthi Thinking"}
                </span>
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-light">
                {status === "done"
                  ? "Your personalized itinerary has been compiled."
                  : "Formulating routes using llama-3.3-70b-versatile..."}
              </p>
            </div>

            {/* Progress Stages */}
            <div className="space-y-4 text-left pl-2">
              {STAGES.map((stage, idx) => {
                const isCompleted = stageIndex > idx || status === "done";
                const isActive = stageIndex === idx && status !== "done";
                return (
                  <div
                    key={idx}
                    className={`flex items-center space-x-3 text-xs sm:text-sm font-semibold transition-all duration-300 ${
                      isCompleted
                        ? "text-primary opacity-100"
                        : isActive
                        ? "text-neutral-850 dark:text-white opacity-100 font-bold"
                        : "text-neutral-400 dark:text-neutral-500 opacity-60 font-light"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    ) : isActive ? (
                      <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-neutral-250 dark:text-neutral-800 shrink-0" />
                    )}
                    <span>{stage.label}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
