const mongoose = require("mongoose");
const dns = require("dns");

// Set nameservers to Google DNS to resolve Atlas SRV records on Windows
dns.setServers(['8.8.8.8', '8.8.4.4']);

const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const bcrypt = require("bcrypt");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
    initDB();
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  try {
    await Listing.deleteMany({});
    
    // Ensure test Host exists
    let hostUser = await User.findOne({ email: "host@test.com" });
    if (!hostUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("password123", salt);
      hostUser = await User.create({
        username: "host_test",
        email: "host@test.com",
        password: hashedPassword
      });
      console.log("Host test user created");
    }

    // Ensure test Traveler exists
    let normalUser = await User.findOne({ email: "user@test.com" });
    if (!normalUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("password123", salt);
      normalUser = await User.create({
        username: "user_test",
        email: "user@test.com",
        password: hashedPassword
      });
      console.log("Traveler test user created");
    }

    const dataToInsert = initData.sampleListings.map(({_id, ...rest}) => ({
      ...rest,
      owner: hostUser._id
    }));
    
    await Listing.insertMany(dataToInsert);
    console.log("data was initialized");
  } catch(e) {
    console.error(e);
  } finally {
    mongoose.connection.close();
  }
};
