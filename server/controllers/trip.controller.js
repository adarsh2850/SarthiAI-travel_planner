const mongoose = require("mongoose");
const Trip = require("../models/Trip.model");
const { 
  generateItinerary, 
  regenerateDay: regenerateDayService, 
  chatWithAssistant: chatWithAssistantService,
  getFallbackCoords,
  getFallbackHotels,
  getFallbackPlaces,
  getFallbackBudgetAlternatives,
  generateExploreSuggestions
} = require("../services/groq.service");

// Sleep helper utility
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getPriceForBudget = (budget) => {
  if (budget === "Luxury") return Math.floor(9000 + Math.random() * 15000);
  if (budget === "Comfort") return Math.floor(3500 + Math.random() * 5000);
  return Math.floor(1200 + Math.random() * 2300);
};

const getAmenitiesForBudget = (budget) => {
  if (budget === "Luxury") return ["Free Wi-Fi", "Infinity Pool", "Luxury Spa", "24/7 Room Service", "Valet Parking"];
  if (budget === "Comfort") return ["Free Wi-Fi", "Swimming Pool", "Complimentary Breakfast", "Fitness Center"];
  return ["Free Wi-Fi", "Shared Lounge", "Laundry Service", "Bicycle Rental"];
};

// Fetch real hotels via Geoapify or Foursquare APIs, falling back to Groq or deterministic generation
const fetchHotelsHelper = async (destination, coordinates, budget) => {
  const { lat, lng } = coordinates;
  const geoapifyKey = process.env.GEOAPIFY_API_KEY;
  const foursquareKey = process.env.FOURSQUARE_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let hotels = [];

  // 1. Try Foursquare if key is present
  if (foursquareKey) {
    try {
      console.log("🏨 Fetching hotels from Foursquare API...");
      const url = `https://api.foursquare.com/v3/places/search?ll=${lat},${lng}&categories=19014&limit=6`;
      const response = await fetch(url, {
        headers: {
          Authorization: foursquareKey,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          hotels = data.results.map((result) => {
            const hLat = result.geocodes?.main?.latitude || lat;
            const hLng = result.geocodes?.main?.longitude || lng;
            const distKm = result.distance ? (result.distance / 1000).toFixed(1) : "1.2";
            return {
              name: result.name,
              image: `Premium hotel accommodation in ${destination}`,
              rating: Number((4.0 + Math.random() * 0.9).toFixed(1)),
              pricePerNight: getPriceForBudget(budget),
              distance: `${distKm} km from center`,
              amenities: getAmenitiesForBudget(budget),
              lat: hLat,
              lng: hLng,
            };
          });
        }
      }
    } catch (err) {
      console.error("❌ Foursquare API error:", err.message);
    }
  }

  // 2. Try Geoapify if hotels list is still empty and key is present
  if (hotels.length === 0 && geoapifyKey) {
    try {
      console.log("🏨 Fetching hotels from Geoapify API...");
      const url = `https://api.geoapify.com/v2/places?categories=accommodation.hotel&filter=circle:${lng},${lat},20000&bias=proximity:${lng},${lat}&limit=6&apiKey=${geoapifyKey}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data.features && data.features.length > 0) {
          hotels = data.features.map((feat) => {
            const props = feat.properties;
            const hLat = props.lat || lat;
            const hLng = props.lon || lng;
            const distKm = props.distance ? (props.distance / 1000).toFixed(1) : "1.5";
            return {
              name: props.name || props.address_line1 || `Cozy Stay in ${destination}`,
              image: `Beautiful hotel accommodation in ${destination}`,
              rating: Number((4.1 + Math.random() * 0.8).toFixed(1)),
              pricePerNight: getPriceForBudget(budget),
              distance: `${distKm} km from center`,
              amenities: getAmenitiesForBudget(budget),
              lat: hLat,
              lng: hLng,
            };
          });
        }
      }
    } catch (err) {
      console.error("❌ Geoapify API error:", err.message);
    }
  }

  // 3. Try Groq AI for dynamic real hotels fallback if keys are missing
  if (hotels.length === 0 && groqKey) {
    try {
      console.log("🏨 Querying Groq AI for dynamic hotels...");
      const Groq = require("groq-sdk");
      const client = new Groq({ apiKey: groqKey });
      const prompt = `You are a travel assistant. Suggest 4 real or highly realistic hotel options in "${destination}" for a "${budget}" budget.
Return ONLY a valid JSON array of objects (no markdown, no formatting, no wrapper) with this exact structure:
[
  {
    "name": "Hotel Name",
    "image": "Description of the hotel's appearance and view",
    "rating": 4.7,
    "pricePerNight": 6500,
    "distance": "1.2 km from center",
    "amenities": ["Free Wi-Fi", "Pool", "Breakfast"],
    "lat": ${lat + 0.005},
    "lng": ${lng - 0.005}
  }
]
- "pricePerNight" must be a number in Indian Rupees (INR) matching the budget tier: Economy (₹1500 - ₹3500), Comfort (₹3500 - ₹8500), Luxury (₹8500 - ₹25000+).
- Ensure coordinates are close to lat: ${lat}, lng: ${lng}.`;

      const completion = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 1024,
      });

      const content = completion.choices[0]?.message?.content?.trim();
      if (content) {
        const jsonStr = content
          .replace(/^```json?\n?/i, "")
          .replace(/^```\n?/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          hotels = parsed.map(h => ({
            name: h.name,
            image: h.image || `Premium hotel in ${destination}`,
            rating: typeof h.rating === 'number' ? h.rating : 4.5,
            pricePerNight: typeof h.pricePerNight === 'number' ? h.pricePerNight : getPriceForBudget(budget),
            distance: h.distance || "1.0 km from center",
            amenities: Array.isArray(h.amenities) ? h.amenities : getAmenitiesForBudget(budget),
            lat: typeof h.lat === 'number' ? h.lat : lat + 0.002,
            lng: typeof h.lng === 'number' ? h.lng : lng - 0.002
          }));
        }
      }
    } catch (err) {
      console.error("❌ Groq hotel recommendation failed, using deterministic local generator:", err.message);
    }
  }

  // 4. Fall back to local generator
  if (hotels.length === 0) {
    console.log("🏨 Generating local deterministic hotels...");
    hotels = [
      {
        name: `${destination} Grand Heritage Palace`,
        image: "Premium heritage hotel with historic charm",
        rating: 4.8,
        pricePerNight: budget === "Luxury" ? 18000 : budget === "Comfort" ? 7500 : 3200,
        distance: "0.8 km from center",
        amenities: ["Free Wi-Fi", "Swimming Pool", "Spa", "Fitness Center"],
        lat: lat + 0.005,
        lng: lng - 0.005
      },
      {
        name: `Sarthi ${destination} Heights Resort`,
        image: "Sleek modern resort with sweeping views of the valley",
        rating: 4.7,
        pricePerNight: budget === "Luxury" ? 22000 : budget === "Comfort" ? 8200 : 3400,
        distance: "2.1 km from center",
        amenities: ["Free Wi-Fi", "Infinity Pool", "Sky Lounge", "Buffet Breakfast"],
        lat: lat - 0.012,
        lng: lng + 0.010
      },
      {
        name: `Zen Garden Boutique Stay`,
        image: "Cozy eco-friendly boutique hotel in a quiet location",
        rating: 4.9,
        pricePerNight: budget === "Luxury" ? 12000 : budget === "Comfort" ? 6200 : 2800,
        distance: "1.5 km from center",
        amenities: ["Free Wi-Fi", "Organic Tea House", "Airport Shuttle"],
        lat: lat + 0.010,
        lng: lng + 0.015
      },
      {
        name: `${destination} Backpackers Lodge`,
        image: "Vibrant social lodge with nice outdoor seating",
        rating: 4.5,
        pricePerNight: budget === "Luxury" ? 6500 : budget === "Comfort" ? 2500 : 1200,
        distance: "0.5 km from center",
        amenities: ["Free Wi-Fi", "Shared Kitchen", "Social Lounge", "Bicycle Rental"],
        lat: lat - 0.005,
        lng: lng - 0.015
      }
    ];
  }

  return hotels.slice(0, 4).map(h => ({
    ...h,
    pricePerNight: Number(h.pricePerNight) || 5000,
    rating: Number(h.rating) || 4.5
  }));
};

// Background generator running the asynchronous pipeline stage-by-stage
const generateTripInBackground = async (tripId) => {
  try {
    const trip = await Trip.findById(tripId);
    if (!trip) return;

    console.log(`🚀 Starting background itinerary generation for trip ${tripId} (${trip.destination})...`);

    // --- STAGE 1: Analyzing destination ---
    trip.generationStage = "Analyzing destination";
    trip.status = "generating";
    await trip.save();
    await sleep(1000);

    const coords = getFallbackCoords(trip.destination);
    trip.coordinates = coords;

    // --- STAGE 2: Checking weather ---
    trip.generationStage = "Checking weather";
    await trip.save();
    await sleep(1000);

    // --- STAGE 3: Finding hotels ---
    trip.generationStage = "Finding hotels";
    await trip.save();

    const hotels = await fetchHotelsHelper(trip.destination, coords, trip.budget);
    trip.hotels = hotels;
    await sleep(1000);

    // --- STAGE 4: Generating itinerary ---
    trip.generationStage = "Generating itinerary";
    await trip.save();

    const itineraryData = await generateItinerary({
      destination: trip.destination,
      days: trip.days,
      budget: trip.budget,
      travelStyle: trip.travelStyle,
      travelers: trip.travelers,
      foodPreference: trip.foodPreference,
    });

    trip.itinerary = { days: itineraryData.days || [] };

    if (itineraryData.coordinates) {
      trip.coordinates = itineraryData.coordinates;
    }
    if (itineraryData.places && itineraryData.places.length > 0) {
      trip.places = itineraryData.places;
    } else {
      trip.places = getFallbackPlaces(trip.destination, trip.coordinates);
    }
    await sleep(1000);

    // --- STAGE 5: Optimizing budget ---
    trip.generationStage = "Optimizing budget";
    await trip.save();

    if (itineraryData.budgetAlternatives && itineraryData.budgetAlternatives.length > 0) {
      trip.budgetAlternatives = itineraryData.budgetAlternatives;
    } else {
      trip.budgetAlternatives = getFallbackBudgetAlternatives();
    }
    await sleep(1000);

    // Done
    trip.generationStage = "Completed";
    trip.status = "completed";
    await trip.save();
    console.log(`✅ Background itinerary generation succeeded for trip ${tripId}!`);
  } catch (err) {
    console.error(`❌ Background itinerary generation failed for trip ${tripId}:`, err);
    try {
      await Trip.findByIdAndUpdate(tripId, { status: "failed" });
    } catch (dbErr) {
      console.error("Could not set trip status to failed:", dbErr);
    }
  }
};

// ── Create Trip + Generate Itinerary ─────────────────────────────────────────
const createTrip = async (req, res, next) => {
  try {
    const { destination, days, budget, travelStyle, travelers, foodPreference, startDate, image } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ message: "Destination and days are required." });
    }

    const numDays = Number(days);
    if (isNaN(numDays) || numDays < 1 || numDays > 14) {
      return res.status(400).json({ message: "Days must be between 1 and 14." });
    }

    // Map frontend 'Moderate' → 'Comfort' for legacy compatibility
    const normalizedBudget = budget === "Moderate" ? "Comfort" : (budget || "Comfort");

    // Create the trip in pending/generating state first
    const trip = await Trip.create({
      userId: req.user.id,
      destination: destination.trim(),
      days: numDays,
      budget: normalizedBudget,
      travelStyle: travelStyle || "Cultural",
      travelers: travelers || "Solo",
      foodPreference: foodPreference || "Local/Street",
      startDate: startDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      image: image || `https://loremflickr.com/1200/600/${encodeURIComponent(destination.trim().split(',')[0])},travel`,
      status: "generating",
      generationStage: "Analyzing destination",
    });

    // Start background generation asynchronously
    generateTripInBackground(trip._id).catch((err) => {
      console.error("❌ Background trip generation worker error:", err.message);
    });

    res.status(201).json({ message: "Trip created successfully.", trip });
  } catch (err) {
    next(err);
  }
};

// ── Get All Trips for authenticated user ──────────────────────────────────────
const getTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ trips });
  } catch (err) {
    next(err);
  }
};

// ── Get Single Trip ───────────────────────────────────────────────────────────
const getTripById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const trip = await Trip.findOne({ _id: id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    // Dynamic Back-Compatibility Population for legacy trips (only for non-generating/pending trips)
    let modified = false;
    if (trip.status !== "generating" && trip.status !== "pending") {
      if (!trip.image) {
        trip.image = `https://loremflickr.com/1200/600/${encodeURIComponent(trip.destination.trim().split(',')[0])},travel`;
        modified = true;
      }
      if (!trip.coordinates || !trip.coordinates.lat) {
        trip.coordinates = getFallbackCoords(trip.destination);
        modified = true;
      }
      if (!trip.hotels || trip.hotels.length === 0) {
        trip.hotels = getFallbackHotels(trip.destination, trip.coordinates);
        modified = true;
      }
      if (!trip.places || trip.places.length === 0) {
        trip.places = getFallbackPlaces(trip.destination, trip.coordinates);
        modified = true;
      }
      if (!trip.budgetAlternatives || trip.budgetAlternatives.length === 0) {
        trip.budgetAlternatives = getFallbackBudgetAlternatives();
        modified = true;
      }

      // Also populate events' lat/lng in itinerary
      if (trip.itinerary && Array.isArray(trip.itinerary.days)) {
        trip.itinerary.days.forEach((dayObj, dayIdx) => {
          if (Array.isArray(dayObj.events)) {
            dayObj.events.forEach((eventObj, eventIdx) => {
              if (eventObj.lat === undefined || eventObj.lat === null) {
                eventObj.lat = trip.coordinates.lat + (0.01 + (eventIdx * 0.005) - (dayIdx * 0.003));
                eventObj.lng = trip.coordinates.lng + (-0.01 - (eventIdx * 0.004) + (dayIdx * 0.005));
                eventObj.type = eventObj.type || "Activity";
                modified = true;
              }
            });
          }
        });
      }
    }

    if (modified) {
      trip.markModified("itinerary");
      trip.markModified("hotels");
      trip.markModified("places");
      trip.markModified("budgetAlternatives");
      await trip.save();
    }

    res.status(200).json({ trip });
  } catch (err) {
    next(err);
  }
};

// ── Update Trip ───────────────────────────────────────────────────────────────
const updateTrip = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const trip = await Trip.findOne({ _id: id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    const { destination, days, budget, travelStyle, travelers, foodPreference, startDate, image, regenerate } = req.body;

    // Validate days if provided
    if (days !== undefined) {
      const numDays = Number(days);
      if (isNaN(numDays) || numDays < 1 || numDays > 14) {
        return res.status(400).json({ message: "Days must be between 1 and 14." });
      }
      trip.days = numDays;
    }

    if (destination !== undefined) {
      trip.destination = destination.trim();
      if (!image) {
        trip.image = `https://loremflickr.com/1200/600/${encodeURIComponent(trip.destination.split(',')[0])},travel`;
      }
    }
    if (budget !== undefined) trip.budget = budget;
    if (travelStyle !== undefined) trip.travelStyle = travelStyle;
    if (travelers !== undefined) trip.travelers = travelers;
    if (foodPreference !== undefined) trip.foodPreference = foodPreference;
    if (startDate !== undefined) trip.startDate = startDate;
    if (image !== undefined) {
      trip.image = image || `https://loremflickr.com/1200/600/${encodeURIComponent(trip.destination.split(',')[0])},travel`;
    }

    // Optionally regenerate itinerary
    if (regenerate) {
      trip.status = "generating";
      await trip.save();

      try {
        const itineraryData = await generateItinerary({
          destination: trip.destination,
          days: trip.days,
          budget: trip.budget,
          travelStyle: trip.travelStyle,
          travelers: trip.travelers,
          foodPreference: trip.foodPreference,
        });
        trip.itinerary = { days: itineraryData.days || [] };
        trip.coordinates = itineraryData.coordinates || getFallbackCoords(trip.destination);
        trip.hotels = itineraryData.hotels || getFallbackHotels(trip.destination, trip.coordinates);
        trip.places = itineraryData.places || getFallbackPlaces(trip.destination, trip.coordinates);
        trip.budgetAlternatives = itineraryData.budgetAlternatives || getFallbackBudgetAlternatives();
        trip.status = "completed";
      } catch (aiErr) {
        console.error("Regeneration error:", aiErr.message);
        trip.status = "failed";
      }
    }

    await trip.save();
    res.status(200).json({ message: "Trip updated successfully.", trip });
  } catch (err) {
    next(err);
  }
};

// ── Delete Trip ───────────────────────────────────────────────────────────────
const deleteTrip = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const trip = await Trip.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    res.status(200).json({ message: "Trip deleted successfully." });
  } catch (err) {
    next(err);
  }
};

// ── Dashboard Stats ───────────────────────────────────────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const trips = await Trip.find({ userId: req.user.id });

    if (trips.length === 0) {
      return res.status(200).json({
        stats: {
          totalTrips: 0,
          upcomingTrips: 0,
          completedTrips: 0,
          totalDays: 0,
          countriesVisited: 0,
          budgetSaved: 0,
          favoriteStyle: "N/A",
          favoriteDestination: "N/A",
          travelStreak: 0,
        },
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalTrips = trips.length;

    const upcomingTrips = trips.filter((t) => {
      if (!t.startDate) return false;
      return new Date(t.startDate) >= today;
    }).length;

    const completedTrips = trips.filter((t) => {
      if (!t.startDate) return false;
      return new Date(t.startDate) < today;
    }).length;

    const totalDays = trips.reduce((sum, t) => sum + (Number(t.days) || 0), 0);

    const countries = trips.map((t) => {
      const parts = t.destination.split(",");
      return parts.length > 1 ? parts[parts.length - 1].trim() : parts[0].trim();
    });
    const countriesVisited = new Set(countries).size;

    const budgetSaved = trips.reduce((sum, t) => {
      const multiplier = t.budget === "Luxury" ? 12000 : t.budget === "Comfort" ? 6000 : 3000;
      return sum + multiplier * (Number(t.days) || 1);
    }, 0);

    const styleMap = {};
    const destMap = {};
    trips.forEach((t) => {
      if (t.travelStyle) {
        styleMap[t.travelStyle] = (styleMap[t.travelStyle] || 0) + 1;
      }
      if (t.destination) {
        const city = t.destination.split(",")[0].trim();
        destMap[city] = (destMap[city] || 0) + 1;
      }
    });

    const favoriteStyle =
      Object.keys(styleMap).sort((a, b) => styleMap[b] - styleMap[a])[0] || "N/A";

    const favoriteDestination =
      Object.keys(destMap).sort((a, b) => destMap[b] - destMap[a])[0] || "N/A";

    // Calculate travel streak (consecutive trips within 60 days of each other)
    let travelStreak = 0;
    const sortedDates = trips
      .map((t) => (t.startDate ? new Date(t.startDate) : null))
      .filter(Boolean)
      .sort((a, b) => a - b);

    if (sortedDates.length > 0) {
      let currentStreak = 1;
      let maxStreak = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        const diffTime = Math.abs(sortedDates[i] - sortedDates[i - 1]);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 60) {
          // If they are on different days or same day
          if (diffDays > 0) {
            currentStreak++;
            if (currentStreak > maxStreak) {
              maxStreak = currentStreak;
            }
          }
        } else {
          currentStreak = 1;
        }
      }
      travelStreak = maxStreak;
    }

    res.status(200).json({
      stats: {
        totalTrips,
        upcomingTrips,
        completedTrips,
        totalDays,
        countriesVisited,
        budgetSaved,
        favoriteStyle,
        favoriteDestination,
        travelStreak,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Regenerate a Single Day ───────────────────────────────────────────────────
const regenerateDayController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { dayNumber } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const dayNum = Number(dayNumber);
    if (isNaN(dayNum) || dayNum < 1) {
      return res.status(400).json({ message: "Valid dayNumber is required." });
    }

    const trip = await Trip.findOne({ _id: id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    const newDay = await regenerateDayService({
      destination: trip.destination,
      dayNumber: dayNum,
      budget: trip.budget,
      travelStyle: trip.travelStyle,
      travelers: trip.travelers,
      foodPreference: trip.foodPreference,
    });

    // Replace the specific day in the itinerary
    if (trip.itinerary && Array.isArray(trip.itinerary.days)) {
      const dayIdx = trip.itinerary.days.findIndex((d) => d.day === dayNum);
      if (dayIdx >= 0) {
        trip.itinerary.days[dayIdx] = newDay;
      } else {
        trip.itinerary.days.push(newDay);
      }
      trip.markModified("itinerary");
    } else {
      trip.itinerary = { days: [newDay] };
    }

    await trip.save();
    res.status(200).json({ message: "Day regenerated successfully.", day: newDay, trip });
  } catch (err) {
    next(err);
  }
};

// ── Chat with AI Assistant ───────────────────────────────────────────────────
const chatWithAssistant = async (req, res, next) => {
  try {
    const { tripId, message, chatHistory } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required." });
    }

    let trip = null;
    if (tripId) {
      if (!mongoose.Types.ObjectId.isValid(tripId)) {
        return res.status(400).json({ message: "Invalid trip ID format." });
      }
      trip = await Trip.findOne({ _id: tripId, userId: req.user.id });
    }

    const reply = await chatWithAssistantService({
      destination: trip ? trip.destination : "",
      days: trip ? trip.days : 0,
      budget: trip ? trip.budget : "Comfort",
      travelStyle: trip ? trip.travelStyle : "Cultural",
      travelers: trip ? trip.travelers : "Solo",
      foodPreference: trip ? trip.foodPreference : "Local/Street",
      itinerary: trip ? {
        days: trip.itinerary?.days || [],
        hotels: trip.hotels || [],
        places: trip.places || [],
        budgetAlternatives: trip.budgetAlternatives || [],
        coordinates: trip.coordinates
      } : null,
      message,
      chatHistory,
    });

    res.status(200).json({ reply });
  } catch (err) {
    next(err);
  }
};

// ── Weather Controller ────────────────────────────────────────────────────────
const generateFallbackWeather = (cityName, startDateStr) => {
  const date = startDateStr ? new Date(startDateStr) : new Date();
  const month = date.getMonth();
  
  let hash = 0;
  for (let i = 0; i < cityName.length; i++) {
    hash = cityName.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const isTropical = cityName.toLowerCase().match(/(bali|goa|mumbai|singapore|bangkok|phuket|maldives|dubai)/i);
  const isColdPeak = cityName.toLowerCase().match(/(swiss|alps|manali|reykjavik|iceland|mount|himalayas)/i);

  let baseTemp = 20;
  let humidity = 60;
  let windSpeed = 15;
  let weatherDesc = "Clear Sky";
  let weatherIcon = "01d";

  if (isTropical) {
    baseTemp = 27 + (hash % 6);
    humidity = 70 + (hash % 15);
    windSpeed = 12 + (hash % 10);
    if (month >= 5 && month <= 9) {
      weatherDesc = "Moderate Rain";
      weatherIcon = "10d";
    } else {
      weatherDesc = "Scattered Clouds";
      weatherIcon = "03d";
    }
  } else if (isColdPeak) {
    if (month >= 11 || month <= 1) {
      baseTemp = -5 + (hash % 8);
      weatherDesc = "Light Snow";
      weatherIcon = "13d";
    } else {
      baseTemp = 12 + (hash % 8);
      weatherDesc = "Partly Cloudy";
      weatherIcon = "02d";
    }
    humidity = 50 + (hash % 20);
    windSpeed = 18 + (hash % 15);
  } else {
    const isWinter = month >= 11 || month <= 2;
    const isSummer = month >= 5 && month <= 8;
    if (isWinter) {
      baseTemp = 3 + (hash % 7);
      weatherDesc = "Overcast Clouds";
      weatherIcon = "04d";
    } else if (isSummer) {
      baseTemp = 23 + (hash % 8);
      weatherDesc = "Clear Sky";
      weatherIcon = "01d";
    } else {
      baseTemp = 13 + (hash % 8);
      weatherDesc = "Broken Clouds";
      weatherIcon = "04d";
    }
    humidity = 55 + (hash % 20);
    windSpeed = 10 + (hash % 12);
  }

  const forecast = [];
  const weatherOptions = ["Clear Sky", "Few Clouds", "Scattered Clouds", "Light Rain", "Moderate Rain"];
  const iconOptions = ["01d", "02d", "03d", "09d", "10d"];

  for (let i = 1; i <= 5; i++) {
    const fDate = new Date(date);
    fDate.setDate(date.getDate() + i);
    const dayName = fDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    
    const dayTemp = baseTemp + ((hash + i) % 5) - 2;
    const descIdx = Math.abs(hash + i) % weatherOptions.length;

    forecast.push({
      date: dayName,
      temp: Math.round(dayTemp),
      description: weatherOptions[descIdx],
      icon: iconOptions[descIdx]
    });
  }

  const isSummerMonths = month >= 4 && month <= 8;
  const sunrise = isSummerMonths ? "05:12 AM" : "06:45 AM";
  const sunset = isSummerMonths ? "07:48 PM" : "05:22 PM";

  return {
    cityName,
    temp: Math.round(baseTemp),
    feelsLike: Math.round(baseTemp + (humidity > 70 ? 2 : -1)),
    humidity,
    windSpeed: Math.round(windSpeed),
    sunrise,
    sunset,
    description: weatherDesc,
    icon: weatherIcon,
    forecast
  };
};

const getTripWeather = async (req, res, next) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findOne({ _id: id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    const cityName = trip.destination.split(",")[0].trim();
    const apiKey = process.env.OPENWEATHERMAP_API_KEY;

    if (!apiKey) {
      const weather = generateFallbackWeather(cityName, trip.startDate);
      return res.status(200).json({ live: true, isFallback: true, ...weather });
    }

    try {
      const currUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${apiKey}&units=metric`;
      const currRes = await fetch(currUrl);
      if (!currRes.ok) throw new Error(`Current weather status: ${currRes.status}`);
      const currData = await currRes.json();

      const foreUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&appid=${apiKey}&units=metric`;
      const foreRes = await fetch(foreUrl);
      if (!foreRes.ok) throw new Error(`Forecast status: ${foreRes.status}`);
      const foreData = await foreRes.json();

      const weather = {
        cityName: currData.name,
        temp: Math.round(currData.main.temp),
        feelsLike: Math.round(currData.main.feels_like),
        humidity: currData.main.humidity,
        windSpeed: Math.round(currData.wind.speed * 3.6),
        sunrise: new Date(currData.sys.sunrise * 1000).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date(currData.sys.sunset * 1000).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
        description: currData.weather[0].description,
        icon: currData.weather[0].icon,
        forecast: foreData.list.filter((_, idx) => idx % 8 === 0).slice(0, 5).map(f => ({
          date: new Date(f.dt * 1000).toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' }),
          temp: Math.round(f.main.temp),
          description: f.weather[0].description,
          icon: f.weather[0].icon,
        }))
      };

      res.status(200).json(weather);
    } catch (apiErr) {
      console.error("OpenWeatherMap API failure, falling back to simulator:", apiErr.message);
      const weather = generateFallbackWeather(cityName, trip.startDate);
      res.status(200).json({ live: true, isFallback: true, ...weather });
    }
  } catch (err) {
    next(err);
  }
};

const getDynamicExplore = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: "Search query 'q' is required." });
    }
    const suggestions = await generateExploreSuggestions(q);
    res.status(200).json(suggestions);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getDashboardStats,
  regenerateDayController,
  chatWithAssistant,
  getTripWeather,
  getDynamicExplore
};
