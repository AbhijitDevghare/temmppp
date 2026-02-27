require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const verifyRoutes = require('./routes/verifyRoutes');

const app = express();

const dns = require('node:dns/promises');
// or
dns.setServers(["1.1.1.1", "8.8.8.8"]);

connectDB();

app.use(express.json());

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

// Routes
app.use('/', verifyRoutes);

const PORT = process.env.PORT || 3010;
app.listen(PORT, () => {
  console.log(`✅ Verification Service running on port ${PORT}`);
});
