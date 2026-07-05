const QRCode = require("qrcode");

/**
 * Generates a QR code (base64 Data URL) encoding a JSON payload
 * that identifies the registration. This gets scanned by the admin
 * at the event to mark attendance.
 */
const generateQRCode = async (registrationId, ticketId) => {
  const payload = JSON.stringify({
    registrationId: registrationId.toString(),
    ticketId,
  });

  try {
    const qrDataUrl = await QRCode.toDataURL(payload, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 300,
    });
    return qrDataUrl;
  } catch (error) {
    throw new Error("QR Code generation failed: " + error.message);
  }
};

module.exports = generateQRCode;
