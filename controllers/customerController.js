const crypto = require('crypto')
const asyncHandler = require('express-async-handler')
const Repair = require('../models/Repair')
const Review = require('../models/Review')
const Notification = require('../models/Notification')
const User = require('../models/User')

const hashCode = code => crypto.createHash('sha256').update(code).digest('hex')

const getReviews = asyncHandler(async (req, res) => {
    const filter = req.roles?.includes('Demo') ? { isDemo: true } : req.user ? {} : { approved: true }
    res.json(await Review.find(filter).populate('repair', 'ticketNumber').sort({ createdAt: -1 }).lean())
})

const submitReview = asyncHandler(async (req, res) => {
    const { trackingCode, rating, message } = req.body
    const score = Number(rating)
    if (!trackingCode || !Number.isInteger(score) || score < 1 || score > 5 || !message?.trim()) {
        return res.status(400).json({ message: 'A valid tracking code, rating, and review are required.' })
    }
    const repair = await Repair.findOne({ trackingHash: hashCode(trackingCode) }).select('+trackingHash')
    if (!repair || repair.status !== 'Completed') return res.status(403).json({ message: 'Reviews are available after a repair is completed.' })
    if (await Review.exists({ repair: repair._id })) return res.status(409).json({ message: 'A review has already been submitted for this repair.' })
    const review = await Review.create({ isDemo: Boolean(repair.isDemo), repair: repair._id, customerName: repair.customer.name, rating: score, message: message.trim() })
    const managers = await User.find({ roles: { $in: ['Manager', 'Admin'] }, active: true }).select('_id').lean()
    if (managers.length) await Notification.insertMany(managers.map(manager => ({ isDemo: Boolean(repair.isDemo), recipient: manager._id, repair: repair._id, type: 'review', message: `A new review is waiting for approval (${repair.ticketNumber}).` })))
    res.status(201).json({ message: 'Thanks for sharing your experience. Your review will appear after the team approves it.' })
})

const moderateReview = asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(req.params.id, { approved: Boolean(req.body.approved) }, { new: true, runValidators: true })
    if (!review) return res.status(404).json({ message: 'Review not found.' })
    res.json(review)
})

module.exports = { getReviews, submitReview, moderateReview }
