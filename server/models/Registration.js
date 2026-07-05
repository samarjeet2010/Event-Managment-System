const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    ticketId: {
      type: String,
      default: () => uuidv4(),
      unique: true,
    },
    qrCode: {
      type: String, // base64 data URL of the QR code image
      default: "",
    },
    attended: {
      type: Boolean,
      default: false,
    },
    attendedAt: {
      type: Date,
      default: null,
    },
    certificateGenerated: {
      type: Boolean,
      default: false,
    },
    certificatePath: {
      type: String,
      default: "",
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// One user can register only once per event
registrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);
