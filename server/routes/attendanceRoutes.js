const express = require("express");
const router = express.Router();
const { scanQRCode, markAttendance } = require("../controllers/attendanceController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/scan-qr", protect, adminOnly, scanQRCode);
router.put("/:id", protect, adminOnly, markAttendance);

module.exports = router;
