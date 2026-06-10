require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const sessionsRouter = require('./routes/sessions');
const authRouter = require('./routes/auth');
const usersRouter = require('./routes/users');
const lessonsRouter = require('./routes/lessons');
const behaviorRouter = require('./routes/behavior');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST']
    }
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cognilearn';

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/sessions', sessionsRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/behavior', behaviorRouter);

// Health check
app.get('/', (req, res) => res.json({
    status: 'CogniLearn API running',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    version: '3.5',
    websockets: 'active'
}));

// ── WebSockets (Socket.io) Live Adaptive Telemetry ──
io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    let sessionState = {
        userId: null,
        tabSwitches: 0,
        lastTabSwitchTime: null
    };

    socket.on('session_start', (data) => {
        sessionState.userId = data.userId || 'guest';
        sessionState.tabSwitches = 0;
        sessionState.lastTabSwitchTime = null;
        console.log(`🧠 WebSockets: Session started for user: ${sessionState.userId} (Socket: ${socket.id})`);
    });

    socket.on('telemetry_event', (data) => {
        const { eventType, metadata } = data;
        console.log(`📊 WebSockets Telemetry from ${socket.id}: ${eventType}`, metadata);

        if (eventType === 'tab_switch') {
            sessionState.tabSwitches++;
            const now = Date.now();
            
            // Check for rapid tab switching (e.g. switching tabs twice in under 12 seconds)
            let isFastSwitch = false;
            if (sessionState.lastTabSwitchTime && (now - sessionState.lastTabSwitchTime < 12000)) {
                isFastSwitch = true;
            }
            sessionState.lastTabSwitchTime = now;

            console.log(`   Tab switches count: ${sessionState.tabSwitches} | Fast switch: ${isFastSwitch}`);

            // Trigger focus-regaining game if tab switches exceed threshold or user switches fast
            if (sessionState.tabSwitches >= 3 || isFastSwitch) {
                console.log(`🎯 Real-Time Engine: Triggering focus game on socket ${socket.id}`);
                
                // Reset switches to avoid multiple rapid triggers
                sessionState.tabSwitches = 0;

                socket.emit('trigger_focus_game', {
                    gameType: 'orb-match',
                    message: 'It looks like focus is drifting. Let\'s play a quick sensory game to regain focus!',
                    sensorySettings: {
                        theme: 'pastel-calm',
                        animationSpeed: 0.8
                    }
                });
            }
        }
    });

    socket.on('disconnect', () => {
        console.log(`❌ Client disconnected: ${socket.id}`);
    });
});

// ── Start the HTTP & WebSocket server ──
server.listen(PORT, () => {
    console.log(`\n🚀 CogniLearn API & WebSockets server started`);
    console.log(`   http://localhost:${PORT}`);
    console.log(`   Sessions endpoint: http://localhost:${PORT}/api/sessions\n`);
});

// ── Then attempt MongoDB connection ──
console.log(`🔗 Connecting to MongoDB...`);
console.log(`   URI: ${MONGO_URI.replace(/:([^:@]{1,}?)@/, ':****@')}\n`);

mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log(`✅ MongoDB connected — sessions will persist to database.`);
    })
    .catch((err) => {
        console.warn(`\n⚠️  MongoDB connection failed: ${err.message}`);
        console.warn(`   Running in OFFLINE mode — sessions won't persist.`);
        console.warn(`   To enable persistence, update MONGO_URI in server/.env\n`);
        console.warn(`   Get a free DB: https://www.mongodb.com/atlas\n`);
    });
