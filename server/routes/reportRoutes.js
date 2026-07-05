const express = require("express");
const router = express.Router();
const { downloadEventReport } = require("../controllers/reportController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/event/:eventId", protect, adminOnly, downloadEventReport);

module.exports = router;
