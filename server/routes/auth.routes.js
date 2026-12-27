const express = require("express");
const router = express.Router();
const { register, login, verify } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

// POST /api/auth/register
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

// GET /api/auth/verify  (protected — frontend uses this to check token validity)
router.get("/verify", protect, verify);

module.exports = router;
