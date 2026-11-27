const mongoose = require('mongoose')

const repairSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    ticketNumber: { type: String, required: true, unique: true, index: true },
    trackingHash: { type: String, required: true, select: false },
    customer: {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
        phone: { type: String, required: true, trim: true, maxlength: 30 }
    },
    device: {
        brand: { type: String, required: true, trim: true, maxlength: 60 },
        model: { type: String, required: true, trim: true, maxlength: 80 }
    },
    issue: { type: String, required: true, trim: true, maxlength: 2000 },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    requestedAppointmentAt: { type: Date, default: null },
    appointmentAt: { type: Date, default: null },
    status: {
        type: String,
        enum: ['Requested', 'Diagnosing', 'Awaiting approval', 'In repair', 'Waiting for parts', 'Ready for pickup', 'Completed', 'Cancelled'],
        default: 'Requested',
        index: true
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    quote: {
        amount: { type: Number, min: 0, default: null },
        currency: { type: String, default: 'NGN' },
        notes: { type: String, trim: true, maxlength: 1000, default: '' },
        decision: { type: String, enum: ['not-sent', 'pending', 'approved', 'declined'], default: 'not-sent' },
        sentAt: { type: Date, default: null },
        decidedAt: { type: Date, default: null }
    },
    timeline: [{
        status: { type: String, required: true },
        message: { type: String, trim: true, maxlength: 500, default: '' },
        isPublic: { type: Boolean, default: true },
        createdBy: { type: String, default: 'Fire Phones' },
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true })

repairSchema.index({ 'customer.email': 1, createdAt: -1 })

module.exports = mongoose.model('Repair', repairSchema)
