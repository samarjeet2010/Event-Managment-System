const express = require("express");
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleWishlist,
  rateEvent,
  getAnalytics,
} = require("../controllers/eventController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Analytics must come before /:id to avoid route collision
router.get("/analytics/summary", protect, adminOnly, getAnalytics);

router.get("/", getEvents);
router.get("/:id", getEventById);
router.post("/", protect, adminOnly, upload.single("image"), createEvent);
router.put("/:id", protect, adminOnly, upload.single("image"), updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);

router.post("/:id/wishlist", protect, toggleWishlist);
router.post("/:id/rate", protect, rateEvent);

module.exports = router;
