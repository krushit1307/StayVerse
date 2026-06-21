const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth");
const {
  validateSignup,
  validateLogin,
  validateOtp,
  validateForgotPassword,
  validateResetPassword
} = require("../middleware/validator");

router.post("/signup", validateSignup, authController.signupRequest);
router.post("/signup/verify", validateOtp, authController.verifySignupOtp);

router.post("/login", validateLogin, authController.loginRequest);
router.post("/login/verify", validateOtp, authController.verifyLoginOtp);

router.post("/forgot-password", validateForgotPassword, authController.forgotPasswordRequest);
router.post("/reset-password", validateResetPassword, authController.resetPasswordVerifyAndSet);
router.post("/google", authController.googleAuth);

module.exports = router;
