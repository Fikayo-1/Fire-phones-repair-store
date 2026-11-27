const express = require('express')
const router = express.Router()
const customers = require('../controllers/customerController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', verifyRoles('Manager', 'Admin', 'Demo'), customers.getReviews)
router.patch('/:id', verifyRoles('Manager', 'Admin'), customers.moderateReview)

module.exports = router
