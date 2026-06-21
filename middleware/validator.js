const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.validateSignup = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || username.trim() === "") {
    return res.status(400).json({ error: "Username is required" });
  }

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long" });
  }

  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }

  next();
};

exports.validateOtp = (req, res, next) => {
  const { email, otp } = req.body;

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  if (!otp || otp.length !== 6 || isNaN(Number(otp))) {
    return res.status(400).json({ error: "OTP must be a 6-digit number" });
  }

  next();
};

exports.validateForgotPassword = (req, res, next) => {
  const { email } = req.body;

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  next();
};

exports.validateResetPassword = (req, res, next) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: "Please provide a valid email address" });
  }

  if (!otp || otp.length !== 6 || isNaN(Number(otp))) {
    return res.status(400).json({ error: "OTP must be a 6-digit number" });
  }

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters long" });
  }

  next();
};
