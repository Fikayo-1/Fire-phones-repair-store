const mongoose = require('mongoose')

const partSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    sku: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    device: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    reorderAt: { type: Number, required: true, min: 0, default: 2 },
    unitCost: { type: Number, required: true, min: 0, default: 0 },
    customerPrice: { type: Number, min: 0, default: null },
    active: { type: Boolean, default: true }
}, { timestamps: true })

partSchema.index({ sku: 1 }, { unique: true })
module.exports = mongoose.model('Part', partSchema)
