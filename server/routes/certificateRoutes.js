const express = require("express");
const router = express.Router();
const {
  getCertificate,
  bulkGenerateCertificates,
} = require("../controllers/certificateController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/:registrationId", protect, getCertificate);
router.post("/generate/:eventId", protect, adminOnly, bulkGenerateCertificates);

module.exports = router;
