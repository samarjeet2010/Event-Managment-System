const Registration = require("../models/Registration");
const Event = require("../models/Event");
const generateQRCode = require("../utils/qrGenerator");
const { sendTicketEmail } = require("../utils/emailSender");

// @desc    Register logged-in user for an event
// @route   POST /api/registrations/register-event
// @access  Private
const registerForEvent = async (req, res, next) => {
  try {
    const { eventId } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.seatsAvailable <= 0) {
      return res.status(400).json({ message: "No seats available for this event" });
    }

    const existing = await Registration.findOne({
      userId: req.user._id,
      eventId,
    });
    if (existing) {
      return res.status(400).json({ message: "Already registered for this event" });
    }

    const registration = await Registration.create({
      userId: req.user._id,
      eventId,
    });

    // Generate QR code encoding registration + ticket ID
    const qrCode = await generateQRCode(registration._id, registration.ticketId);
    registration.qrCode = qrCode;
    await registration.save();

    // Decrease available seats
    event.seatsAvailable -= 1;
    await event.save();

    // Try sending ticket email (non-blocking failure)
    try {
      await sendTicketEmail({
        to: req.user.email,
        userName: req.user.name,
        eventTitle: event.title,
        eventDate: event.date,
        venue: event.venue,
        qrCodeDataUrl: qrCode,
      });
      registration.emailSent = true;
      await registration.save();
    } catch (emailErr) {
      console.error("Email sending failed:", emailErr.message);
    }

    res.status(201).json(registration);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's registrations
// @route   GET /api/registrations/my-events
// @access  Private
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ userId: req.user._id })
      .populate("eventId")
      .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single registration (ticket) detail
// @route   GET /api/registrations/:id
// @access  Private
const getRegistrationById = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate("eventId")
      .populate("userId", "name email");

    if (!registration) return res.status(404).json({ message: "Registration not found" });

    // Only owner or admin can view
    if (
      registration.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(registration);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all participants for an event (admin)
// @route   GET /api/registrations/participants/:eventId
// @access  Private/Admin
const getParticipants = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ eventId: req.params.eventId })
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getRegistrationById,
  getParticipants,
};
