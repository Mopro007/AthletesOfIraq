import express from 'express';
import mongoose from 'mongoose';
import Admin from './models/admin.model.js';
import { config } from 'dotenv';
import cors from 'cors';

config();
const app = express();

// CORS configuration to allow requests from frontend
const corsOptions = {
  origin: ['http://localhost:3000', 'https://your-frontend-domain.com'], // Add frontend URLs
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

// SIGNUP - Create new Admin 
// app.post('/Admins/signup', async (req, res) => {
//     //print request body
//     console.log('Signup request body:', req.body);
//     try {
//         // Check if email exists
//         const exists = await Admin.findOne({ email: req.body.email });
//         if (exists) {
//             return res.status(400).json({ error: 'Email already in use' });
//         }

//         // Create new Admin (password stored plaintext)
//         const Admin = new Admin(req.body);
//         await Admin.save();
        
//         res.status(201).json(Admin);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// SIGNIN - Authenticate Admin
app.post('/Admins/signin', async (req, res) => {
    //print request body
    console.log('Signin request body:', req.body);
    try {
        const Admin = await Admin.findOne({
            name: req.body.name, 
            email: req.body.email,
            password: req.body.password,
            phone_number: req.body.phone_number,
            ID_number: req.body.ID_number
        });

        if (!Admin) {
            return res.status(401).json({ error: `no user found with the provided credentials, please check your details` });
        }

        res.json(Admin);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// SEARCH - Find Admins
// app.post('/Admins/search', async (req, res) => {
//     //print request body
//     console.log('Signup request body:', req.body);
//     try {
//         const results = await Admin.find(req.body); // Directly use request body as query
//         res.json(results);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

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

// DELETE - Remove Admin
// app.delete('/Admins/delete', async (req, res) => {
//     //print request body
//     console.log('Signup request body:', req.body);
//     try {
//         if (!req.body._id) {
//             return res.status(400).json({ error: 'Missing Admin ID' });
//         }

//         // Delete Admin by ID, then delete associated data if needed (like projects, reviews, etc.)
//         const deleted = await Admin.findByIdAndDelete(req.body._id);
//         await Project.deleteMany({ AdminId: req.body._id }); // Example of deleting associated projects
        
//         if (!deleted) {
//             return res.status(404).json({ error: 'Admin not found' });
//         }

//         res.json({ message: 'Admin deleted' });
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// Forgot Password - Send Code (SIMPLIFIED)
// app.post('/Admins/forgot-password', async (req, res) => {
//   try {
//     console.log('Forgot password request body:', req.body);
//     const { email } = req.body;
//     const Admin = await Admin.findOne({ email });
//     if (!Admin) {
//       console.error('Admin not found for email:', email);
//     } else {
//       console.log('Admin found:', Admin);
//     }
    
//     if (!Admin) {
//       return res.status(404).json({ error: 'Admin not found' });
//     }

    // Generate 6-digit code
    // const code = Math.floor(100000 + Math.random() * 900000).toString();
    // console.log('Generated code:', code);
    
    // // Send email
    // const emailSent = await sendPasswordResetEmail(email, code);
    // console.log('Email sent status:', emailSent);
    // if (!emailSent) {
    //   console.error('Failed to send reset email');
    //   return res.status(500).json({ error: 'Failed to send reset email' });
    // }
    
    // Return the code to the frontend (in production, you might not want to do this)
//     res.json({ success: true, code });
//   } catch (error) {
//     console.error('Forgot password error:', error);
//     res.status(500).json({ error: 'Failed to process password reset' });
//   }
// });

// Reset Password (SIMPLIFIED)
// app.put('/Admins/reset-password', async (req, res) => {
//   try {
//     const { email, newPassword } = req.body;
    
//     // Update password directly (no code verification on backend)
//     const Admin = await Admin.findOneAndUpdate(
//       { email },
//       { password: newPassword },
//       { new: true }
//     );
    
//     if (!Admin) {
//       return res.status(404).json({ error: 'Admin not found' });
//     }
    
//     res.json({ success: true });
//   } catch (error) {
//     console.error('Reset password error:', error);
//     res.status(500).json({ error: 'Failed to reset password' });
//   }
// });



// Start server
app.listen(PORT, () => {
    console.log(`Admin service running on http://localhost:${PORT}`);
});