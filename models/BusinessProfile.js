const mongoose = require('mongoose')

const businessProfileSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    key: { type: String, default: 'main', unique: true },
    businessName: { type: String, default: 'Fire Phones', maxlength: 100 },
    phone: { type: String, default: '', maxlength: 30 },
    email: { type: String, default: '', maxlength: 160 },
    location: { type: String, default: '', maxlength: 160 },
    serviceArea: { type: String, default: '', maxlength: 200 },
    hours: { type: String, default: 'Monday–Saturday · 9:00 AM–5:00 PM', maxlength: 200 },
    appointmentNote: { type: String, default: 'Appointments are confirmed by our team.', maxlength: 240 }
}, { timestamps: true })

module.exports = mongoose.model('BusinessProfile', businessProfileSchema)
