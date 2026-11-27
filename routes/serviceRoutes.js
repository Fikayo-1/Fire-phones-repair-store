const express = require('express')
const router = express.Router()
const catalog = require('../controllers/catalogController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', verifyRoles('Manager', 'Admin', 'Demo'), catalog.getServices)
router.post('/', verifyRoles('Manager', 'Admin'), catalog.saveService)
router.patch('/', verifyRoles('Manager', 'Admin'), catalog.saveService)
router.delete('/:id', verifyRoles('Manager', 'Admin'), catalog.deleteService)

module.exports = router
