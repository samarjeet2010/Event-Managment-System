const Registration = require("../models/Registration");
const generateCertificate = require("../utils/certificateGenerator");

// @desc    Generate (if needed) and return certificate for a registration
// @route   GET /api/certificates/:registrationId
// @access  Private (owner or admin)
const getCertificate = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.registrationId)
      .populate("eventId", "title date")
      .populate("userId", "name email");

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    if (
      registration.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (!registration.attended) {
      return res.status(400).json({
        message: "Certificate is only available after attendance is marked",
      });
    }

    if (!registration.certificateGenerated) {
      const certPath = await generateCertificate({
        userName: registration.userId.name,
        eventTitle: registration.eventId.title,
        eventDate: registration.eventId.date,
        registrationId: registration._id,
      });

      registration.certificatePath = certPath;
      registration.certificateGenerated = true;
      await registration.save();
    }

    res.json({
      message: "Certificate ready",
      certificateUrl: registration.certificatePath,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk generate certificates for all attendees of an event (admin)
// @route   POST /api/certificates/generate/:eventId
// @access  Private/Admin
const bulkGenerateCertificates = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      eventId: req.params.eventId,
      attended: true,
      certificateGenerated: false,
    })
      .populate("eventId", "title date")
      .populate("userId", "name");

    const results = [];
    for (const reg of registrations) {
      const certPath = await generateCertificate({
        userName: reg.userId.name,
        eventTitle: reg.eventId.title,
        eventDate: reg.eventId.date,
        registrationId: reg._id,
      });
      reg.certificatePath = certPath;
      reg.certificateGenerated = true;
      await reg.save();
      results.push({ userId: reg.userId._id, certificateUrl: certPath });
    }

    res.json({
      message: `${results.length} certificates generated`,
      results,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCertificate, bulkGenerateCertificates };
