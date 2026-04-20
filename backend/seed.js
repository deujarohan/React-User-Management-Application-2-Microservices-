const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const Admin = require("./models/Admin");

dotenv.config();

// Nepali names
const firstNames = [
  "Rohan",
  "Bikram",
  "Suman",
  "Rajesh",
  "Sita",
  "Gita",
  "Hari",
  "Krishna",
  "Radhika",
  "Prakash",
  "Manisha",
  "Roshan",
  "Binita",
  "Dipendra",
  "Sabina",
];

const lastNames = [
  "Deuja",
  "Basnet",
  "Khadka",
  "Poudel",
  "Adhikari",
  "Gurung",
  "Rai",
  "Tamang",
  "Thapa",
  "Karki",
];

const cities = [
  "Kathmandu",
  "Pokhara",
  "Lalitpur",
  "Biratnagar",
  "Bharatpur",
  "Bhaktapur",
  "Hetauda",
  "Butwal",
  "Dharan",
  "Janakpur",
];

const streets = [
  "Maple Ave",
  "Oak Street",
  "Pine Road",
  "Cedar Lane",
  "Elm Drive",
  "Birch Blvd",
  "Willow Way",
  "Spruce Court",
  "Ash Place",
];

const postalCodes = [
  "44600",
  "33700",
  "44700",
  "00977",
  "32900",
  "44800",
  "44200",
  "44300",
  "44400",
  "44500",
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const padded = (n) => String(n).padStart(2, "0");

const randomPhone = () => `(+977) ${rand(97, 99)}-${rand(1000000, 9999999)}`;

const randomDOB = () => {
  const year = rand(1970, 2005);
  const month = rand(1, 12);
  const day = rand(1, 28);
  return new Date(`${year}-${padded(month)}-${padded(day)}`);
};

const generateUsers = (count = 15) => {
  const users = [];
  const usedEmails = new Set();

  for (let i = 0; i < count; i++) {
    const firstName = pick(firstNames);
    const lastName = pick(lastNames);

    let email;
    do {
      const suffix = rand(10, 9999);
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${suffix}@example.com`;
    } while (usedEmails.has(email));
    usedEmails.add(email);

    users.push({
      firstName,
      lastName,
      dateOfBirth: randomDOB(), //  Required field
      email,
      phone: randomPhone(),
      address1: `${rand(1, 9999)} ${pick(streets)}`, //  Required field
      address2: Math.random() > 0.6 ? `Apt ${rand(1, 99)}` : "",
      city: pick(cities),
      postalCode: pick(postalCodes), //  Required field
      country: "Nepal",
      notes: "",
    });
  }
  return users;
};

const seed = async () => {
  const MONGO_URI =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/userverse";

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing users
    await User.deleteMany({});
    console.log("🗑️ Cleared existing users");

    // Insert 15 users with all required fields
    const users = generateUsers(15);
    const inserted = await User.insertMany(users);
    console.log(`✅ Inserted ${inserted.length} random users`);

    // Create admin if it doesn't exist
    const existingAdmin = await Admin.findOne({ username: "admin" });
    if (!existingAdmin) {
      const admin = new Admin({ username: "admin", password: "admin123" });
      await admin.save();
      console.log("✅ Admin account created → admin / admin123");
    } else {
      console.log("ℹ️ Admin account already exists – skipping");
    }

    console.log("\n🎉 Database seeded successfully!");
    console.log("📋 Login credentials: admin / admin123\n");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
};

seed();
