const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    repair: { type: mongoose.Schema.Types.ObjectId, ref: 'Repair', required: true, unique: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    approved: { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('Review', reviewSchema)
