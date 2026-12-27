import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, Loader2, Compass, RefreshCw, AlertTriangle } from "lucide-react";
import { cn } from "../utils/cn";
import { tripsAPI } from "../config/api";
import { useAuth } from "../context/AuthContext";

export default function ChatAssistant() {
  const { isAuthenticated } = useAuth();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "init",
      sender: "ai",
      text: "Hi! I'm Sarthi, your AI travel companion. Connect your planned trip using the selector above and ask me anything — budget tips, packing guides, weather, hidden gems, or day swaps!",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [lastFailedQuery, setLastFailedQuery] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const suggestedPrompts = [
    { text: "💰 Optimize budget", prompt: "Could you analyze my itinerary and suggest cost optimizations or budget tips?" },
    { text: "⚠️ Things to avoid", prompt: "What scams, safety risks, or common traveler mistakes should I avoid at my destination?" },
    { text: "🔁 Refresh Day 1", prompt: "Can you suggest some alternative events or swaps to make day 1 more relaxed and scenic?" },
    { text: "🌤️ Weather advice", prompt: "What is the seasonal weather like for my trip and what should I pack for it?" },
    { text: "🧳 Packing list", prompt: "Provide a concise packing list tailored to my travel style, duration, and destination." },
    { text: "🍜 Food guide", prompt: "What local dishes must I try and which restaurants or markets should I visit?" },
  ];

  // Fetch user trips to associate chat context
  useEffect(() => {
    if (!isAuthenticated) return;
    tripsAPI
      .getAll()
      .then(({ trips: list }) => {
        setTrips(list || []);
        if (list && list.length > 0) {
          setSelectedTripId(list[0]._id);
        }
      })
      .catch((err) => {
        console.error("Failed to load trips for chat context:", err);
      });
  }, [isAuthenticated]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (query) => {
    if (!query?.trim()) return;

    setLastFailedQuery(null);

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const history = messages
        .filter((m) => m.id !== "init" && !m.isError)
        .slice(-8)
        .map((m) => ({ sender: m.sender, text: m.text }));

      const res = await tripsAPI.chat({
        tripId: selectedTripId || undefined,
        message: query.trim(),
        chatHistory: history,
      });

      const replyText = res.reply;
      const responseMsgId = `ai-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        {
          id: responseMsgId,
          sender: "ai",
          text: "",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);

      // Character-by-character typing animation
      let currentIndex = 0;
      let currentStr = "";
      const interval = setInterval(() => {
        if (currentIndex < replyText.length) {
          currentStr += replyText.charAt(currentIndex);
          setMessages((prev) =>
            prev.map((m) => (m.id === responseMsgId ? { ...m, text: currentStr } : m))
          );
          currentIndex += 4;
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === responseMsgId ? { ...m, text: replyText } : m))
          );
          clearInterval(interval);
        }
      }, 10);
    } catch (err) {
      console.error("Chat error:", err);
      setLastFailedQuery(query.trim());
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: "ai",
          text: `⚠️ ${err.message || "Something went wrong connecting to Sarthi AI. Please try again."}`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isError: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (e, customText = null) => {
    e?.preventDefault();
    const query = customText || inputValue;
    if (customText) {
      sendMessage(query);
    } else {
      setInputValue("");
      sendMessage(query);
    }
    inputRef.current?.focus();
  };

  const handleRetry = () => {
    if (lastFailedQuery) {
      setMessages((prev) => prev.filter((m) => !m.isError));
      sendMessage(lastFailedQuery);
    }
  };

  const selectedTrip = trips.find((t) => t._id === selectedTripId);

  // Inline markdown renderer
  const renderMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-1.5">
        {lines.map((line, idx) => {
          if (line.startsWith("### "))
            return (
              <h4 key={idx} className="text-xs font-black text-primary mt-3 mb-1 uppercase tracking-wider">
                {line.slice(4)}
              </h4>
            );
          if (line.startsWith("## "))
            return (
              <h3 key={idx} className="text-sm font-extrabold text-foreground mt-3 mb-1.5 border-b border-border pb-1">
                {line.slice(3)}
              </h3>
            );
          if (line.startsWith("# "))
            return (
              <h2 key={idx} className="text-base font-black text-foreground mt-3 mb-2">
                {line.slice(2)}
              </h2>
            );
          if (line.trim().startsWith("- ") || line.trim().startsWith("* "))
            return (
              <div key={idx} className="flex items-start space-x-2 pl-2">
                <span className="text-primary shrink-0 mt-1">•</span>
                <span className="text-xs text-foreground font-light">{parseInline(line.trim().slice(2))}</span>
              </div>
            );
          if (/^\d+\.\s/.test(line.trim())) {
            const match = line.trim().match(/^(\d+\.)\s(.*)/);
            if (match)
              return (
                <div key={idx} className="flex items-start space-x-2 pl-2">
                  <span className="text-primary font-bold shrink-0 text-xs mt-0.5">{match[1]}</span>
                  <span className="text-xs text-foreground font-light">{parseInline(match[2])}</span>
                </div>
              );
          }
          if (line.trim().startsWith("> "))
            return (
              <blockquote key={idx} className="border-l-2 border-primary pl-3 py-1 my-1 bg-primary/5 rounded-r-lg text-xs italic text-muted-foreground">
                {parseInline(line.trim().slice(2))}
              </blockquote>
            );
          if (line.trim() === "") return <div key={idx} className="h-1" />;
          return (
            <p key={idx} className="text-xs text-foreground font-light leading-relaxed">
              {parseInline(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const parseInline = (text) => {
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
    return text.split(regex).map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return <strong key={i} className="font-extrabold text-primary">{part.slice(2, -2)}</strong>;
      if (part.startsWith("*") && part.endsWith("*"))
        return <em key={i} className="italic text-muted-foreground">{part.slice(1, -1)}</em>;
      if (part.startsWith("`") && part.endsWith("`"))
        return <code key={i} className="px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono">{part.slice(1, -1)}</code>;
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="flex-grow flex flex-col space-y-5 text-left z-10 relative h-[calc(100vh-140px)]">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center space-x-2">
            <Bot className="w-8 h-8 text-primary" />
            <span>AI Co-Pilot</span>
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            Context-aware chat with Sarthi — powered by llama-3.3-70b-versatile.
          </p>
        </div>

        {/* Trip context selector */}
        {isAuthenticated && trips.length > 0 && (
          <div className="flex items-center space-x-2 bg-muted/40 dark:bg-neutral-800/60 border border-border rounded-2xl px-3.5 py-2 shadow-sm">
            <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="text-[10px] uppercase font-bold text-muted-foreground whitespace-nowrap">Context:</span>
            <select
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="bg-transparent text-foreground font-bold text-xs focus:outline-none cursor-pointer pr-2"
            >
              <option value="" className="bg-card text-foreground">General (No Trip)</option>
              {trips.map((t) => (
                <option key={t._id} value={t._id} className="bg-card text-foreground">
                  {t.destination} ({t.days}d)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Chat Interface Grid */}
      <div className="flex-grow flex flex-col lg:flex-row gap-5 min-h-[350px]">

        {/* Left: Chat stream */}
        <div className="flex-grow lg:w-8/12 flex flex-col bg-card border border-border rounded-3xl overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.04)] dark:shadow-none">

          {/* Active trip banner */}
          {selectedTrip && (
            <div className="px-5 py-2 bg-primary/5 dark:bg-primary/10 border-b border-primary/20 text-[10px] text-primary font-bold flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span>Synced: {selectedTrip.destination}</span>
              </span>
              <span className="text-muted-foreground uppercase font-black tracking-widest">
                {selectedTrip.budget} • {selectedTrip.travelStyle}
              </span>
            </div>
          )}

          {/* Messages */}
          <div className="flex-grow p-5 overflow-y-auto space-y-4 max-h-[calc(100vh-360px)] [&::-webkit-scrollbar]:hidden">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isAi = msg.sender === "ai";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "flex space-x-3 items-end max-w-[88%] sm:max-w-[78%]",
                      isAi ? "mr-auto text-left" : "ml-auto flex-row-reverse space-x-reverse text-right"
                    )}
                  >
                    {/* Avatar */}
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                        isAi ? "bg-primary text-white" : "bg-muted dark:bg-neutral-700 text-muted-foreground"
                      )}
                    >
                      {isAi ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div
                        className={cn(
                          "p-4 rounded-3xl text-xs leading-relaxed text-left",
                          isAi
                            ? msg.isError
                              ? "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-bl-sm"
                              : "bg-muted/60 dark:bg-neutral-800 text-foreground rounded-bl-sm"
                            : "bg-primary text-white rounded-br-sm"
                        )}
                      >
                        {isAi ? renderMarkdown(msg.text) : <span>{msg.text}</span>}

                        {/* Retry button inside error messages */}
                        {msg.isError && lastFailedQuery && (
                          <button
                            onClick={handleRetry}
                            className="mt-3 flex items-center space-x-1.5 text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-200 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Retry message</span>
                          </button>
                        )}
                      </div>
                      <span className="text-[9px] text-muted-foreground block px-2">
                        {msg.time}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex space-x-3 items-end mr-auto"
              >
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="p-3.5 rounded-3xl rounded-bl-sm bg-muted/60 dark:bg-neutral-800 flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </div>
                  <span className="text-[11px] text-muted-foreground font-medium">Sarthi is thinking...</span>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input bar */}
          <form
            onSubmit={handleSend}
            className="p-4 border-t border-border bg-card flex space-x-2.5 items-center"
          >
            <input
              ref={inputRef}
              type="text"
              placeholder={
                selectedTripId
                  ? "Ask for recommendations, weather, packing advice..."
                  : "Ask general travel questions, or select a trip above..."
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-grow px-4 py-3 bg-muted/40 dark:bg-neutral-900 border border-border focus:border-primary rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all text-xs font-semibold text-foreground placeholder:text-muted-foreground"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !inputValue.trim()}
              className="btn-primary w-11 h-11 rounded-2xl flex items-center justify-center transition-all shadow-sm cursor-pointer shrink-0 active:scale-95 border-none disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              {isTyping ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </form>
        </div>

        {/* Right: Suggested prompts + info */}
        <div className="lg:w-4/12 flex flex-col space-y-4">
          <div className="p-5 rounded-3xl bg-card border border-border shadow-[0_6px_16px_rgba(0,0,0,0.03)] dark:shadow-none space-y-4 text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span>Suggested Queries</span>
            </h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed font-light">
              Tap any chip to instantly send a context-aware instruction to Sarthi.
            </p>

            <div className="grid grid-cols-1 gap-2 pt-1">
              {suggestedPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={(e) => handleSend(e, item.prompt)}
                  disabled={isTyping}
                  className="p-3 text-[11px] font-semibold text-foreground bg-muted/30 dark:bg-neutral-900 border border-border hover:border-primary rounded-2xl text-left hover:bg-primary/5 dark:hover:bg-primary/10 transition-all leading-normal cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {item.text}
                </button>
              ))}
            </div>
          </div>

          {/* Info card */}
          <div className="p-5 rounded-3xl bg-muted/20 dark:bg-neutral-900 border border-border text-[11px] text-muted-foreground leading-relaxed font-light text-left flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              Sarthi injects your trip's destination, days, budget, style, and full itinerary into the AI context for hyper-personalized answers.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
