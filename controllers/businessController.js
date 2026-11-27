const asyncHandler = require('express-async-handler')
const BusinessProfile = require('../models/BusinessProfile')

const defaults = { businessName: 'Fire Phones', phone: '', email: '', location: '', serviceArea: '', hours: 'Monday–Saturday · 9:00 AM–5:00 PM', appointmentNote: 'Appointments are confirmed by our team.' }
const getBusinessProfile = asyncHandler(async (req, res) => {
    const profile = await BusinessProfile.findOne({ key: 'main' }).lean()
    res.json(profile || defaults)
})

const updateBusinessProfile = asyncHandler(async (req, res) => {
    const fields = ['businessName', 'phone', 'email', 'location', 'serviceArea', 'hours', 'appointmentNote']
    const data = {}
    for (const field of fields) {
        const value = String(req.body[field] ?? '').trim()
        if (!value && ['businessName', 'hours'].includes(field)) return res.status(400).json({ message: `${field} is required.` })
        data[field] = value
    }
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) return res.status(400).json({ message: 'Enter a valid business email.' })
    const profile = await BusinessProfile.findOneAndUpdate({ key: 'main' }, { $set: { ...data, isDemo: false }, $setOnInsert: { key: 'main' } }, { new: true, upsert: true, runValidators: true })
    res.json(profile)
})

module.exports = { getBusinessProfile, updateBusinessProfile }
