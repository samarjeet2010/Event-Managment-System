const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends the QR ticket to the user's email after registration.
 * qrCodeDataUrl is a base64 data URL - we convert it to an inline attachment (cid).
 */
const sendTicketEmail = async ({ to, userName, eventTitle, eventDate, venue, qrCodeDataUrl }) => {
  const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");

  const formattedDate = new Date(eventDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; border: 1px solid #eee; border-radius: 10px; overflow: hidden;">
      <div style="background: #4F46E5; color: #fff; padding: 20px; text-align: center;">
        <h2 style="margin:0;">🎟️ Your Event Ticket</h2>
      </div>
      <div style="padding: 24px;">
        <p>Hi ${userName},</p>
        <p>You have successfully registered for <strong>${eventTitle}</strong>.</p>
        <p><strong>Date:</strong> ${formattedDate}<br/>
        <strong>Venue:</strong> ${venue}</p>
        <p>Please show the QR code below at the entrance for attendance scanning:</p>
        <div style="text-align: center; margin: 20px 0;">
          <img src="cid:qrcode" alt="QR Ticket" style="width: 220px; height: 220px;" />
        </div>
        <p style="color: #6B7280; font-size: 13px;">Keep this ticket safe. See you at the event!</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `🎫 Ticket Confirmed: ${eventTitle}`,
    html,
    attachments: [
      {
        filename: "ticket-qr.png",
        content: base64Data,
        encoding: "base64",
        cid: "qrcode",
      },
    ],
  });
};

module.exports = { sendTicketEmail };
