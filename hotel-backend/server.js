
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const hotelRoutes = require("./routes/hotelRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
// Hotel routes
app.use("/api/hotels", hotelRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Hotel Management Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
