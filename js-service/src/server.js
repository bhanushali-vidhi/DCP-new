const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config(); // Load env vars from .env

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

connectDB();

// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: "*", // Allow connections from backend (and potentially frontend)
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Listen for threshold trigger from Backend
    socket.on('threshold_reached', async (data) => {
        console.log('🔔 Threshold reached → starting verification');
        console.log('🚀 Auto verification triggered...', data);

        try {
            // Lazy load controller to avoid circular deps or init issues
            const verificationController = require('./controllers/verificationController');
            await verificationController.runVerification(data);
        } catch (error) {
            console.error('❌ Error during verification trigger:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log(`❌ Client disconnected: ${socket.id}`);
    });
});

const PORT = 5002;
server.listen(PORT, () => {
    console.log(`JS Service running on port ${PORT}`);
});
