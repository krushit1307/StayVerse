module.exports = (err, req, res, next) => {
  console.error("Error occurred:", err);

  // Mongoose unique constraint duplicate key error (code 11000)
  if (err.code && err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      error: `User already exists with this ${field}. Please use a different one.`
    });
  }

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ error: messages.join(", ") });
  }

  // JWT Errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ error: "Invalid token. Please authenticate again." });
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ error: "Token expired. Please log in again." });
  }

  // Default Fallback Server Error
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    error: err.message || "An unexpected server error occurred."
  });
};
