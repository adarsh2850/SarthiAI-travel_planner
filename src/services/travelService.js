export const TRAVEL_TYPES = {
  FLIGHTS: "flights",
  HOTELS: "hotels",
  ACTIVITIES: "activities",
  PLANNER: "planner",
};

const DESTINATIONS = [
  {
    id: 1,
    title: "Tokyo, Japan",
    rating: 4.9,
    reviews: 1420,
    price: "₹1,00,000",
    image: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=600&q=80",
    tag: "Cultural",
    description: "Experience the perfect blend of ultra-modern skyscrapers and centuries-old temples.",
    category: "popular",
    highlights: ["Shibuya Crossing", "Senso-ji Temple", "Mount Fuji Day Trip", "Shinjuku Gyoen"]
  },
  {
    id: 2,
    title: "Amalfi Coast, Italy",
    rating: 4.8,
    reviews: 840,
    price: "₹1,53,500",
    image: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=600&q=80",
    tag: "Coastal",
    description: "Stunning cliffside villages, turquoise waters, and vibrant Mediterranean culture.",
    category: "popular",
    highlights: ["Positano Cliffs", "Ravello Gardens", "Boat tour of Capri", "Limoncello Tasting"]
  },
  {
    id: 3,
    title: "Swiss Alps, Switzerland",
    rating: 4.95,
    reviews: 950,
    price: "₹1,74,300",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    tag: "Adventure",
    description: "Soaring peaks, crystal clear lakes, and world-class ski and hiking trails.",
    category: "trending",
    highlights: ["Zermatt & Matterhorn", "Interlaken Paragliding", "Glacier Express Train", "Lucerne Old Town"]
  },
  {
    id: 4,
    title: "Kyoto, Japan",
    rating: 4.85,
    reviews: 1100,
    price: "₹95,450",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
    tag: "Historic",
    description: "Walk through bamboo forests, ancient gold pavilions, and traditional tea houses.",
    category: "popular",
    highlights: ["Fushimi Inari Shrine", "Arashiyama Bamboo Grove", "Kinkaku-ji (Golden Pavilion)", "Gion District"]
  },
  {
    id: 5,
    title: "Reykjavik, Iceland",
    rating: 4.75,
    reviews: 620,
    price: "₹1,32,800",
    image: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=600&q=80",
    tag: "Nature",
    description: "A land of fire and ice, black sand beaches, geothermal hot springs, and Northern Lights.",
    category: "trending",
    highlights: ["Blue Lagoon Hot Spring", "Golden Circle Tour", "Northern Lights Hunt", "Skogafoss Waterfall"]
  },
  {
    id: 6,
    title: "Bali, Indonesia",
    rating: 4.8,
    reviews: 2310,
    price: "₹70,550",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
    tag: "Tropical",
    description: "Serene temples, lush green rice terraces, vibrant coral reefs, and yoga retreats.",
    category: "trending",
    highlights: ["Ubud Monkey Forest", "Uluwatu Temple Cliff", "Tegallalang Rice Terrace", "Nusa Penida Boat Trip"]
  },
  {
    id: 7,
    title: "Paris, France",
    rating: 4.85,
    reviews: 1940,
    price: "₹1,20,350",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
    tag: "Historic",
    description: "Experience the iconic city of light, filled with world-class art, fashion, gastronomy, and historic landmarks.",
    category: "popular",
    highlights: ["Eiffel Tower Visit", "Louvre Museum Tour", "Seine Cruise", "Montmartre Stroll"]
  },
  {
    id: 8,
    title: "Dubai, UAE",
    rating: 4.75,
    reviews: 1150,
    price: "₹1,90,900",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    tag: "Modernity",
    description: "Explore a modern oasis featuring sky-high skyscrapers, luxurious shopping, and thrilling desert adventures.",
    category: "popular",
    highlights: ["Burj Khalifa Ascent", "Desert Safari Walk", "Dubai Mall Fountain", "Palm Jumeirah Tour"]
  },
  {
    id: 9,
    title: "Goa, India",
    rating: 4.65,
    reviews: 980,
    price: "₹37,350",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    tag: "Coastal",
    description: "Relax on golden sand beaches, explore colonial Portuguese architecture, and enjoy vibrant seaside nightlife.",
    category: "popular",
    highlights: ["Anjuna Beach Cafe", "Old Goa Cathedral", "Spice Plantation Tour", "Mandovi River Boat"]
  },
  {
    id: 10,
    title: "Manali, India",
    rating: 4.7,
    reviews: 840,
    price: "₹31,540",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    tag: "Adventure",
    description: "Embark on an alpine retreat surrounded by snow-capped peaks, lush valleys, and high-altitude adventures.",
    category: "trending",
    highlights: ["Solang Valley Paragliding", "Hadimba Temple", "Rohtang Pass Snow Trek", "Jogini Waterfall Walk"]
  }
];

const FLIGHTS = [
  { id: "f1", airline: "Global Airways", logo: "✈️", departure: "10:00 AM", arrival: "02:30 PM", duration: "4h 30m", stops: "Non-stop", price: "₹24,800" },
  { id: "f2", airline: "Pacific Blue", logo: "🌊", departure: "01:15 PM", arrival: "08:45 PM", duration: "7h 30m", stops: "1 stop (LAX)", price: "₹34,800" },
  { id: "f3", airline: "Skyline Express", logo: "☁️", departure: "06:45 AM", arrival: "11:15 AM", duration: "4h 30m", stops: "Non-stop", price: "₹23,600" },
  { id: "f4", airline: "Star Airlines", logo: "⭐", departure: "11:30 PM", arrival: "07:00 AM", duration: "7h 30m", stops: "1 stop (NRT)", price: "₹53,900" }
];

const HOTELS = [
  { id: "h1", name: "The Grand Horizon Resort", rating: 4.9, reviews: 312, price: "₹23,200/night", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80", location: "Coastal Front" },
  { id: "h2", name: "Sarthi Glass Villas", rating: 4.95, reviews: 180, price: "₹37,350/night", image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80", location: "Mountain Peak" },
  { id: "h3", name: "Urban Sanctuary Hotel", rating: 4.75, reviews: 542, price: "₹15,700/night", image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=400&q=80", location: "Downtown Core" },
  { id: "h4", name: "Monarch Historic Boutique", rating: 4.8, reviews: 220, price: "₹17,400/night", image: "https://images.unsplash.com/photo-1544097658-09b6183a8b6f?auto=format&fit=crop&w=400&q=80", location: "Old Town Square" }
];

const MOCK_ITINERARIES = [
  {
    id: "it-1",
    destination: "Tokyo, Japan",
    days: [
      {
        day: 1,
        title: "Neon & Modernity",
        events: [
          { time: "09:00 AM", title: "Arrive at Haneda Airport & Check-in", description: "Transfer to glassmorphic Shinjuku Hotel.", icon: "plane" },
          { time: "01:00 PM", title: "Shibuya Crossing & Hachiko Statue", description: "Experience the world's busiest pedestrian crossing.", icon: "map-pin" },
          { time: "06:00 PM", title: "Robot Restaurant & Shinjuku Night Walk", description: "Explore the neon-lit alleys of Omoide Yokocho.", icon: "coffee" }
        ]
      },
      {
        day: 2,
        title: "Tradition & Temples",
        events: [
          { time: "08:00 AM", title: "Senso-ji Temple in Asakusa", description: "Tokyo's oldest and most iconic Buddhist temple.", icon: "landmark" },
          { time: "12:00 PM", title: "Ueno Park & Museum Walk", description: "Beautiful cherry blossom spots and national museums.", icon: "image" },
          { time: "05:00 PM", title: "Tea Ceremony in Hamarikyu Gardens", description: "Traditional matcha tea on a pond island.", icon: "coffee" }
        ]
      },
      {
        day: 3,
        title: "Anime & Tech Pop Culture",
        events: [
          { time: "10:00 AM", title: "Akihabara Electric Town", description: "Browse electronics, anime merchandise, and retro gaming shops.", icon: "sparkles" },
          { time: "03:00 PM", title: "teamLab Borderless Digital Art", description: "Stunning immersive digital light projections.", icon: "palette" },
          { time: "07:30 PM", title: "Roppongi Hills Observatory", description: "Panoramic skyline views including Tokyo Tower.", icon: "eye" }
        ]
      }
    ]
  }
];

export const travelService = {
  getTrendingDestinations: () => DESTINATIONS,
  
  getDestinationsByCategory: (category) => 
    DESTINATIONS.filter(d => d.category === category || category === "all"),

  searchDestinations: (query) => {
    if (!query) return DESTINATIONS;
    const lowerQuery = query.toLowerCase();
    return DESTINATIONS.filter(
      (d) =>
        d.title.toLowerCase().includes(lowerQuery) ||
        d.description.toLowerCase().includes(lowerQuery) ||
        d.tag.toLowerCase().includes(lowerQuery)
    );
  },

  getFlights: () => FLIGHTS,
  getHotels: () => HOTELS,
  
  getItinerary: (destinationName) => {
    const found = MOCK_ITINERARIES.find(
      it => it.destination.toLowerCase().includes(destinationName.toLowerCase())
    );
    // If not found, return Tokyo itinerary modified for destination
    if (!found) {
      return {
        id: "it-custom",
        destination: destinationName,
        days: [
          {
            day: 1,
            title: `Welcome to ${destinationName}`,
            events: [
              { time: "10:00 AM", title: "Check-in at Hotel", description: "Unpack and relax at your glassmorphic boutique suite.", icon: "map-pin" },
              { time: "02:00 PM", title: "City Highlights Walk", description: "Explore the local landmarks and architectural marvels.", icon: "eye" },
              { time: "07:00 PM", title: "Welcome Dinner", description: "Enjoy premium local cuisine and custom cocktails.", icon: "coffee" }
            ]
          },
          {
            day: 2,
            title: "Culture & Excursions",
            events: [
              { time: "09:00 AM", title: "Historic Landmark Visit", description: "Tour of a historic museum/temple/palace site.", icon: "landmark" },
              { time: "01:00 PM", title: "Local Food Tasting Tour", description: "Sample local delicacies guided by a certified chef.", icon: "sparkles" },
              { time: "04:30 PM", title: "Nature Park / Beach Chill", description: "Scenic views and photography walk during sunset.", icon: "image" }
            ]
          }
        ]
      };
    }
    return found;
  },

  getRealityCheck: (destinationName) => {
    const term = (destinationName || "").toLowerCase();
    if (term.includes("paris")) {
      return {
        score: 45,
        status: "Avoid",
        statusColor: "bg-rose-600 text-white border-rose-600/20",
        badgeColor: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        crowdLevel: "88% Peak Density",
        crowdAlert: "Vatican-style queues. Louvre wait times exceed 3.5 hours. Highly crowded.",
        scamAlerts: [
          "Bracelet sellers in Montmartre (forcibly tying threads around wrists).",
          "Unregulated taxi meters near Charles de Gaulle (CDG) and Gare du Nord.",
          "Petition signing pickpockets around Eiffel Tower."
        ],
        weatherAdvisory: "High heat index (34°C - 38°C) with dry urban spells, localized pollution.",
        ecoScore: 68
      };
    } else if (term.includes("rome")) {
      return {
        score: 38,
        status: "Skip",
        statusColor: "bg-rose-600 text-white border-rose-600/20",
        badgeColor: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        crowdLevel: "94% Overload",
        crowdAlert: "Colosseum entries sold out months in advance. Trevi fountain shoulder-to-shoulder.",
        scamAlerts: [
          "Overpriced menus in tourist cafes (e.g. charging €15 for a coffee).",
          "Fake gladiator actors demanding high fees for photos.",
          "Bag pickpockets on Termini metro Line B."
        ],
        weatherAdvisory: "Extreme heat advisory (Radiating 40°C on concrete), public drinking fountains are essential.",
        ecoScore: 54
      };
    } else if (term.includes("bali")) {
      return {
        score: 62,
        status: "Caution",
        statusColor: "bg-amber-500 text-white border-amber-500/20",
        badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20",
        crowdLevel: "52% Moderate",
        crowdAlert: "Fewer tourists but monsoon rains clog roads in Seminyak and Ubud. Moderate traffic.",
        scamAlerts: [
          "Money changers using sleight-of-hand to skim bills.",
          "Overcharging local temple guides demanding mandatory donations.",
          "Dodgy scooter rental contracts holding passports hostage."
        ],
        weatherAdvisory: "Monsoon season downpours. High humidity and occasional localized road flooding.",
        ecoScore: 78
      };
    } else if (term.includes("tokyo") || term.includes("kyoto") || term.includes("japan")) {
      return {
        score: 84,
        status: "Great Vibe",
        statusColor: "bg-emerald-600 text-white border-emerald-600/20",
        badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        crowdLevel: "65% Paced",
        crowdAlert: "Moderate lines at major temples, Shibuya Sky requires booking in advance. Otherwise smooth.",
        scamAlerts: [
          "Kabukicho drink-spiking bars with hidden cover charges (avoid street touts).",
          "Fake charity monks asking for temple restoration donations."
        ],
        weatherAdvisory: "Pleasant temperate weather. Occasional spring breezes, highly comfortable.",
        ecoScore: 92
      };
    } else {
      return {
        score: 72,
        status: "Caution",
        statusColor: "bg-amber-500 text-white border-amber-500/20",
        badgeColor: "bg-amber-500/10 text-amber-650 border-amber-500/20",
        crowdLevel: "45% Low Density",
        crowdAlert: "Comfortable pacing, walk-in access available for most coordinates. No queues.",
        scamAlerts: [
          "Taxi drivers claiming meter is broken to charge flat rate.",
          "Overpriced street food menus without price tags."
        ],
        weatherAdvisory: "Generally stable seasonal weather. Check local alerts before travel.",
        ecoScore: 81
      };
    }
  }
};
