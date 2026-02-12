import express from 'express';
import mongoose from 'mongoose';
import Admin from './models/admin.model.js';
import { config } from 'dotenv';
import cors from 'cors';

config();
const app = express();

// CORS configuration to allow requests from frontend
const corsOptions = {
  origin: ['http://localhost:3000', 'https://athletesofiraq-frontend.onrender.com', '*'], // Add frontend URLs
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json());

const PORT = 3001;

// Database connection
mongoose.connect(process.env.CONNECTION_STRING)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('Connection error:', err));

// Health check
app.get('/test', (req, res) => {
    res.send(`Admins service is running`);
});

// SIGNUP - Register Admin
app.post('/Admins/signup', async (req, res) => {
    //print request body
    console.log('Signup request body:', req.body);
    try {
        const existingAdmin = await Admin.findOne({ email: req.body.email });
        if (existingAdmin) {
            return res.status(400).json({ error: 'Admin with this email already exists' });
        }
        const newAdmin = new Admin(req.body);
        const savedAdmin = await newAdmin.save();
        res.status(201).json(savedAdmin);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// SIGNIN - Authenticate Admin
app.post('/Admins/signin', async (req, res) => {
    //print request body
    console.log('Signin request body:', req.body);
    try {
        const existingAdmin = await Admin.findOne({
            name: req.body.name, 
            email: req.body.email,
            password: req.body.password,
            phone_number: req.body.phone_number,
            ID_number: req.body.ID_number
        });

        if (!existingAdmin) {
            return res.status(401).json({ error: `no user found with the provided credentials, please check your details` });
        }

        res.json(existingAdmin);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE - Modify Admin
app.put('/Admins/update', async (req, res) => {
    //print request body
    console.log('Update request body:', req.body);
    try {
      // Check for Admin ID
        if (!req.body._id) {
            return res.status(400).json({ error: 'Missing Admin ID' });
        }

      //Check for perfect match between the stored password and the provided password for authentication before updating the admin details
        const existingAdmin = await Admin.findById(req.body._id);
        if (!existingAdmin) {
            return res.status(404).json({ error: 'Admin not found' });
        }
        if (existingAdmin.password !== req.body.authentication_password) {
            return res.status(401).json({ error: 'Incorrect password' });
        }

        const updated = await Admin.findByIdAndUpdate(
            req.body._id, 
            req.body, 
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`Admin service running on http://localhost:${PORT}`);
});