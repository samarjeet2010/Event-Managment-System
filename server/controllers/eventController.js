const Event = require("../models/Event");
const Registration = require("../models/Registration");
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// @desc    Get all events (supports search, filter, pagination)
// @route   GET /api/events?search=&category=&upcoming=true&page=1&limit=9
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const { search, category, upcoming, page = 1, limit = 9 } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (upcoming === "true") {
      query.date = { $gte: new Date() };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .sort({ date: 1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("createdBy", "name"),
      Event.countDocuments(query),
    ]);

    res.json({
      events,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("ratings.user", "name");

    if (!event) return res.status(404).json({ message: "Event not found" });

    res.json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private/Admin
const createEvent = async (req, res, next) => {
  try {
    const { title, description, venue, date, time, seats, category, price } = req.body;

    if (!title || !description || !venue || !date || !time || !seats) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const event = await Event.create({
      title,
      description,
      venue,
      date,
      time,
      seats,
      seatsAvailable: seats,
      category,
      price: price || 0,
      image: req.file ? `/uploads/events/${req.file.filename}` : "",
      createdBy: req.user._id,
    });

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Admin
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const { title, description, venue, date, time, seats, category, price, isActive } = req.body;

    if (seats && Number(seats) < event.seats - event.seatsAvailable) {
      return res.status(400).json({
        message: "Cannot reduce seats below number of existing registrations",
      });
    }

    if (seats) {
      const diff = Number(seats) - event.seats;
      event.seatsAvailable += diff;
      event.seats = Number(seats);
    }

    event.title = title || event.title;
    event.description = description || event.description;
    event.venue = venue || event.venue;
    event.date = date || event.date;
    event.time = time || event.time;
    event.category = category || event.category;
    if (price !== undefined) event.price = price;
    if (isActive !== undefined) event.isActive = isActive;

    if (req.file) {
      // remove old image
      if (event.image) {
        const oldPath = path.join(__dirname, "..", event.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      event.image = `/uploads/events/${req.file.filename}`;
    }

    const updated = await event.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.image) {
      const imgPath = path.join(__dirname, "..", event.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Registration.deleteMany({ eventId: event._id });
    await event.deleteOne();

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle wishlist for an event
// @route   POST /api/events/:id/wishlist
// @access  Private
const toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const eventId = req.params.id;

    const index = user.wishlist.findIndex((id) => id.toString() === eventId);
    let added;
    if (index > -1) {
      user.wishlist.splice(index, 1);
      added = false;
    } else {
      user.wishlist.push(eventId);
      added = true;
    }

    await user.save();
    res.json({ added, wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

// @desc    Add rating/feedback to an event (only if attended)
// @route   POST /api/events/:id/rate
// @access  Private
const rateEvent = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const alreadyRated = event.ratings.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyRated) {
      alreadyRated.rating = rating;
      alreadyRated.comment = comment;
    } else {
      event.ratings.push({ user: req.user._id, rating, comment });
    }

    event.recalculateRating();
    await event.save();

    res.json({ message: "Rating submitted", avgRating: event.avgRating });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin analytics summary
// @route   GET /api/events/analytics/summary
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();
    const totalAttendance = await Registration.countDocuments({ attended: true });
    const totalUsers = await User.countDocuments({ role: "user" });

    const upcomingEvents = await Event.countDocuments({ date: { $gte: new Date() } });

    // Top participants leaderboard: users with most events attended
    const leaderboard = await Registration.aggregate([
      { $match: { attended: true } },
      { $group: { _id: "$userId", eventsAttended: { $sum: 1 } } },
      { $sort: { eventsAttended: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          email: "$user.email",
          eventsAttended: 1,
        },
      },
    ]);

    // Registrations trend by event (top 5 popular)
    const popularEvents = await Registration.aggregate([
      { $group: { _id: "$eventId", registrations: { $sum: 1 } } },
      { $sort: { registrations: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "events",
          localField: "_id",
          foreignField: "_id",
          as: "event",
        },
      },
      { $unwind: "$event" },
      {
        $project: {
          _id: 0,
          eventId: "$_id",
          title: "$event.title",
          registrations: 1,
        },
      },
    ]);

    res.json({
      totalEvents,
      totalRegistrations,
      totalAttendance,
      totalUsers,
      upcomingEvents,
      leaderboard,
      popularEvents,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleWishlist,
  rateEvent,
  getAnalytics,
};
