import mongoose from 'mongoose';

const AthleteSchema = new mongoose.Schema({
    profile_image_url: { 
        type: String,
        trim: true
    },
    ID_number: { 
        type: String, 
        required: true,
    },
    full_name: { 
        type: String, 
        required: true,
        trim: true,
        maxlength: 50
    },
    age: { 
        type: Number, 
        min: 0,
    },
    phone_number: { 
        type: String,
        match: [/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/, 'Please fill a valid phone number']
    },
    place_of_birth: { 
        type: String,
        trim: true,
        maxlength: 100
    },
    place_of_residence: { 
        type: String,
        trim: true,
        maxlength: 100
    },
    chronic_diseases: { 
        type: [String],
        trim: true,
    },
    injuries: [{
        name: { type: String, trim: true, required: true },
        description: { type: String, trim: true, maxlength: 500 }
    }],
    height: { 
        type: Number,
        min: 0
    },
    weight: { 
        type: Number,
        min: 0
    },
    sports_and_experience: { 
        type: Map,
        of: Number,
    },
    achievements: { 
        type: [String],
        trim: true,
    },
    past_teams: { 
        type: [String],
        trim: true,
    },
    current_team: { 
        type: String,
        trim: true,
        maxlength: 100
    },
    registration_date: { 
        type: Date, 
        default: Date.now 
    }
}, {
    timestamps: true
});

const Athlete = mongoose.model('Athlete', AthleteSchema);

export default Athlete;