import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { config } from 'dotenv';
import Athlete from './models/Client.js'; 

config();
const app = express();

// --- 1. CONFIGURATION ---

// [Requirement 1] Allow all sources (wildcard '*')
const corsOptions = {
    origin: ['http://localhost:3000', 'https://your-frontend-domain.com', '*'], // Allow all origins
    credentials: true, // Note: some browsers may reject credentials with origin '*'
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- 2. DB CONNECTION ---
mongoose.connect(process.env.CONNECTION_STRING)
.then(() => console.log('✅ Athletes DB connected'))
.catch(err => {
    console.error('❌ DB connection error:', err);
    process.exit(1);
});

// --- 3. ROUTES ---

// TEST ENDPOINT
app.get('/athletes/test', (req, res) => {
    res.json({ message: 'Athletes Registry Service is online' });
});

// CREATE - Register a new Athlete
app.post('/athletes/create', async (req, res) => {
    try {
        // Primary check: ID_number must be unique
        const exists = await Athlete.findOne({ ID_number: req.body.ID_number });
        if (exists) {
            return res.status(409).json({ error: 'Athlete with this ID Number already exists' });
        }

        const newAthlete = new Athlete(req.body);
        const savedAthlete = await newAthlete.save();
        
        res.status(201).json(savedAthlete);
    } catch (error) {
        res.status(400).json({ 
            error: 'Failed to register athlete', 
            details: error.message 
        });
    }
});

// READ - Get All Athletes
// Returns all players, no filtering on backend
app.get('/athletes/all', async (req, res) => {
    try {
        const athletes = await Athlete.find().sort({ createdAt: -1 });
        
        res.json({
            count: athletes.length,
            data: athletes
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE - Modify Athlete
// Uses ID_number from body. Updates everything
app.put('/athletes/update', async (req, res) => {
    try {
        const { ID_number } = req.body;

        if (!ID_number) {
            return res.status(400).json({ error: 'ID_number is required in the body to identify the athlete' });
        }

        // We use findOneAndUpdate with the custom ID_number field
        const updated = await Athlete.findOneAndUpdate(
            { ID_number: ID_number }, 
            req.body, 
            { new: true, runValidators: true }
        );

        if (!updated) return res.status(404).json({ error: 'Athlete not found' });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE - Remove Athlete
// Uses ID_number from body
app.delete('/athletes/delete', async (req, res) => {
    try {
        const { ID_number } = req.body;

        if (!ID_number) {
            return res.status(400).json({ error: 'ID_number is required in the body to delete' });
        }

        const deleted = await Athlete.findOneAndDelete({ ID_number: ID_number });
        
        if (!deleted) return res.status(404).json({ error: 'Athlete not found' });
        res.json({ message: 'Athlete deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.ATHLETES_PORT || 3003;
app.listen(PORT, () => {
    console.log(`🚀 Athletes Service running on http://localhost:${PORT}`);
});