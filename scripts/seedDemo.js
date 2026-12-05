require('dotenv').config()
const mongoose = require('mongoose')
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const BusinessProfile = require('../models/BusinessProfile')
const Invoice = require('../models/Invoice')
const Note = require('../models/Note')
const Notification = require('../models/Notification')
const Part = require('../models/Part')
const Repair = require('../models/Repair')
const Review = require('../models/Review')
const Service = require('../models/Service')
const User = require('../models/User')

const services = [
    { name: 'Screen replacement', category: 'Screen & display', description: 'A careful screen replacement with display and touch checks.', estimateMin: 45000, estimateMax: 180000, turnaroundHours: 4 },
    { name: 'Battery replacement', category: 'Power & charging', description: 'Battery health check and replacement for supported devices.', estimateMin: 25000, estimateMax: 85000, turnaroundHours: 3 },
    { name: 'Charging port repair', category: 'Power & charging', description: 'Diagnosis and repair for loose or unreliable charging ports.', estimateMin: 18000, estimateMax: 65000, turnaroundHours: 6 },
    { name: 'Camera repair', category: 'Camera & audio', description: 'Camera, microphone, and speaker diagnostics and repair.', estimateMin: 20000, estimateMax: 95000, turnaroundHours: 8 },
    { name: 'Water damage diagnosis', category: 'Diagnostics', description: 'Inspection, cleaning, and a clear repair recommendation.', estimateMin: 10000, estimateMax: 30000, turnaroundHours: 24 },
    { name: 'Software troubleshooting', category: 'Diagnostics', description: 'Resolve startup, update, backup, and performance issues.', estimateMin: 8000, estimateMax: 35000, turnaroundHours: 4 }
]

const parts = [
    { sku: 'DEMO-SCR-IP-13', name: 'Screen assembly', device: 'iPhone 13', quantity: 4, reorderAt: 2, unitCost: 52000, customerPrice: 85000 },
    { sku: 'DEMO-BAT-IP-12', name: 'Battery', device: 'iPhone 12', quantity: 1, reorderAt: 2, unitCost: 18000, customerPrice: 32000 },
    { sku: 'DEMO-PORT-S21', name: 'Charging port flex', device: 'Samsung Galaxy S21', quantity: 3, reorderAt: 2, unitCost: 14000, customerPrice: 25000 },
    { sku: 'DEMO-SCR-A54', name: 'Display assembly', device: 'Samsung Galaxy A54', quantity: 0, reorderAt: 2, unitCost: 37000, customerPrice: 62000 }
]

const trackingCode = number => `FP-DEMO-TRACK-${number}`
const hashCode = value => crypto.createHash('sha256').update(value).digest('hex')
const futureDate = (days, hour) => {
    const value = new Date()
    value.setDate(value.getDate() + days)
    value.setHours(hour, 0, 0, 0)
    return value
}

const ensureInvoice = async (repair, amount, status) => {
    const invoiceNumber = `INV-DEMO-${repair.ticketNumber.slice(-3)}`
    if (await Invoice.exists({ invoiceNumber })) return false
    await Invoice.create({
        isDemo: true,
        invoiceNumber,
        repair: repair._id,
        lineItems: [{ description: `${repair.device.brand} ${repair.device.model} repair (demo)`, amount }],
        subtotal: amount,
        total: amount,
        currency: 'NGN',
        status,
        paymentMethod: status === 'Paid' ? 'Sample card payment · no real charge' : '',
        paidAt: status === 'Paid' ? new Date() : null
    })
    return true
}

const DEMO_USERNAME = 'PortfolioDemo'
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'FireDemo2026'

// connect=false is used by the server at start-up (it is already connected).
// fixedPassword gives the read-only demo account a known, public password so
// the sign-in page can pre-fill it for visitors.
const seed = async ({ connect = true, fixedPassword = '' } = {}) => {
    if (connect) {
        if (!process.env.DATABASE_URI) throw new Error('DATABASE_URI is not configured')
        await mongoose.connect(process.env.DATABASE_URI)
    }

    const demoUsername = DEMO_USERNAME
    let demoUser = await User.findOne({ username: demoUsername })
    let demoPassword = ''
    let demoAccountCreated = false
    if (demoUser && !demoUser.isDemo) throw new Error(`Username ${demoUsername} is already used by a non-demo account; no account was changed.`)
    if (!demoUser) {
        demoPassword = fixedPassword || crypto.randomBytes(18).toString('base64url')
        demoUser = await User.create({ username: demoUsername, password: await bcrypt.hash(demoPassword, 12), roles: ['Demo'], active: true, isDemo: true })
        demoAccountCreated = true
    } else {
        demoPassword = fixedPassword || crypto.randomBytes(18).toString('base64url')
        const alreadyCorrect = fixedPassword && demoUser.active && demoUser.roles?.includes('Demo') && await bcrypt.compare(fixedPassword, demoUser.password)
        if (!alreadyCorrect) {
            demoUser.password = await bcrypt.hash(demoPassword, 12)
            demoUser.roles = ['Demo']
            demoUser.active = true
            await demoUser.save()
        }
        demoAccountCreated = true
    }

    let servicesAdded = 0
    for (const service of services) {
        if (await Service.exists({ name: service.name, isDemo: true })) continue
        await Service.create({ ...service, isDemo: true })
        servicesAdded++
    }
    let partsAdded = 0
    for (const part of parts) {
        const existingPart = await Part.findOne({ sku: part.sku })
        if (existingPart) {
            if (existingPart.isDemo && !existingPart.customerPrice) {
                existingPart.customerPrice = part.customerPrice
                await existingPart.save()
                partsAdded++
            }
            continue
        }
        await Part.create({ ...part, isDemo: true })
        partsAdded++
    }

    let profileAdded = 0
    if (!(await BusinessProfile.exists({ key: 'main' }))) {
        await BusinessProfile.create({
            key: 'main', isDemo: true, businessName: 'Fire Phones · Demo Studio',
            location: 'Demo location · update in Business settings',
            serviceArea: 'Demo service area · update in Business settings',
            hours: 'Monday–Saturday · 9:00 AM–5:00 PM',
            appointmentNote: 'Demo appointment request. The team will confirm the time.'
        })
        profileAdded = 1
    }

    const serviceByName = new Map((await Service.find({ isDemo: true }).lean()).map(service => [service.name, service]))
    const staff = await User.findOne({ active: true }).select('_id username roles').lean()
    const demoRepairs = [
        { number: '101', name: 'Maya Johnson', email: 'maya@example.com', brand: 'Apple', model: 'iPhone 13 Pro', issue: 'Cracked screen; touch still works.', service: 'Screen replacement', status: 'Requested', day: 1, hour: 10, amount: null, quote: 'not-sent' },
        { number: '102', name: 'Jordan Lee', email: 'jordan@example.com', brand: 'Samsung', model: 'Galaxy S22', issue: 'Battery drains quickly during the day.', service: 'Battery replacement', status: 'Awaiting approval', day: 1, hour: 11, amount: 52000, quote: 'pending' },
        { number: '103', name: 'Alex Morgan', email: 'alex@example.com', brand: 'Google', model: 'Pixel 7', issue: 'Charging connection is intermittent.', service: 'Charging port repair', status: 'Waiting for parts', day: 2, hour: 14, amount: 28000, quote: 'approved' },
        { number: '104', name: 'Taylor Reed', email: 'taylor@example.com', brand: 'Apple', model: 'iPhone 12', issue: 'Front camera is blurry after a drop.', service: 'Camera repair', status: 'Ready for pickup', day: null, hour: null, amount: 35000, quote: 'approved' },
        { number: '105', name: 'Sam Patel', email: 'sam@example.com', brand: 'Samsung', model: 'Galaxy A54', issue: 'Device would not charge reliably.', service: 'Charging port repair', status: 'Completed', day: null, hour: null, amount: 24000, quote: 'approved' },
        { number: '106', name: 'Riley Okafor', email: 'riley@example.com', brand: 'Apple', model: 'iPhone 14', issue: 'Battery health dropped and the phone shuts down.', service: 'Battery replacement', status: 'Completed', day: null, hour: null, amount: 42000, quote: 'approved' },
        { number: '107', name: 'Casey Bello', email: 'casey@example.com', brand: 'Google', model: 'Pixel 8', issue: 'Speaker sounds distorted during calls.', service: 'Camera repair', status: 'Completed', day: null, hour: null, amount: 18000, quote: 'approved' }
    ]

    const repairByNumber = new Map()
    let repairsAdded = 0
    for (const row of demoRepairs) {
        const ticketNumber = `FP-DEMO-${row.number}`
        let repair = await Repair.findOne({ ticketNumber, isDemo: true })
        if (!repair) {
            const code = trackingCode(row.number)
            const appointmentAt = row.day ? futureDate(row.day, row.hour) : null
            const quote = row.amount == null
                ? {}
                : { amount: row.amount, currency: 'NGN', notes: 'Sample estimate for the listed repair and installation.', decision: row.quote, sentAt: new Date(), decidedAt: row.quote === 'pending' ? null : new Date() }
            repair = await Repair.create({
                isDemo: true,
                ticketNumber,
                trackingHash: hashCode(code),
                customer: { name: row.name, email: row.email, phone: '+234 800 000 0000' },
                device: { brand: row.brand, model: row.model },
                issue: row.issue,
                service: serviceByName.get(row.service)?._id || null,
                requestedAppointmentAt: appointmentAt,
                appointmentAt,
                status: row.status,
                assignedTo: staff?._id || null,
                quote,
                timeline: [
                    { status: 'Requested', message: 'Sample portfolio repair request.', createdBy: 'Demo data' },
                    { status: row.status, message: `Sample repair currently ${row.status.toLowerCase()}.`, createdBy: 'Demo data' }
                ]
            })
            repairsAdded++
        }
        repairByNumber.set(row.number, repair)
    }

    const invoicesAdded = (await Promise.all([
        ensureInvoice(repairByNumber.get('103'), 28000, 'Issued'),
        ensureInvoice(repairByNumber.get('104'), 35000, 'Issued'),
        ensureInvoice(repairByNumber.get('105'), 24000, 'Paid'),
        ensureInvoice(repairByNumber.get('106'), 42000, 'Paid'),
        ensureInvoice(repairByNumber.get('107'), 18000, 'Issued')
    ])).filter(Boolean).length

    const demoReviews = [
        { repair: repairByNumber.get('105'), customerName: 'Sam Patel', rating: 5, message: 'The repair was clearly explained, and my phone is charging properly again.', approved: true },
        { repair: repairByNumber.get('106'), customerName: 'Riley Okafor', rating: 5, message: 'Friendly updates and a smooth pickup. I knew what was happening throughout.', approved: false }
    ]
    let reviewsAdded = 0
    for (const review of demoReviews) {
        if (!review.repair || await Review.exists({ repair: review.repair._id })) continue
        await Review.create({ ...review, isDemo: true })
        reviewsAdded++
    }

    let notesAdded = 0
    let notificationsAdded = 0
    {
        const notes = [
            ['[Demo] Screen intake checklist', 'Inspect the frame, test touch response, and photograph the screen before repair.'],
            ['[Demo] Battery handoff', 'Confirm battery health reading and note the customer’s charging symptoms.']
        ]
        for (const [title, text] of notes) {
            if (await Note.exists({ title, user: demoUser._id })) continue
            await Note.create({ isDemo: true, user: demoUser._id, title, text })
            notesAdded++
        }

        const recipients = await User.find({ active: true, roles: { $in: ['Manager', 'Admin', 'Demo'] } }).select('_id').lean()
        if (recipients.length) {
            const notifications = []
            for (const user of recipients) {
                if (await Notification.exists({ isDemo: true, recipient: user._id })) continue
                notifications.push(
                    { isDemo: true, recipient: user._id, repair: repairByNumber.get('102')._id, type: 'repair', message: 'Demo: customer quote approval is waiting.' },
                    { isDemo: true, recipient: user._id, repair: repairByNumber.get('105')._id, type: 'review', message: 'Demo: a customer review is ready to approve.' }
                )
            }
            if (notifications.length) {
            await Notification.insertMany(notifications)
            notificationsAdded = notifications.length
            }
        }
    }

    const summary = {
        demoRecordsAdded: { services: servicesAdded, parts: partsAdded, businessProfile: profileAdded, repairs: repairsAdded, invoices: invoicesAdded, reviews: reviewsAdded, notes: notesAdded, notifications: notificationsAdded },
        demoLogin: { username: demoUsername, password: demoPassword },
        trackingCodes: demoRepairs.map(row => `${row.number}: ${trackingCode(row.number)}`),
        note: 'All sample business records are tagged isDemo=true. Run npm run clear-demo to remove them.'
    }
    if (!staff) summary.warning = 'No active team account exists yet; demo repairs are unassigned.'
    return summary
}

if (require.main === module) {
    seed({ fixedPassword: process.env.DEMO_PASSWORD || '' }).then(summary => {
        console.log(JSON.stringify(summary, null, 2))
        console.log('Demo login: ' + summary.demoLogin.username + (process.env.DEMO_PASSWORD ? '' : ' (random password shown above; set DEMO_PASSWORD for a fixed one)'))
    }).catch(err => {
        console.error(`Demo seed failed (${err.code || err.name}): ${err.message?.replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, '[MongoDB URI redacted]') || 'Check MongoDB access.'}`)
        process.exitCode = 1
    }).finally(async () => mongoose.disconnect())
}

module.exports = { seed, DEMO_USERNAME, DEMO_PASSWORD }
