const mongoose = require('mongoose')
const asyncHandler = require('express-async-handler')
const Service = require('../models/Service')
const Part = require('../models/Part')

const getServices = asyncHandler(async (req, res) => {
    const isDemo = req.roles?.includes('Demo')
    const filter = isDemo ? { active: true, isDemo: true } : req.user ? {} : { active: true }
    res.json(await Service.find(filter).sort({ category: 1, name: 1 }).lean())
})

const getPublicParts = asyncHandler(async (req, res) => {
    const parts = await Part.find({ active: true }).where('customerPrice').gt(0).select('name device customerPrice isDemo').sort({ name: 1 }).lean()
    res.json(parts)
})
const saveService = asyncHandler(async (req, res) => {
    const { id, name, category, description, estimateMin, estimateMax, turnaroundHours, active } = req.body
    if (!name?.trim() || !category?.trim() || !description?.trim()) return res.status(400).json({ message: 'Name, category, and description are required.' })
    const min = Number(estimateMin), max = Number(estimateMax), hours = Number(turnaroundHours)
    if (![min, max, hours].every(Number.isFinite) || min < 0 || max < min || hours < 1) return res.status(400).json({ message: 'Enter valid estimates and turnaround time.' })
    if (id && !mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid service.' })
    const service = id
        ? await Service.findByIdAndUpdate(id, { name: name.trim(), category: category.trim(), description: description.trim(), estimateMin: min, estimateMax: max, turnaroundHours: hours, active: active !== false, isDemo: false }, { new: true, runValidators: true })
        : await Service.create({ name: name.trim(), category: category.trim(), description: description.trim(), estimateMin: min, estimateMax: max, turnaroundHours: hours })
    if (!service) return res.status(404).json({ message: 'Service not found.' })
    res.status(id ? 200 : 201).json(service)
})

const deleteService = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid service.' })
    const service = await Service.findByIdAndUpdate(req.params.id, { active: false }, { new: true })
    if (!service) return res.status(404).json({ message: 'Service not found.' })
    res.json({ message: 'Service hidden from the public catalogue.' })
})

const getParts = asyncHandler(async (req, res) => {
    const filter = req.roles?.includes('Demo')
        ? { active: true, isDemo: true }
        : req.query.includeInactive === 'true' ? {} : { active: true }
    res.json(await Part.find(filter).sort({ quantity: 1, name: 1 }).lean())
})

const savePart = asyncHandler(async (req, res) => {
    const { id, sku, name, device, quantity, reorderAt, unitCost, customerPrice, active } = req.body
    if (!sku?.trim() || !name?.trim() || !device?.trim()) return res.status(400).json({ message: 'SKU, part name, and compatible device are required.' })
    const count = Number(quantity), minimum = Number(reorderAt), cost = Number(unitCost), price = customerPrice === '' || customerPrice == null ? null : Number(customerPrice)
    if (![count, minimum, cost].every(Number.isFinite) || count < 0 || minimum < 0 || cost < 0 || (price !== null && (!Number.isFinite(price) || price < 0))) return res.status(400).json({ message: 'Inventory values must be zero or greater.' })
    if (id && !mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid inventory item.' })
    const part = id
        ? await Part.findByIdAndUpdate(id, { sku: sku.trim(), name: name.trim(), device: device.trim(), quantity: count, reorderAt: minimum, unitCost: cost, customerPrice: price, active: active !== false, isDemo: false }, { new: true, runValidators: true })
        : await Part.create({ sku: sku.trim(), name: name.trim(), device: device.trim(), quantity: count, reorderAt: minimum, unitCost: cost, customerPrice: price })
    if (!part) return res.status(404).json({ message: 'Inventory item not found.' })
    res.status(id ? 200 : 201).json(part)
})

const deletePart = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid inventory item.' })
    const part = await Part.findByIdAndUpdate(req.params.id, { active: false }, { new: true })
    if (!part) return res.status(404).json({ message: 'Inventory item not found.' })
    res.json({ message: 'Inventory item archived.' })
})

module.exports = { getServices, getPublicParts, saveService, deleteService, getParts, savePart, deletePart }
