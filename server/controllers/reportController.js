const PDFDocument = require("pdfkit");
const Registration = require("../models/Registration");
const Event = require("../models/Event");

// @desc    Download a PDF report of all registrations for an event
// @route   GET /api/reports/event/:eventId
// @access  Private/Admin
const downloadEventReport = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const registrations = await Registration.find({ eventId: event._id }).populate(
      "userId",
      "name email phone"
    );

    const doc = new PDFDocument({ margin: 40, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="report-${event.title.replace(/\s+/g, "_")}.pdf"`
    );

    doc.pipe(res);

    doc.fontSize(20).font("Helvetica-Bold").text(`Event Report: ${event.title}`, {
      align: "center",
    });
    doc.moveDown(0.5);
    doc
      .fontSize(11)
      .font("Helvetica")
      .fillColor("#555")
      .text(`Venue: ${event.venue}   |   Date: ${new Date(event.date).toLocaleDateString("en-IN")}`, {
        align: "center",
      });
    doc.moveDown(1);

    doc
      .fontSize(12)
      .fillColor("#000")
      .text(`Total Registrations: ${registrations.length}`)
      .text(`Total Attended: ${registrations.filter((r) => r.attended).length}`)
      .text(`Seats Available: ${event.seatsAvailable} / ${event.seats}`);

    doc.moveDown(1);
    doc.font("Helvetica-Bold").fontSize(11);
    const startX = doc.x;
    let y = doc.y;

    const col = { name: startX, email: startX + 140, phone: startX + 300, attended: startX + 380 };

    doc.text("Name", col.name, y);
    doc.text("Email", col.email, y);
    doc.text("Phone", col.phone, y);
    doc.text("Attended", col.attended, y);
    doc.moveDown(0.5);
    doc.moveTo(startX, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.3);

    doc.font("Helvetica").fontSize(10);
    registrations.forEach((reg) => {
      y = doc.y;
      if (y > 750) {
        doc.addPage();
        y = doc.y;
      }
      doc.text(reg.userId?.name || "N/A", col.name, y, { width: 130 });
      doc.text(reg.userId?.email || "N/A", col.email, y, { width: 150 });
      doc.text(reg.userId?.phone || "-", col.phone, y, { width: 70 });
      doc.text(reg.attended ? "Yes" : "No", col.attended, y);
      doc.moveDown(0.6);
    });

    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = { downloadEventReport };
