require('dotenv').config()
const mongoose = require('mongoose')
const BusinessProfile = require('../models/BusinessProfile')
const Invoice = require('../models/Invoice')
const Note = require('../models/Note')
const Notification = require('../models/Notification')
const Part = require('../models/Part')
const Repair = require('../models/Repair')
const Review = require('../models/Review')
const Service = require('../models/Service')
const User = require('../models/User')

const clearDemo = async () => {
    if (!process.env.DATABASE_URI) throw new Error('DATABASE_URI is not configured')
    await mongoose.connect(process.env.DATABASE_URI)
    const counts = {}
    for (const [name, model] of Object.entries({
        invoices: Invoice,
        notes: Note,
        notifications: Notification,
        parts: Part,
        repairs: Repair,
        reviews: Review,
        services: Service,
        businessProfiles: BusinessProfile
    })) {
        const result = await model.deleteMany({ isDemo: true })
        counts[name] = result.deletedCount || 0
    }
    const demoUsers = await User.deleteMany({ isDemo: true, roles: 'Demo' })
    counts.demoAccounts = demoUsers.deletedCount || 0
    console.log(JSON.stringify({ demoRecordsRemoved: counts, note: 'Only documents tagged isDemo=true and the seeded Demo-role account were removed. Normal staff accounts were not touched.' }, null, 2))
}

clearDemo().catch(err => {
    console.error(`Demo cleanup failed (${err.code || err.name}).`)
    process.exitCode = 1
}).finally(async () => mongoose.disconnect())
