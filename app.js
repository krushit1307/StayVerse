require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const Booking = require("./models/booking.js");
const User = require("./models/user.js");
const Review = require("./models/review.js");
const jwt = require("jsonwebtoken");
const path = require("path");
const methodOverride = require("method-override");
const cors = require("cors");

app.use(cors());

const { requireAuth } = require("./middleware/auth");
app.use(express.json()); // To parse JSON bodies

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// ================= API ROUTES for React Frontend =================

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const bookingRoutes = require("./routes/booking");
app.use("/api/bookings", bookingRoutes);

//Index Route API
app.get("/api/listings", async (req, res) => {
  try {
    const allListings = await Listing.find({});
    res.json(allListings);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

//Show Route API
app.get("/api/listings/:id", async (req, res) => {
  try {
    let { id } = req.params;
    const listing = await Listing.findById(id)
      .populate("owner", "username email")
      .populate({
        path: "reviews",
        populate: {
          path: "author",
          select: "username email"
        }
      });
    
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const listingObj = listing.toObject();
    if (!listingObj.images || listingObj.images.length === 0) {
      const mainImg = listingObj.image || "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?w=800&q=60";
      
      const getCategoryPlaceholders = (cat) => {
        const p = {
          Beach: [
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
            "https://images.unsplash.com/photo-1473116763269-b5541559d42b?w=800&q=80",
            "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80"
          ],
          Mountains: [
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
            "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
            "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
          ],
          Cabins: [
            "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800&q=80",
            "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
            "https://images.unsplash.com/photo-1475855581690-80accde3ae2b?w=800&q=80",
            "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80"
          ],
          City: [
            "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
            "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800&q=80",
            "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80",
            "https://images.unsplash.com/photo-1513829096990-4b2a8d133e9d?w=800&q=80"
          ],
          Pools: [
            "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&q=80",
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80"
          ]
        };
        const defaults = [
          "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
          "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80"
        ];
        return p[cat] || defaults;
      };
      
      listingObj.images = [mainImg, ...getCategoryPlaceholders(listingObj.category)];
    }
    
    res.json(listingObj);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

// Create Route API
app.post("/api/listings", async (req, res) => {
  try {
    // Expect req.body to have listing data directly for API
    const newListing = new Listing(req.body);
    await newListing.save();
    res.json({ message: "Success", listing: newListing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Route API
app.put("/api/listings/:id", async (req, res) => {
  try {
    let { id } = req.params;
    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      { $set: { ...req.body } },
      { new: true, runValidators: false }
    );
    res.json({ message: "Success", listing: updatedListing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Route API
app.delete("/api/listings/:id", async (req, res) => {
  try {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    res.json({ message: "Success", listing: deletedListing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= Review Route APIs =================

// Create Review
app.post("/api/listings/:id/reviews", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { comment, rating } = req.body;

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const review = new Review({
      comment,
      rating: Number(rating),
      author: req.user._id,
    });

    await review.save();

    listing.reviews.push(review._id);
    await listing.save();

    // Recalculate listing's average rating
    const updatedListingWithReviews = await Listing.findById(id).populate("reviews");
    const reviewsCount = updatedListingWithReviews.reviews.length;
    if (reviewsCount > 0) {
      const sum = updatedListingWithReviews.reviews.reduce((acc, curr) => acc + curr.rating, 0);
      listing.rating = Number((sum / reviewsCount).toFixed(1));
    } else {
      listing.rating = 4.5;
    }
    await listing.save();

    // Populate user details on review before sending back
    const populatedReview = await Review.findById(review._id).populate("author", "username email");

    res.status(201).json({ message: "Review added successfully", review: populatedReview, rating: listing.rating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Delete Review
app.delete("/api/listings/:id/reviews/:reviewId", requireAuth, async (req, res) => {
  try {
    const { id, reviewId } = req.params;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Verify review author is the request user
    if (review.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "You are not authorized to delete this review" });
    }

    // Pull from listing's reviews array
    const listing = await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    // Delete review document
    await Review.findByIdAndDelete(reviewId);

    // Recalculate average rating
    const updatedListingWithReviews = await Listing.findById(id).populate("reviews");
    const reviewsCount = updatedListingWithReviews.reviews.length;
    if (reviewsCount > 0) {
      const sum = updatedListingWithReviews.reviews.reduce((acc, curr) => acc + curr.rating, 0);
      listing.rating = Number((sum / reviewsCount).toFixed(1));
    } else {
      listing.rating = 4.5;
    }
    await listing.save();

    res.status(200).json({ message: "Review deleted successfully", rating: listing.rating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Bookings routing refactored to separate MVC structure

// ================= OLD SSR ROUTES =================

app.get("/", (req, res) => {
  res.send("Hi, I am root");
});

//Index Route
app.get("/listings", async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
});

//New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
app.get("/listings/:id", async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/show.ejs", { listing });
});

//Create Route
app.post("/listings", async (req, res) => {
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  res.redirect("/listings");
});

//Edit Route
app.get("/listings/:id/edit", async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit.ejs", { listing });
});

//Update Route
app.put("/listings/:id", async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
});

//Delete Route
app.delete("/listings/:id", async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  res.redirect("/listings");
});

// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My New Villa",
//     description: "By the beach",
//     price: 1200,
//     location: "Calangute, Goa",
//     country: "India",
//   });

//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("successful testing");
// });

const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

app.listen(8080, () => {
  console.log("server is listening to port 8080");
});
