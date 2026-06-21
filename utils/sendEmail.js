const nodemailer = require("nodemailer");
const axios = require("axios");

const sendEmail = async (options) => {
  // Option 1: If RESEND_API_KEY is configured, send via HTTP API (not blocked by Render)
  if (process.env.RESEND_API_KEY) {
    try {
      await axios.post(
        "https://api.resend.com/emails",
        {
          from: "StayVerse <onboarding@resend.dev>",
          to: options.email,
          subject: options.subject,
          text: options.message,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log(`Email successfully sent to ${options.email} via Resend HTTP API`);
      return; // Success
    } catch (err) {
      console.error("Resend HTTP API failed to send email:", err.response?.data || err.message);
    }
  }

  // Option 2: Fallback to SMTP (works locally, but blocked on Render Free Tier)
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"StayVerse" <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email successfully sent to ${options.email} via SMTP`);
  } catch (err) {
    console.error("Nodemailer SMTP failed. This is expected on Render free tier:", err.message);
    
    // Parse the OTP code from the message body to display it in the logs
    const otpMatch = options.message.match(/\b\d{6}\b/);
    const otpCode = otpMatch ? otpMatch[0] : "N/A";
    console.log(`[FALLBACK] OTP for ${options.email} is: ${otpCode}`);
  }
};

module.exports = sendEmail;
