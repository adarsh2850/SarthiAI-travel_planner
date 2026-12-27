const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // this already creates the index
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Never returned in queries by default
    },
    avatar: {
      type: String,
      default: "",
    },
    preferences: {
      vibe: { type: String, default: "Cultural" },
      budget: { type: String, default: "Comfort" },
      food: { type: String, default: "Local/Street" },
    },
    bucketList: [{
      type: String,
      trim: true
    }],
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// unique: true on email already creates an index — no need for a manual one

module.exports = mongoose.model("User", userSchema);
