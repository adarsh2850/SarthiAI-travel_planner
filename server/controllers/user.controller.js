const bcrypt = require("bcryptjs");
const User = require("../models/User.model");

// ── Get Profile ───────────────────────────────────────────────────────────────
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        preferences: user.preferences,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        bucketList: user.bucketList || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Update Profile ────────────────────────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, avatar, preferences } = req.body;

    if (!name && !email && !avatar && !preferences) {
      return res.status(400).json({ message: "No fields provided to update." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format." });
    }

    // Check for email conflict on another user
    if (email) {
      const conflict = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user.id } });
      if (conflict) {
        return res.status(409).json({ message: "Email is already in use by another account." });
      }
    }

    const updates = {};
    if (name) updates.name = name.trim();
    if (email) updates.email = email.toLowerCase().trim();
    if (avatar !== undefined) updates.avatar = avatar;
    if (preferences) updates.preferences = preferences;

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });

    res.status(200).json({
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        preferences: user.preferences,
        updatedAt: user.updatedAt,
        bucketList: user.bucketList || [],
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Change Password ───────────────────────────────────────────────────────────
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findById(req.user.id).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Password changed successfully." });
  } catch (err) {
    next(err);
  }
};

// ── Add to Bucket List ─────────────────────────────────────────────────────────
const addToBucketList = async (req, res, next) => {
  try {
    const { destination } = req.body;
    if (!destination) {
      return res.status(400).json({ message: "Destination is required." });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    // Prevent duplicates
    if (!user.bucketList.includes(destination)) {
      user.bucketList.push(destination);
      await user.save();
    }
    res.status(200).json({
      message: "Added to bucket list successfully.",
      bucketList: user.bucketList,
    });
  } catch (err) {
    next(err);
  }
};

// ── Remove from Bucket List ────────────────────────────────────────────────────
const removeFromBucketList = async (req, res, next) => {
  try {
    const { destination } = req.body;
    const dest = destination || req.query.destination;
    if (!dest) {
      return res.status(400).json({ message: "Destination is required." });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    user.bucketList = user.bucketList.filter((d) => d !== dest);
    await user.save();
    res.status(200).json({
      message: "Removed from bucket list successfully.",
      bucketList: user.bucketList,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, changePassword, addToBucketList, removeFromBucketList };
