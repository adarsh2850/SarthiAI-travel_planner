const express = require("express");
const router = express.Router();
const {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getDashboardStats,
  regenerateDayController,
  chatWithAssistant,
  getTripWeather,
  getDynamicExplore,
} = require("../controllers/trip.controller");
const { protect } = require("../middleware/auth.middleware");

// GET  /api/trips/explore    — dynamic Groq-powered explore recommendations (public)
router.get("/explore", getDynamicExplore);

// All other trip routes are protected
router.use(protect);

// GET  /api/trips/dashboard  — stats overview
router.get("/dashboard", getDashboardStats);

// POST /api/trips/generate   — create + generate AI itinerary
router.post("/generate", createTrip);

// POST /api/trips/chat       — chat with AI assistant (must be before /:id wildcard)
router.post("/chat", chatWithAssistant);

// GET  /api/trips            — list all user trips
router.get("/", getTrips);

// GET  /api/trips/:id/weather — live/fallback weather
router.get("/:id/weather", getTripWeather);

// GET  /api/trips/:id        — single trip
router.get("/:id", getTripById);

// PUT  /api/trips/:id        — update trip (full update / regenerate all)
router.put("/:id", updateTrip);

// PATCH /api/trips/:id/day   — regenerate a single day
router.patch("/:id/day", regenerateDayController);

// DELETE /api/trips/:id      — delete trip
router.delete("/:id", deleteTrip);

module.exports = router;
