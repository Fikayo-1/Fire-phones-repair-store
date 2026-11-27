const express = require('express')
const router = express.Router()
const notifications = require('../controllers/notificationController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', notifications.getNotifications)
router.patch('/:id', verifyRoles('Employee', 'Manager', 'Admin'), notifications.markRead)

module.exports = router
