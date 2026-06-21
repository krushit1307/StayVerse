const Booking = require("../models/booking");
const Listing = require("../models/listing");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount } = req.body;
    if (!amount) {
      return res.status(400).json({ error: "Amount is required to initiate payment" });
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // convert to paise (INR)
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.status(201).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyPaymentAndBook = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      listingId,
      startDate,
      endDate,
      totalPrice,
      guests,
      rooms
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing required payment signature details" });
    }

    // Verify cryptographic signature
    const shasum = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest("hex");

    if (digest !== razorpay_signature) {
      return res.status(400).json({ error: "Payment verification failed. Signature mismatch." });
    }

    // Prevent duplicate bookings for the same transaction
    const existingBooking = await Booking.findOne({ razorpayOrderId: razorpay_order_id });
    if (existingBooking) {
      return res.status(200).json({ message: "Booking already completed", booking: existingBooking });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const booking = new Booking({
      listing: listingId,
      user: req.user._id,
      host: listing.owner,
      startDate,
      endDate,
      totalPrice,
      guests: guests || 1,
      rooms: rooms || 1,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id
    });

    await booking.save();
    res.status(201).json({ message: "Booking confirmed successfully", booking });
  } catch (err) {
    next(err);
  }
};

exports.getBookings = async (req, res, next) => {
  try {
    const trips = await Booking.find({ user: req.user._id })
      .populate("listing")
      .populate("host", "username email")
      .sort({ createdAt: -1 });

    const received = await Booking.find({ host: req.user._id })
      .populate("listing")
      .populate("user", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json({ trips, received });
  } catch (err) {
    next(err);
  }
};
