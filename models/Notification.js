const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
    isDemo: { type: Boolean, default: false, index: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    repair: { type: mongoose.Schema.Types.ObjectId, ref: 'Repair', default: null },
    type: { type: String, enum: ['repair', 'inventory', 'review', 'invoice'], default: 'repair' },
    message: { type: String, required: true, maxlength: 300 },
    readAt: { type: Date, default: null }
}, { timestamps: true })

module.exports = mongoose.model('Notification', notificationSchema)
