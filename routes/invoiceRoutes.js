const express = require('express')
const router = express.Router()
const billing = require('../controllers/billingController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', verifyRoles('Manager', 'Admin', 'Demo'), billing.getInvoices)
router.patch('/:id', verifyRoles('Manager', 'Admin'), billing.updateInvoice)

module.exports = router
