const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, changePassword, addToBucketList, removeFromBucketList } = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");

// All user routes are protected
router.use(protect);

// GET  /api/user/profile
router.get("/profile", getProfile);

// PUT  /api/user/profile
router.put("/profile", updateProfile);

// PATCH /api/user/password
router.patch("/password", changePassword);

// POST  /api/user/bucket-list
router.post("/bucket-list", addToBucketList);

// DELETE /api/user/bucket-list
router.delete("/bucket-list", removeFromBucketList);

module.exports = router;
