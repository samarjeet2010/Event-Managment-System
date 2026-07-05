const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    time: {
      type: String,
      required: [true, "Time is required"],
    },
    image: {
      type: String,
      default: "",
    },
    seats: {
      type: Number,
      required: [true, "Total seats are required"],
      min: 1,
    },
    seatsAvailable: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: [
        "Technology",
        "Business",
        "Music",
        "Sports",
        "Education",
        "Arts",
        "Other",
      ],
      default: "Other",
    },
    price: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5 },
        comment: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    avgRating: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Text index for search
eventSchema.index({ title: "text", description: "text", venue: "text" });

// Recalculate average rating whenever ratings change
eventSchema.methods.recalculateRating = function () {
  if (this.ratings.length === 0) {
    this.avgRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, r) => acc + r.rating, 0);
    this.avgRating = (sum / this.ratings.length).toFixed(1);
  }
};

module.exports = mongoose.model("Event", eventSchema);
