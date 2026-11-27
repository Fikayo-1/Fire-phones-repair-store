const crypto = require('crypto')
const mongoose = require('mongoose')
const asyncHandler = require('express-async-handler')
const Repair = require('../models/Repair')
const Service = require('../models/Service')
const Invoice = require('../models/Invoice')
const Notification = require('../models/Notification')
const User = require('../models/User')
const { sendCustomerUpdate } = require('../services/customerNotifications')

const statuses = ['Requested', 'Diagnosing', 'Awaiting approval', 'In repair', 'Waiting for parts', 'Ready for pickup', 'Completed', 'Cancelled']
const hashCode = code => crypto.createHash('sha256').update(code).digest('hex')
const isManager = req => req.roles?.some(role => ['Manager', 'Admin'].includes(role))
const ticketNumber = () => `FP-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`

const notifyStaff = async (repair, message) => {
    const managers = await User.find({ roles: { $in: ['Manager', 'Admin'] }, active: true }).select('_id').lean()
    const recipientIds = new Set(managers.map(manager => manager._id.toString()))
    if (repair.assignedTo) recipientIds.add(repair.assignedTo.toString())
    if (recipientIds.size) await Notification.insertMany([...recipientIds].map(recipient => ({
        isDemo: Boolean(repair.isDemo),
        recipient,
        repair: repair._id,
        type: 'repair',
        message
    })))
}

const populateRepair = query => query
    .populate('service', 'name category')
    .populate('assignedTo', 'username')

const createPublicRepair = asyncHandler(async (req, res) => {
    const { name, email, phone, brand, model, issue, serviceId, requestedAppointmentAt } = req.body
    if (![name, email, phone, brand, model, issue].every(value => typeof value === 'string' && value.trim())) {
        return res.status(400).json({ message: 'Name, email, phone, device, and issue are required.' })
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (serviceId && !mongoose.isValidObjectId(serviceId)) return res.status(400).json({ message: 'Choose a valid service.' })

    let service = null
    if (serviceId) {
        service = await Service.findOne({ _id: serviceId, active: true }).lean()
        if (!service) return res.status(400).json({ message: 'That service is not currently available.' })
    }

    let appointmentAt = null
    if (requestedAppointmentAt) {
        appointmentAt = new Date(requestedAppointmentAt)
        if (Number.isNaN(appointmentAt.valueOf()) || appointmentAt <= new Date()) return res.status(400).json({ message: 'Choose a future appointment time.' })
        if (appointmentAt.getDay() === 0 || appointmentAt.getHours() < 9 || appointmentAt.getHours() >= 17 || appointmentAt.getMinutes() !== 0) {
            return res.status(400).json({ message: 'Choose an available Monday–Saturday time between 09:00 and 17:00.' })
        }
        const slotStart = new Date(appointmentAt); slotStart.setMinutes(0, 0, 0)
        const slotEnd = new Date(slotStart); slotEnd.setHours(slotEnd.getHours() + 1)
        const booked = await Repair.countDocuments({ appointmentAt: { $gte: slotStart, $lt: slotEnd }, status: { $nin: ['Cancelled', 'Completed'] } })
        if (booked >= 3) return res.status(409).json({ message: 'That appointment just filled up. Please choose another time.' })
    }

    const trackingCode = crypto.randomBytes(24).toString('hex')
    const repair = await Repair.create({
        ticketNumber: ticketNumber(),
        trackingHash: hashCode(trackingCode),
        customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
        device: { brand: brand.trim(), model: model.trim() },
        issue: issue.trim(),
        service: service?._id || null,
        requestedAppointmentAt: appointmentAt,
        appointmentAt,
        timeline: [{ status: 'Requested', message: 'Repair request received. Our team will review the details.', createdBy: 'Fire Phones' }]
    })
    await notifyStaff(repair, `New repair request ${repair.ticketNumber}`)
    await sendCustomerUpdate(repair, `Repair request received · ${repair.ticketNumber}`, 'We received your repair request and will review it shortly.', trackingCode).catch(() => {})
    res.status(201).json({ ticketNumber: repair.ticketNumber, trackingCode, status: repair.status })
})

const getPublicRepair = asyncHandler(async (req, res) => {
    const repair = await Repair.findOne({ trackingHash: hashCode(req.params.trackingCode) })
        .select('-trackingHash -customer.email -customer.phone')
        .populate('service', 'name category')
        .lean()
    if (!repair) return res.status(404).json({ message: 'We could not find a repair for that tracking code.' })
    res.json({
        ticketNumber: repair.ticketNumber,
        customerName: repair.customer.name,
        device: repair.device,
        issue: repair.issue,
        service: repair.service,
        status: repair.status,
        appointmentAt: repair.appointmentAt,
        quote: repair.quote,
        timeline: repair.timeline.filter(event => event.isPublic),
        reviewAllowed: repair.status === 'Completed'
    })
})

const decideQuote = asyncHandler(async (req, res) => {
    const decision = req.body.decision
    if (!['approved', 'declined'].includes(decision)) return res.status(400).json({ message: 'Choose approve or decline.' })
    const repair = await Repair.findOne({ trackingHash: hashCode(req.params.trackingCode) }).select('+trackingHash')
    if (!repair) return res.status(404).json({ message: 'We could not find a repair for that tracking code.' })
    if (repair.quote.decision !== 'pending' || repair.status !== 'Awaiting approval') {
        return res.status(409).json({ message: 'There is no quote waiting for a decision.' })
    }
    repair.quote.decision = decision
    repair.quote.decidedAt = new Date()
    repair.status = decision === 'approved' ? 'In repair' : 'Cancelled'
    repair.timeline.push({ status: repair.status, message: decision === 'approved' ? 'Customer approved the repair quote.' : 'Customer declined the repair quote.', createdBy: 'Customer' })
    await repair.save()

    if (decision === 'approved') {
        await Invoice.findOneAndUpdate(
            { repair: repair._id },
            { $setOnInsert: {
                isDemo: Boolean(repair.isDemo),
                invoiceNumber: `INV-${repair.ticketNumber.replace('FP-', '')}`,
                repair: repair._id,
                lineItems: [{ description: `${repair.device.brand} ${repair.device.model} repair`, amount: repair.quote.amount }],
                subtotal: repair.quote.amount,
                total: repair.quote.amount,
                currency: repair.quote.currency,
                status: 'Issued'
            } },
            { upsert: true, new: true }
        )
    }
    await notifyStaff(repair, `Customer ${decision} quote for ${repair.ticketNumber}`)
    await sendCustomerUpdate(repair, `Quote ${decision} · ${repair.ticketNumber}`, `Your quote was ${decision}.`).catch(() => {})
    res.json({ message: `Quote ${decision}.`, status: repair.status })
})

const getRepairs = asyncHandler(async (req, res) => {
    const query = req.roles?.includes('Demo') ? { isDemo: true } : {}
    if (!isManager(req)) {
        const user = await User.findOne({ username: req.user }).select('_id').lean()
        if (!user) return res.status(401).json({ message: 'Unauthorized' })
        query.assignedTo = user._id
    }
    const { status, q, date } = req.query
    if (status && statuses.includes(status)) query.status = status
    if (date && !Number.isNaN(Date.parse(date))) {
        const start = new Date(date)
        start.setHours(0, 0, 0, 0)
        const end = new Date(start)
        end.setDate(end.getDate() + 1)
        query.appointmentAt = { $gte: start, $lt: end }
    }
    if (q) {
        const pattern = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        query.$or = [{ ticketNumber: pattern }, { 'customer.name': pattern }, { 'customer.email': pattern }, { 'device.model': pattern }]
    }
    res.json(await populateRepair(Repair.find(query).sort({ createdAt: -1 })))
})

const updateRepair = asyncHandler(async (req, res) => {
    if (req.roles?.includes('Demo')) return res.status(403).json({ message: 'Demo access is read-only.' })
    const repair = await Repair.findById(req.params.id)
    if (!repair) return res.status(404).json({ message: 'Repair not found.' })
    const manager = isManager(req)
    const currentUser = await User.findOne({ username: req.user }).select('_id username').lean()
    if (!manager && (!currentUser || repair.assignedTo?.toString() !== currentUser._id.toString())) {
        return res.status(403).json({ message: 'You can only update repairs assigned to you.' })
    }

    const { status, message, assignedTo, appointmentAt, quoteAmount, quoteNotes, isPublic } = req.body
    if (status && !statuses.includes(status)) return res.status(400).json({ message: 'Choose a valid repair status.' })
    if (!manager && (assignedTo !== undefined || quoteAmount !== undefined || quoteNotes !== undefined || appointmentAt !== undefined)) {
        return res.status(403).json({ message: 'Only managers can change assignment, appointment, or quote details.' })
    }
    if (assignedTo !== undefined) {
        if (!mongoose.isValidObjectId(assignedTo)) return res.status(400).json({ message: 'Choose a valid team member.' })
        const employee = await User.findById(assignedTo).select('_id active').lean()
        if (!employee?.active) return res.status(400).json({ message: 'That team member is unavailable.' })
        repair.assignedTo = employee._id
    }
    if (appointmentAt !== undefined) {
        const parsedAppointment = appointmentAt ? new Date(appointmentAt) : null
        if (parsedAppointment && Number.isNaN(parsedAppointment.valueOf())) return res.status(400).json({ message: 'Enter a valid appointment date.' })
        repair.appointmentAt = parsedAppointment
    }
    if (quoteAmount !== undefined) {
        const amount = Number(quoteAmount)
        if (!Number.isFinite(amount) || amount < 0) return res.status(400).json({ message: 'Enter a valid quote amount.' })
        repair.quote.amount = amount
        repair.quote.notes = String(quoteNotes || '').trim()
        repair.quote.decision = 'pending'
        repair.quote.sentAt = new Date()
        repair.status = 'Awaiting approval'
        await sendCustomerUpdate(repair, `Repair quote ready · ${repair.ticketNumber}`, `Your repair quote is ${repair.quote.currency} ${amount.toLocaleString()}. Review and approve or decline it using your repair tracking link.`).catch(() => {})
    }
    if (status) repair.status = status
    repair.timeline.push({
        status: repair.status,
        message: String(message || (quoteAmount !== undefined ? 'A repair quote is ready for your review.' : `Repair status updated to ${repair.status}.`)).trim().slice(0, 500),
        isPublic: isPublic !== false,
        createdBy: currentUser?.username || 'Team member'
    })
    await repair.save()
    if (repair.assignedTo) await notifyStaff(repair, `Repair ${repair.ticketNumber} updated`)
    if (status) await sendCustomerUpdate(repair, `Repair update · ${repair.ticketNumber}`, message || `Your repair is now ${repair.status}.`).catch(() => {})
    res.json(await populateRepair(Repair.findById(repair._id)))
})

const getDashboard = asyncHandler(async (req, res) => {
    const demo = req.roles?.includes('Demo')
    const allJobs = isManager(req) || demo
    const user = allJobs ? null : await User.findOne({ username: req.user }).select('_id').lean()
    if (!allJobs && !user) return res.status(401).json({ message: 'Unauthorized' })
    const scope = demo ? { isDemo: true } : allJobs ? {} : { assignedTo: user._id }
    const [total, active, waitingApproval, ready, completed, todayAppointments, lowStock, revenue] = await Promise.all([
        Repair.countDocuments(scope),
        Repair.countDocuments({ ...scope, status: { $nin: ['Completed', 'Cancelled'] } }),
        Repair.countDocuments({ ...scope, status: 'Awaiting approval' }),
        Repair.countDocuments({ ...scope, status: 'Ready for pickup' }),
        Repair.countDocuments({ ...scope, status: 'Completed' }),
        Repair.countDocuments({ ...scope, appointmentAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)), $lt: new Date(new Date().setHours(24, 0, 0, 0)) } }),
        require('../models/Part').countDocuments({ active: true, ...(demo ? { isDemo: true } : {}), $expr: { $lte: ['$quantity', '$reorderAt'] } }),
        allJobs ? Invoice.aggregate([{ $match: { status: 'Paid', ...(demo ? { isDemo: true } : {}) } }, { $group: { _id: null, total: { $sum: '$total' } } }]) : Promise.resolve([])
    ])
    const recent = await populateRepair(Repair.find(scope).sort({ updatedAt: -1 }).limit(6))
    res.json({ total, active, waitingApproval, ready, completed, todayAppointments, lowStock, revenue: revenue[0]?.total || 0, recent })
})

const getAvailability = asyncHandler(async (req, res) => {
    const dateValue = req.query.date
    const day = new Date(`${dateValue}T00:00:00`)
    if (!dateValue || Number.isNaN(day.valueOf())) return res.status(400).json({ message: 'Choose a valid date.' })
    const slots = []
    if (day.getDay() === 0) return res.json(slots)
    const start = new Date(day); start.setHours(9, 0, 0, 0)
    const end = new Date(day); end.setHours(17, 0, 0, 0)
    const booked = await Repair.aggregate([
        { $match: { appointmentAt: { $gte: start, $lt: end }, status: { $nin: ['Cancelled', 'Completed'] } } },
        { $group: { _id: { $dateToString: { date: '$appointmentAt', format: '%H:%M', timezone: process.env.BUSINESS_TIMEZONE || 'Africa/Lagos' } }, count: { $sum: 1 } } }
    ])
    const counts = new Map(booked.map(item => [item._id, item.count]))
    for (let hour = 9; hour < 17; hour++) {
        const time = `${String(hour).padStart(2, '0')}:00`
        if ((counts.get(time) || 0) < 3) slots.push(time)
    }
    res.json(slots)
})

module.exports = { createPublicRepair, getPublicRepair, decideQuote, getRepairs, updateRepair, getDashboard, getAvailability }
