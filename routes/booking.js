const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/booking");
const { requireAuth } = require("../middleware/auth");

router.post("/order", requireAuth, bookingController.createRazorpayOrder);
router.post("/verify", requireAuth, bookingController.verifyPaymentAndBook);
router.get("/", requireAuth, bookingController.getBookings);

module.exports = router;
