const mongoose = require('mongoose')

const serviceSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    estimateMin: { type: Number, required: true, min: 0 },
    estimateMax: { type: Number, required: true, min: 0 },
    turnaroundHours: { type: Number, required: true, min: 1, default: 24 },
    active: { type: Boolean, default: true }
}, { timestamps: true })

serviceSchema.index({ name: 1 }, { unique: true })
module.exports = mongoose.model('Service', serviceSchema)
