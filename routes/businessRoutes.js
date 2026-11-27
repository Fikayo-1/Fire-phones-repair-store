const express = require('express')
const router = express.Router()
const business = require('../controllers/businessController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT, verifyRoles('Manager', 'Admin'))
router.get('/', business.getBusinessProfile)
router.patch('/', business.updateBusinessProfile)

module.exports = router
