
const express = require('express');
const router = express.Router();

const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');

// 1. CREATE BOOKING - POST
router.post('/', async (req, res) => {
    try {
        const {
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuests
        } = req.body;

        // Check customer
        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        // Check room
        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        if (room.status !== 'Available') {
            return res.status(400).json({
                message: "Room is not available"
            });
        }

        // Validate dates
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) {
            return res.status(400).json({
                message: "Invalid check-in or check-out dates"
            });
        }

        // Validate guests
        if (!Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > room.capacity) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        // Calculate booking amount
        const nights = Math.ceil(
            (checkOut - checkIn) / (1000 * 60 * 60 * 24)
        );

        const totalAmount = nights * room.pricePerNight;

        const booking = await Booking.create({
            customerId,
            roomId,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            numberOfGuests,
            totalAmount
        });

        res.status(201).json(booking);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// 2. GET ALL BOOKINGS - GET
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('customerId')
            .populate('roomId');

        res.json(bookings);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// 3. GET BOOKING BY ID - GET
router.get('/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('customerId')
            .populate('roomId');

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.json(booking);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// 4. GET BOOKINGS BY CUSTOMER ID - GET
router.get('/customer/:customerId', async (req, res) => {
    try {
        const bookings = await Booking.find({
            customerId: req.params.customerId
        });

        res.json(bookings);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// 5. CANCEL BOOKING - PUT
router.put('/:id/cancel', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { bookingStatus: 'Cancelled' },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
