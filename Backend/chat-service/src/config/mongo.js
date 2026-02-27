const mongoose = require("mongoose");

let connected = false;

async function connectMongo() {
  if (connected) return mongoose.connection;

  const uri = process.env.MONGO_URI;

  try {
    const opts = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,

      // important for Node 20 + Atlas stability
      tls: true,
      family: 4,
      retryWrites: true,

      // debugging only (remove later if not needed)
      // tlsAllowInvalidCertificates: true,
    };

    await mongoose.connect(uri, opts);

    connected = true;
    console.log("✅ MongoDB connected");

    mongoose.connection.on("disconnected", () => {
      connected = false;
      console.log("⚠ Mongo disconnected");
    });

    mongoose.connection.on("error", (err) => {
      connected = false;
      console.log("❌ Mongo error:", err.message);
    });

    return mongoose.connection;
  } catch (err) {
    connected = false;
    console.error("❌ MongoDB connection failed:", err.message);
    throw err;
  }
}

async function disconnectMongo() {
  if (!connected) return;

  await mongoose.disconnect();
  connected = false;
  console.log("🛑 MongoDB disconnected");
}

module.exports = { connectMongo, disconnectMongo };