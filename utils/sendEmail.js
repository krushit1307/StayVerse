const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      connectionTimeout: 5000, // 5s connection timeout
      greetingTimeout: 5000,   // 5s greeting timeout
      socketTimeout: 5000,     // 5s socket timeout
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
    console.log(`Email successfully sent to ${options.email}`);
  } catch (err) {
    console.error("Nodemailer failed to send email. SMTP ports may be blocked in Render free tier:", err.message);
    
    // Parse the OTP code from the message body to display it in the logs
    const otpMatch = options.message.match(/\b\d{6}\b/);
    const otpCode = otpMatch ? otpMatch[0] : "N/A";
    console.log(`[FALLBACK] OTP for ${options.email} is: ${otpCode}`);
  }
};

module.exports = sendEmail;
