const express = require('express')
const router = express.Router()
const repairs = require('../controllers/repairsController')
const catalog = require('../controllers/catalogController')
const customers = require('../controllers/customerController')
const business = require('../controllers/businessController')
const { rateLimit } = require('express-rate-limit')

const customerSubmissionLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 12,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many submissions. Please wait a little and try again.' }
})

router.get('/business', business.getBusinessProfile)
router.get('/services', catalog.getServices)
router.get('/parts', catalog.getPublicParts)
router.get('/availability', repairs.getAvailability)
router.post('/repairs', customerSubmissionLimit, repairs.createPublicRepair)
router.get('/repairs/:trackingCode', repairs.getPublicRepair)
router.post('/repairs/:trackingCode/quote', repairs.decideQuote)
router.get('/reviews', customers.getReviews)
router.post('/reviews', customerSubmissionLimit, customers.submitReview)

module.exports = router
