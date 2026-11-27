const mongoose = require('mongoose')
const asyncHandler = require('express-async-handler')
const Invoice = require('../models/Invoice')

const getInvoices = asyncHandler(async (req, res) => {
    const filter = req.roles?.includes('Demo') ? { isDemo: true } : {}
    const invoices = await Invoice.find(filter).populate({ path: 'repair', select: 'ticketNumber customer device status' }).sort({ createdAt: -1 }).lean()
    res.json(invoices)
})

const updateInvoice = asyncHandler(async (req, res) => {
    const { status, paymentMethod } = req.body
    if (!['Issued', 'Paid', 'Void'].includes(status)) return res.status(400).json({ message: 'Choose a valid invoice status.' })
    const invoice = await Invoice.findById(req.params.id)
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' })
    invoice.status = status
    invoice.paymentMethod = status === 'Paid' ? String(paymentMethod || 'Recorded payment').slice(0, 60) : ''
    invoice.paidAt = status === 'Paid' ? new Date() : null
    await invoice.save()
    res.json(invoice)
})

module.exports = { getInvoices, updateInvoice }
