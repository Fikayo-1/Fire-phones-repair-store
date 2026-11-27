const express = require('express')
const router = express.Router()
const repairs = require('../controllers/repairsController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', verifyRoles('Employee', 'Manager', 'Admin', 'Demo'), repairs.getRepairs)
router.patch('/:id', verifyRoles('Employee', 'Manager', 'Admin'), repairs.updateRepair)

module.exports = router
