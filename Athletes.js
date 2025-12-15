import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { config } from 'dotenv';
import Athlete from './models/athlete.model.js'; 
import Admin from './models/admin.model.js'; 

config();
const app = express();

// --- 1. CONFIGURATION ---
const corsOptions = {
    origin: ['http://localhost:3000', 'https://your-frontend-domain.com', '*'], 
    credentials: true, 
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

// --- 3. SECURITY MIDDLEWARE ---
// This function runs before every protected API call
const verifyAdmin = async (req, res, next) => {
    try {
        const admin_id = req.body.admin_id || req.query.admin_id;

        if (!admin_id) {
            return res.status(403).json({ 
                error: 'Access Denied', 
                message: 'admin_id is required to perform this action.' 
            });
        }

        const adminExists = await Admin.findById(admin_id);
        
        if (!adminExists) {
            return res.status(401).json({ 
                error: 'Unauthorized', 
                message: 'Invalid Admin ID. You do not have permission.' 
            });
        }

        // Admin is valid, proceed to the actual controller
        next(); 
    } catch (error) {
        res.status(500).json({ error: 'Authorization check failed', details: error.message });
    }
};

// --- 4. ROUTES ---

// TEST ENDPOINT (Public)
app.get('/athletes/test', (req, res) => {
    res.json({ message: 'Athletes Registry Service is online' });
});

// CREATE - Register a new Athlete
// 🔒 Secured with verifyAdmin
app.post('/athletes/create', verifyAdmin, async (req, res) => {
    try {
        const { ID_number } = req.body;

        const exists = await Athlete.findOne({ ID_number });
        if (exists) {
            return res.status(409).json({ error: 'Athlete with this ID Number already exists' });
        }

        const newAthlete = new Athlete(req.body);
        const savedAthlete = await newAthlete.save();
        
        res.status(201).json(savedAthlete);
    } catch (error) {
        res.status(400).json({ error: 'Failed to register athlete', details: error.message });
    }
});

// READ - Get All Athletes
// 🔒 Secured with verifyAdmin
// NOTE: For GET requests, send admin_id as a query param: /athletes/all?admin_id=YOUR_ID
app.get('/athletes/all', verifyAdmin, async (req, res) => {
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
// 🔒 Secured with verifyAdmin
app.put('/athletes/update', verifyAdmin, async (req, res) => {
    try {
        const { ID_number } = req.body;

        if (!ID_number) {
            return res.status(400).json({ error: 'ID_number is required in the body' });
        }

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
// 🔒 Secured with verifyAdmin
app.delete('/athletes/delete', verifyAdmin, async (req, res) => {
    try {
        const { ID_number } = req.body;

        if (!ID_number) {
            return res.status(400).json({ error: 'ID_number is required in the body' });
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