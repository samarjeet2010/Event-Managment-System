const express = require("express");
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  getRegistrationById,
  getParticipants,
} = require("../controllers/registrationController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/register-event", protect, registerForEvent);
router.get("/my-events", protect, getMyRegistrations);
router.get("/participants/:eventId", protect, adminOnly, getParticipants);
router.get("/:id", protect, getRegistrationById);

module.exports = router;
