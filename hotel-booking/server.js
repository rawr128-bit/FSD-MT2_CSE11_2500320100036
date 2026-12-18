
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

const connectDB = require('./db');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Database connection
connectDB();

// Room routes
app.use('/api/rooms', require('./routes/roomRoutes'));

// Customer routes
app.use('/api/customers', require('./routes/customerRoutes'));

// Home route
app.get('/', (req, res) => {
    res.send("Hotel Booking API is Running");
});

app.use('/api/bookings', require('./routes/bookingRoutes'));

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
