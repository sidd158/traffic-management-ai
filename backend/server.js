const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/smartTraffic', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Connection Error: ", err));

// Schema
const TrafficLogSchema = new mongoose.Schema({
    lane_id: String,
    total_points: Number,
    counts: Object,
    has_ambulance: Boolean,
    timestamp: { type: Date, default: Date.now }
});
const TrafficLog = mongoose.model('TrafficLog', TrafficLogSchema);

// State Management
let trafficState = {
    North: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    South: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    East: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    West: { points: 0, counts: {}, status: 'RED', timer: 0, has_ambulance: false },
    activeLane: null
};

// AI Update Endpoint
app.post('/api/traffic-update', async (req, res) => {
    const { lane_id, total_points, counts, has_ambulance } = req.body;
    
    // Save to DB
    const log = new TrafficLog({ lane_id, total_points, counts, has_ambulance });
    await log.save();

    // Update State
    trafficState[lane_id] = {
        points: total_points,
        counts: counts,
        has_ambulance: has_ambulance,
        status: trafficState[lane_id].status,
        timer: trafficState[lane_id].timer
    };

    io.emit('traffic_update', trafficState);
    res.sendStatus(200);
});

// Signal Logic Loop
setInterval(async () => {
    const lanes = Object.keys(trafficState);
    
    // 1. Emergency Override (Ambulance)
    const ambulanceLane = lanes.find(l => trafficState[l].has_ambulance);
    if (ambulanceLane) {
        console.log(`[AI ALERT] Ambulance detected in ${ambulanceLane}! Overriding all signals.`);
        trafficState.activeLane = ambulanceLane;
        lanes.forEach(l => trafficState[l].status = l === ambulanceLane ? 'GREEN' : 'RED');
        trafficState[ambulanceLane].timer = 15; 
        io.emit('traffic_update', trafficState);
        return;
    }

    // 2. Priority Logic: Only one lane can be GREEN
    if (!trafficState.activeLane || trafficState[trafficState.activeLane].timer <= 0) {
        let maxPoints = -1;
        let bestLane = 'North';
        
        lanes.forEach(l => {
            if (trafficState[l].points > maxPoints) {
                maxPoints = trafficState[l].points;
                bestLane = l;
            }
        });

        // Mathematical Calculation: 2 Points = 1 Second
        const calculatedTime = Math.max(5, Math.floor(maxPoints / 2));
        
        console.log(`[AI DECISION] Lane ${bestLane} has ${maxPoints} pts. Granting ${calculatedTime}s Green Signal.`);
        
        trafficState.activeLane = bestLane;
        lanes.forEach(l => trafficState[l].status = l === bestLane ? 'GREEN' : 'RED');
        trafficState[bestLane].timer = Math.min(calculatedTime, 60); 
    }

    // 3. Countdown Timer
    if (trafficState.activeLane) {
        trafficState[trafficState.activeLane].timer -= 1;
        if (trafficState[trafficState.activeLane].timer <= 0) {
            console.log(`[SIGNAL] Timer expired for ${trafficState.activeLane}. Switching...`);
            trafficState[trafficState.activeLane].status = 'RED';
            trafficState.activeLane = null;
        }
    }

    io.emit('traffic_update', trafficState);
}, 1000);

const PORT = 5000;
server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
