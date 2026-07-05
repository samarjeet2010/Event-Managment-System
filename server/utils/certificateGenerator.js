const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const certDir = path.join(__dirname, "..", "uploads", "certificates");
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir, { recursive: true });
}

/**
 * Generates a certificate of participation PDF and saves it to disk.
 * Returns the relative file path (to be stored in Registration.certificatePath).
 */
const generateCertificate = ({ userName, eventTitle, eventDate, registrationId }) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `certificate-${registrationId}.pdf`;
      const filePath = path.join(certDir, fileName);

      const doc = new PDFDocument({
        layout: "landscape",
        size: "A4",
        margin: 0,
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      // Background border
      doc
        .rect(20, 20, pageWidth - 40, pageHeight - 40)
        .lineWidth(3)
        .stroke("#4F46E5");
      doc
        .rect(30, 30, pageWidth - 60, pageHeight - 60)
        .lineWidth(1)
        .stroke("#818CF8");

      doc
        .fontSize(36)
        .fillColor("#1E1B4B")
        .font("Helvetica-Bold")
        .text("CERTIFICATE OF PARTICIPATION", 0, 100, {
          align: "center",
        });

      doc
        .moveDown(1.5)
        .fontSize(16)
        .fillColor("#374151")
        .font("Helvetica")
        .text("This certificate is proudly presented to", { align: "center" });

      doc
        .moveDown(0.8)
        .fontSize(30)
        .fillColor("#4F46E5")
        .font("Helvetica-Bold")
        .text(userName, { align: "center" });

      doc
        .moveDown(0.8)
        .fontSize(15)
        .fillColor("#374151")
        .font("Helvetica")
        .text(`for participating in "${eventTitle}"`, {
          align: "center",
        });

      const formattedDate = new Date(eventDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      doc
        .moveDown(0.4)
        .fontSize(13)
        .fillColor("#6B7280")
        .text(`held on ${formattedDate}`, { align: "center" });

      doc
        .moveDown(3)
        .fontSize(11)
        .fillColor("#9CA3AF")
        .text(`Certificate ID: ${registrationId}`, { align: "center" });

      doc.moveDown(2);
      const lineY = doc.y + 30;
      doc
        .moveTo(pageWidth / 2 - 100, lineY)
        .lineTo(pageWidth / 2 + 100, lineY)
        .stroke("#4F46E5");
      doc
        .fontSize(12)
        .text("Event Organizer", pageWidth / 2 - 100, lineY + 8, {
          width: 200,
          align: "center",
        });

      doc.end();

      stream.on("finish", () => {
        resolve(`/uploads/certificates/${fileName}`);
      });
      stream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateCertificate;
