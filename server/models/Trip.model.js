const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    time: { type: String },
    title: { type: String },
    description: { type: String },
    icon: { type: String },
    cost: { type: String },
    duration: { type: String },
    lat: { type: Number },
    lng: { type: Number },
    type: { type: String, default: "Activity" },
  },
  { _id: false }
);

const daySchema = new mongoose.Schema(
  {
    day: { type: Number },
    title: { type: String },
    events: [eventSchema],
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String },
    image: { type: String },
    rating: { type: Number },
    pricePerNight: { type: Number }, // in INR
    distance: { type: String },
    amenities: [{ type: String }],
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false }
);

const placeSchema = new mongoose.Schema(
  {
    name: { type: String },
    type: { type: String }, // Attraction, Cafe, Restaurant, Hidden Gem
    rating: { type: Number },
    cost: { type: String }, // e.g. "₹500" or "Free"
    lat: { type: Number },
    lng: { type: Number },
    description: { type: String },
    budget: { type: String },
    travelStyle: { type: String },
  },
  { _id: false }
);

const budgetAlternativeSchema = new mongoose.Schema(
  {
    original: { type: String },
    alternative: { type: String },
    savings: { type: Number }, // in INR
    reason: { type: String },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },
    startDate: {
      type: String,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    },
    days: {
      type: Number,
      required: [true, "Duration (days) is required"],
      min: [1, "Minimum 1 day required"],
      max: [14, "Maximum 14 days allowed"],
    },
    budget: {
      type: String,
      enum: ["Economy", "Comfort", "Luxury"],
      default: "Comfort",
    },
    travelStyle: {
      type: String,
      enum: ["Adventure", "Relaxation", "Cultural", "Foodie", "Romantic", "Backpacker"],
      default: "Cultural",
    },
    travelers: {
      type: String,
      enum: ["Solo", "Couple", "Family", "Friends"],
      default: "Solo",
    },
    foodPreference: {
      type: String,
      default: "Local/Street",
    },
    image: {
      type: String,
      default: "",
    },
    itinerary: {
      days: [daySchema],
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    hotels: [hotelSchema],
    places: [placeSchema],
    budgetAlternatives: [budgetAlternativeSchema],
    status: {
      type: String,
      enum: ["pending", "generating", "completed", "failed"],
      default: "pending",
    },
    generationStage: {
      type: String,
      enum: ["Analyzing destination", "Checking weather", "Finding hotels", "Generating itinerary", "Optimizing budget", "Completed"],
      default: "Analyzing destination",
    },
  },
  {
    timestamps: true,
  }
);

// Index by userId for fast user-specific queries
tripSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Trip", tripSchema);
