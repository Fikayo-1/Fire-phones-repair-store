const mongoose = require('mongoose')

const invoiceSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    invoiceNumber: { type: String, required: true, unique: true },
    repair: { type: mongoose.Schema.Types.ObjectId, ref: 'Repair', required: true, unique: true },
    lineItems: [{ description: { type: String, required: true }, amount: { type: Number, required: true, min: 0 } }],
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'NGN' },
    status: { type: String, enum: ['Draft', 'Issued', 'Paid', 'Void'], default: 'Issued' },
    paymentMethod: { type: String, trim: true, default: '' },
    issuedAt: { type: Date, default: Date.now },
    paidAt: { type: Date, default: null }
}, { timestamps: true })

module.exports = mongoose.model('Invoice', invoiceSchema)
