import mongoose from "mongoose";

const AdminSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone_number: { type: String },
    ID_number: { type: String }
    });

const Admin = mongoose.model('Admin', AdminSchema);

export default Admin;