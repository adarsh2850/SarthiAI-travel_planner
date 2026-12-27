const Groq = require("groq-sdk");

let groqClient = null;
const DEFAULT_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
};

/**
 * Sanitize user input to prevent prompt injection.
 */
const sanitizeInput = (str) => {
  if (typeof str !== "string") return "";
  return str.replace(/[`"\\{}[\]]/g, "").trim().slice(0, 200);
};

/**
 * Generates a detailed day-by-day JSON travel itinerary using Groq AI.
 * Falls back to a structured placeholder if Groq is unavailable.
 */
const generateItinerary = async ({ destination, days, budget, travelStyle, travelers, foodPreference }) => {
  const client = getGroqClient();

  if (!client) {
    console.warn("⚠️  GROQ_API_KEY not set. Using fallback itinerary.");
    return buildFallbackItinerary({ destination, days });
  }

  // Sanitize all user-supplied fields before injecting into prompt
  const safeDestination = sanitizeInput(destination);
  const safeBudget = sanitizeInput(budget);
  const safeTravelStyle = sanitizeInput(travelStyle);
  const safeTravelers = sanitizeInput(travelers);
  const safeFoodPreference = sanitizeInput(foodPreference);
  const safeDays = Math.min(Math.max(Number(days) || 1, 1), 14);

  const prompt = `You are an expert travel planner. Generate a detailed travel planning package in valid JSON format.
  
Trip Details:
- Destination: ${safeDestination}
- Duration: ${safeDays} days
- Budget: ${safeBudget} (Economy / Comfort / Luxury)
- Travel Style: ${safeTravelStyle}
- Travelers: ${safeTravelers}
- Food Preference: ${safeFoodPreference}

Return ONLY a valid JSON object (no markdown, no explanation) in this exact structure:
{
  "destination": "${safeDestination}",
  "coordinates": { "lat": 48.8566, "lng": 2.3522 },
  "days": [
    {
      "day": 1,
      "title": "Theme of Day 1",
      "events": [
        {
          "time": "09:00 AM",
          "title": "Activity Name",
          "description": "Short description of the activity.",
          "icon": "map-pin",
          "cost": "₹500",
          "duration": "2 hours",
          "lat": 48.8584,
          "lng": 2.2945,
          "type": "Attraction"
        }
      ]
    }
  ],
  "hotels": [
    {
      "name": "Luxury Hotel Name",
      "image": "Boutique chic hotel description",
      "rating": 4.8,
      "pricePerNight": 8500,
      "distance": "1.2 km from center",
      "amenities": ["Free Wi-Fi", "Pool", "Breakfast"],
      "lat": 48.8550,
      "lng": 2.3450
    }
  ],
  "places": [
    {
      "name": "Eiffel Tower",
      "type": "Attraction",
      "rating": 4.9,
      "cost": "₹2200",
      "lat": 48.8584,
      "lng": 2.2945,
      "description": "Iconic iron tower.",
      "budget": "Comfort",
      "travelStyle": "Cultural"
    }
  ],
  "budgetAlternatives": [
    {
      "original": "Taxi ride across city (₹1500)",
      "alternative": "Metro pass day ticket (₹400)",
      "savings": 1100,
      "reason": "The metro is clean, fast, and covers all major attractions, saving time and money."
    }
  ]
}

Note:
1. "coordinates" must be the approximate real coordinates (lat and lng as float numbers) of the destination.
2. Under "days", include 3-4 events per day. Each event must have realistic "lat" and "lng" values close to the destination coordinates, and "type" must be one of: Attraction, Cafe, Restaurant, Hotel, Activity.
3. Under "hotels", recommend 4 hotels matching the budget. "pricePerNight" must be a number in Indian Rupees (INR) representing the average nightly cost (e.g. Economy: ₹1500-₹3500, Comfort: ₹3500-₹8500, Luxury: ₹8500-₹25000+). Generate realistic lat/lng coordinates close to the destination.
4. Under "places", recommend 4 places (Attractions, Cafes, Restaurants, or Hidden Gems) with real ratings, estimated costs in INR (or "Free"), and realistic lat/lng coordinates close to the destination.
5. Under "budgetAlternatives", provide 3 smart cost-saving recommendations with original vs alternative costs and numeric "savings" in INR.
6. Icon must be one of: plane, map-pin, coffee, landmark, sparkles, image, eye, utensils, camera, moon.
Generate exactly ${safeDays} days.`;

  try {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const content = completion.choices[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("Empty response from Groq");
    }

    const jsonStr = content
      .replace(/^```json?\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(jsonStr);

    if (!parsed.days || !Array.isArray(parsed.days) || parsed.days.length === 0) {
      throw new Error("Invalid itinerary structure from Groq");
    }

    return parsed;
  } catch (err) {
    console.error("❌ Groq itinerary generation failed:", err.message);
    return buildFallbackItinerary({ destination, days });
  }
};

/**
 * Generates a single day's itinerary (for Regenerate Day feature).
 */
const regenerateDay = async ({ destination, dayNumber, budget, travelStyle, travelers, foodPreference }) => {
  const client = getGroqClient();

  if (!client) {
    return buildFallbackDay({ destination, dayNumber });
  }

  const safeDestination = sanitizeInput(destination);
  const safeBudget = sanitizeInput(budget);
  const safeTravelStyle = sanitizeInput(travelStyle);
  const safeTravelers = sanitizeInput(travelers);
  const safeFoodPreference = sanitizeInput(foodPreference);

  const prompt = `You are an expert travel planner. Generate a single day itinerary for Day ${dayNumber} with coordinates.

Trip Details:
- Destination: ${safeDestination}
- Budget: ${safeBudget}
- Travel Style: ${safeTravelStyle}
- Travelers: ${safeTravelers}
- Food Preference: ${safeFoodPreference}

Return ONLY a valid JSON object for this single day:
{
  "day": ${dayNumber},
  "title": "Theme of Day ${dayNumber}",
  "events": [
    {
      "time": "09:00 AM",
      "title": "Activity Name",
      "description": "Short description.",
      "icon": "map-pin",
      "cost": "₹300",
      "duration": "2 hours",
      "lat": 48.8584,
      "lng": 2.2945,
      "type": "Attraction"
    }
  ]
}

Include 4 events. Icon must be one of: plane, map-pin, coffee, landmark, sparkles, image, eye, utensils, camera, moon.
Provide realistic "lat" and "lng" values (as floats) close to ${safeDestination}.`;

  try {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      max_tokens: 1024,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) throw new Error("Empty response from Groq");

    const jsonStr = content
      .replace(/^```json?\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(jsonStr);
    if (!parsed.events || !Array.isArray(parsed.events)) {
      throw new Error("Invalid day structure from Groq");
    }

    return parsed;
  } catch (err) {
    console.error("❌ Groq day regeneration failed:", err.message);
    return buildFallbackDay({ destination, dayNumber });
  }
};

/**
 * Deterministic helper to get fallback coordinates for top destinations
 */
const getFallbackCoords = (dest) => {
  const term = dest.toLowerCase();
  if (term.includes("paris")) return { lat: 48.8566, lng: 2.3522 };
  if (term.includes("tokyo")) return { lat: 35.6762, lng: 139.6503 };
  if (term.includes("amalfi")) return { lat: 40.6340, lng: 14.6027 };
  if (term.includes("swiss") || term.includes("alps")) return { lat: 46.8182, lng: 8.2275 };
  if (term.includes("kyoto")) return { lat: 35.0116, lng: 135.7681 };
  if (term.includes("reykjavik") || term.includes("iceland")) return { lat: 64.1466, lng: -21.9426 };
  if (term.includes("bali")) return { lat: -8.4095, lng: 115.1889 };
  if (term.includes("dubai")) return { lat: 25.2048, lng: 55.2708 };
  if (term.includes("goa")) return { lat: 15.2993, lng: 74.1240 };
  if (term.includes("manali")) return { lat: 32.2396, lng: 77.1887 };
  if (term.includes("mumbai")) return { lat: 19.0760, lng: 72.8777 };
  if (term.includes("delhi")) return { lat: 28.6139, lng: 77.2090 };
  if (term.includes("london")) return { lat: 51.5074, lng: -0.1278 };
  if (term.includes("new york")) return { lat: 40.7128, lng: -74.0060 };
  
  // Deterministic hash coordinates if not matched
  let hash = 0;
  for (let i = 0; i < dest.length; i++) {
    hash = dest.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = 10 + (Math.abs(hash % 300) / 10);
  const lng = 70 + (Math.abs((hash >> 3) % 400) / 10);
  return { lat, lng };
};

/**
 * Fallback hotel recommendations
 */
const getFallbackHotels = (dest, coords) => {
  return [
    {
      name: `${dest} Grand Palace Hotel`,
      image: "Premium heritage hotel with luxury facilities",
      rating: 4.8,
      pricePerNight: 9500,
      distance: "0.8 km from center",
      amenities: ["Free Wi-Fi", "Swimming Pool", "Spa", "Fitness Center"],
      lat: coords.lat + 0.005,
      lng: coords.lng - 0.005
    },
    {
      name: `Sarthi ${dest} Heights Resort`,
      image: "Sleek modern resort with sweeping panoramic views",
      rating: 4.7,
      pricePerNight: 12000,
      distance: "2.1 km from center",
      amenities: ["Free Wi-Fi", "Infinity Pool", "Sky Lounge", "Buffet Breakfast"],
      lat: coords.lat - 0.012,
      lng: coords.lng + 0.010
    },
    {
      name: `Zen Garden Boutique Stay`,
      image: "Cozy eco-friendly boutique hotel in a quiet district",
      rating: 4.9,
      pricePerNight: 6200,
      distance: "1.5 km from center",
      amenities: ["Free Wi-Fi", "Organic Tea House", "Airport Shuttle"],
      lat: coords.lat + 0.010,
      lng: coords.lng + 0.015
    },
    {
      name: `${dest} Backpackers Hub`,
      image: "Vibrant social hostel with dorms and private rooms",
      rating: 4.5,
      pricePerNight: 1800,
      distance: "0.5 km from center",
      amenities: ["Free Wi-Fi", "Shared Kitchen", "Social Lounge", "Bicycle Rental"],
      lat: coords.lat - 0.005,
      lng: coords.lng - 0.015
    }
  ];
};

/**
 * Fallback place recommendations
 */
const getFallbackPlaces = (dest, coords) => {
  return [
    {
      name: `${dest} Central Plaza`,
      type: "Attraction",
      rating: 4.7,
      cost: "Free",
      lat: coords.lat + 0.008,
      lng: coords.lng + 0.003,
      description: "The bustling public square, ideal for people watching and capturing the essence of the city.",
      budget: "Economy",
      travelStyle: "Cultural"
    },
    {
      name: "The Roasted Bean Cafe",
      type: "Cafe",
      rating: 4.6,
      cost: "₹450",
      lat: coords.lat - 0.004,
      lng: coords.lng + 0.006,
      description: "Artisanal specialty coffee shop serving fresh local bakes and signature cold brews.",
      budget: "Comfort",
      travelStyle: "Relaxation"
    },
    {
      name: "Heritage Fine Dining",
      type: "Restaurant",
      rating: 4.8,
      cost: "₹2,500",
      lat: coords.lat + 0.012,
      lng: coords.lng - 0.008,
      description: "Acclaimed restaurant serving traditional recipes crafted with modern gastronomy techniques.",
      budget: "Luxury",
      travelStyle: "Foodie"
    },
    {
      name: "Whispering Woods Walk",
      type: "Hidden Gem",
      rating: 4.9,
      cost: "Free",
      lat: coords.lat - 0.015,
      lng: coords.lng - 0.010,
      description: "A secret leafy pathway favored by locals, offering quiet natural streams and birdwatching.",
      budget: "Economy",
      travelStyle: "Adventure"
    }
  ];
};

/**
 * Fallback budget alternatives
 */
const getFallbackBudgetAlternatives = () => {
  return [
    {
      original: "Private City Cab Tour (₹3,000)",
      alternative: "Unlimited Day Transit Pass (₹350)",
      savings: 2650,
      reason: "Using the city's robust public transit network is highly cost-efficient and bypasses street congestion."
    },
    {
      original: "Hotel Dining Lunch (₹1,800)",
      alternative: "Bustling Street Market Food Walk (₹500)",
      savings: 1300,
      reason: "Sampling local street market vendor delicacies gives a much more authentic food experience at a fraction of the price."
    },
    {
      original: "Popular Summit Viewpoint Tickets (₹1,500)",
      alternative: "Adjacent Public Park Ridge (Free)",
      savings: 1500,
      reason: "The public ridge overlooks the same valley at sunset, completely free of crowds and entry charges."
    }
  ];
};

/**
 * Builds a placeholder itinerary when Groq is unavailable.
 */
const buildFallbackItinerary = ({ destination, days }) => {
  const dest = destination.split(",")[0].trim();
  const daysList = Array.from({ length: Number(days) }, (_, i) => buildFallbackDay({ destination: dest, dayNumber: i + 1 }));
  const coords = getFallbackCoords(dest);
  const hotels = getFallbackHotels(dest, coords);
  const places = getFallbackPlaces(dest, coords);
  const budgetAlternatives = getFallbackBudgetAlternatives();

  return {
    destination,
    coordinates: coords,
    days: daysList,
    hotels,
    places,
    budgetAlternatives
  };
};

/**
 * Builds a single placeholder day.
 */
const buildFallbackDay = ({ destination, dayNumber }) => {
  const dest = (destination || "").split(",")[0].trim();
  const center = getFallbackCoords(dest);
  return {
    day: dayNumber,
    title: dayNumber === 1 ? `Welcome to ${dest}` : `Day ${dayNumber} — Explore ${dest}`,
    events: [
      {
        time: "09:00 AM",
        title: `${dest} Morning Walk`,
        description: `Start the morning exploring the local sights and landmarks of ${dest}.`,
        icon: "map-pin",
        cost: "Free",
        duration: "2 hours",
        lat: center.lat + 0.015,
        lng: center.lng - 0.012,
        type: "Attraction"
      },
      {
        time: "01:00 PM",
        title: "Local Cuisine Experience",
        description: `Sample authentic local dishes at a popular restaurant in ${dest}.`,
        icon: "utensils",
        cost: "₹1,200",
        duration: "1.5 hours",
        lat: center.lat - 0.008,
        lng: center.lng + 0.018,
        type: "Restaurant"
      },
      {
        time: "04:00 PM",
        title: "Cultural Site Visit",
        description: `Visit a prominent cultural landmark or museum in ${dest}.`,
        icon: "landmark",
        cost: "₹800",
        duration: "2 hours",
        lat: center.lat + 0.022,
        lng: center.lng + 0.005,
        type: "Attraction"
      },
      {
        time: "08:00 PM",
        title: "Evening Wrap-up",
        description: `Wind down with a scenic evening walk and local desserts.`,
        icon: "moon",
        cost: "₹500",
        duration: "1.5 hours",
        lat: center.lat - 0.014,
        lng: center.lng - 0.019,
        type: "Cafe"
      },
    ],
  };
};

/**
 * Chat with Groq AI using active trip context and message history.
 */
const chatWithAssistant = async ({ destination, days, budget, travelStyle, travelers, foodPreference, itinerary, message, chatHistory }) => {
  const client = getGroqClient();

  if (!client) {
    console.warn("⚠️ GROQ_API_KEY not set. Using fallback assistant reply.");
    return `Hello! I would love to help you with your trip to ${destination || "your destination"}. However, my AI brain (GROQ_API_KEY) is currently not configured, so I am running in demo mode. 

Here is some basic advice for ${destination || "your destination"}:
- Consider exploring local street markets.
- Make sure to pack comfortable shoes for daily walking!
- Set a budget of around ${budget || "Comfort"} to get the most out of your activities.

Please configure a valid Groq API key in the server \`.env\` file to unlock full conversational features!`;
  }

  // Construct context-aware system prompt
  const systemPrompt = `You are "Sarthi AI", a premium, helpful, and highly intelligent travel companion. The user has an active trip planned:
Destination: ${destination || "Not specified"}
Duration: ${days || "Not specified"} days
Budget: ${budget || "Comfort"}
Travel Style: ${travelStyle || "Not specified"}
Travelers: ${travelers || "Solo"}
Food Preference: ${foodPreference || "Not specified"}

Current Itinerary Context:
${itinerary ? JSON.stringify(itinerary, null, 2) : "No itinerary generated yet."}

Your job is to answer user queries with specific reference to this trip. You can:
- Suggest budget optimizations or suggest cost-saving/luxury upgrades.
- Add or swap activities for specific days.
- Recommend packing lists, local cultural tips, hidden gems, weather expectations, or safety tips.
- You must always format your answers beautifully using clear Markdown (e.g. bold titles, bullet points, code-like highlights, emojis).
- Keep your tone elegant, premium, enthusiastic, and concise. Don't write walls of text; use spacing and formatting to make it easy to read.

If they ask to "optimize my budget" or "regenerate day X", explain clearly what changes they can make or give them structured advice. Note: you cannot directly rewrite the database object here, but you can give them the perfect recommendations they can follow, or suggest specific activities to swap.`;

  // Build the message payload
  const messages = [
    { role: "system", content: systemPrompt }
  ];

  // Map history to OpenAI format
  if (Array.isArray(chatHistory)) {
    chatHistory.forEach(ch => {
      messages.push({
        role: ch.sender === "user" ? "user" : "assistant",
        content: ch.text || ch.content || ""
      });
    });
  }

  // Add the current user query
  messages.push({ role: "user", content: message });

  try {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 2048,
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) throw new Error("Empty reply from Groq");
    return reply;
  } catch (err) {
    console.error("❌ Groq chat assistant failed:", err.message);
    throw err;
  }
};

const generateExploreSuggestions = async (destination) => {
  const client = getGroqClient();
  const safeDest = sanitizeInput(destination);

  if (!client) {
    return buildFallbackExplore(safeDest);
  }

  const prompt = `You are an expert travel guide. Generate a travel recommendation package for "${safeDest}".
Return ONLY a valid JSON object (no markdown, no explanation) in this exact structure:
{
  "title": "${safeDest}",
  "description": "A brief overview of ${safeDest} as a travel destination.",
  "rating": 4.8,
  "price": "₹6,500",
  "tag": "Adventure",
  "highlights": ["Activity 1", "Spot 2", "Food 3"],
  "moods": ["Adventure", "Backpacking", "Food", "Family"],
  "recommendations": [
    {
      "name": "Place Name",
      "type": "Attraction",
      "rating": 4.8,
      "cost": "₹500",
      "description": "Short description of the place."
    },
    {
      "name": "Secret Spot",
      "type": "Hidden Gem",
      "rating": 4.9,
      "cost": "Free",
      "description": "Short description of the hidden gem."
    },
    {
      "name": "Local Restaurant",
      "type": "Restaurant",
      "rating": 4.7,
      "cost": "₹1200",
      "description": "Description."
    },
    {
      "name": "Cozy Cafe",
      "type": "Cafe",
      "rating": 4.6,
      "cost": "₹450",
      "description": "Description."
    },
    {
      "name": "Fun Activity",
      "type": "Activity",
      "rating": 4.8,
      "cost": "₹1500",
      "description": "Description."
    }
  ]
}

Ensure "recommendations" contains exactly 5-8 recommendations covering Attractions, Hidden Gems, Restaurants, Cafes, and Activities.
Tag must be one of: Adventure, Coastal, Cultural, Historic, Modernity, Tropical, Nature.
Moods must be subset of: Adventure, Luxury, Romantic, Backpacking, Food, Family.
Estimate all costs and price values in Indian Rupees (INR) using '₹' symbol.`;

  try {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2048,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) throw new Error("Empty response from Groq");
    const jsonStr = content
      .replace(/^```json?\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(jsonStr);
    return parsed;
  } catch (err) {
    console.error("❌ Groq explore suggestions failed, returning fallback:", err.message);
    return buildFallbackExplore(safeDest);
  }
};

const buildFallbackExplore = (dest) => {
  return {
    title: dest,
    description: `Explore the beautiful sights, rich culture, and culinary highlights of ${dest}.`,
    rating: 4.7,
    price: "₹4,500",
    tag: "Cultural",
    highlights: [`${dest} Old Town`, `${dest} Sights`, "Local Food Walk", "Sunset viewpoint"],
    moods: ["Family", "Backpacking", "Food"],
    recommendations: [
      {
        name: `${dest} Landmark Cathedral`,
        type: "Attraction",
        rating: 4.8,
        cost: "₹500",
        description: "The historical center and stunning architecture defining this destination."
      },
      {
        name: "Valley Viewpoint Ridge",
        type: "Hidden Gem",
        rating: 4.9,
        cost: "Free",
        description: "A secret overlooking pathway offering amazing views of the city during sunset."
      },
      {
        name: "Traditional Spice Bistro",
        type: "Restaurant",
        rating: 4.7,
        cost: "₹1,200",
        description: "Serves authentic signature dishes made with fresh local ingredients."
      },
      {
        name: "The Roasted Bean Coffee Shop",
        type: "Cafe",
        rating: 4.6,
        cost: "₹400",
        description: "Charming artisanal coffee spot with freshly baked local pastries."
      },
      {
        name: "Scenic River Rafting",
        type: "Activity",
        rating: 4.8,
        cost: "₹1,800",
        description: "Thrilling recreational water sports adventure through the beautiful canyon."
      }
    ]
  };
};

module.exports = { 
  generateItinerary, 
  regenerateDay, 
  chatWithAssistant,
  getFallbackCoords,
  getFallbackHotels,
  getFallbackPlaces,
  getFallbackBudgetAlternatives,
  generateExploreSuggestions,
  buildFallbackExplore
};
