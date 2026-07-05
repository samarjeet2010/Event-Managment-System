const Registration = require("../models/Registration");

// @desc    Scan QR code and mark attendance
// @route   POST /api/attendance/scan-qr
// @access  Private/Admin
// Body: { qrData: "<the raw JSON string decoded from the QR image>" }
const scanQRCode = async (req, res, next) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({ message: "QR data is required" });
    }

    let parsed;
    try {
      parsed = JSON.parse(qrData);
    } catch {
      return res.status(400).json({ message: "Invalid QR code format" });
    }

    const { registrationId, ticketId } = parsed;

    const registration = await Registration.findOne({
      _id: registrationId,
      ticketId,
    })
      .populate("eventId", "title date venue")
      .populate("userId", "name email");

    if (!registration) {
      return res.status(404).json({ message: "Invalid ticket / registration not found" });
    }

    if (registration.attended) {
      return res.status(400).json({
        message: "Attendance already marked for this ticket",
        registration,
      });
    }

    registration.attended = true;
    registration.attendedAt = new Date();
    await registration.save();

    res.json({ message: "Attendance marked successfully", registration });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually mark/unmark attendance by registration ID
// @route   PUT /api/attendance/:id
// @access  Private/Admin
const markAttendance = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ message: "Registration not found" });

    registration.attended = req.body.attended !== undefined ? req.body.attended : true;
    registration.attendedAt = registration.attended ? new Date() : null;

    await registration.save();
    res.json({ message: "Attendance updated", registration });
  } catch (error) {
    next(error);
  }
};

module.exports = { scanQRCode, markAttendance };
