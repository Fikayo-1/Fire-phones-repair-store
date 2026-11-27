const asyncHandler = require('express-async-handler')
const Notification = require('../models/Notification')
const User = require('../models/User')

const getNotifications = asyncHandler(async (req, res) => {
    const user = await User.findOne({ username: req.user }).select('_id').lean()
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    const filter = { recipient: user._id, ...(req.roles?.includes('Demo') ? { isDemo: true } : {}) }
    res.json(await Notification.find(filter).sort({ createdAt: -1 }).limit(30).lean())
})

const markRead = asyncHandler(async (req, res) => {
    if (req.roles?.includes('Demo')) return res.status(403).json({ message: 'Demo access is read-only.' })
    const user = await User.findOne({ username: req.user }).select('_id').lean()
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: user._id }, { readAt: new Date() }, { new: true })
    if (!notification) return res.status(404).json({ message: 'Notification not found.' })
    res.json(notification)
})

module.exports = { getNotifications, markRead }
