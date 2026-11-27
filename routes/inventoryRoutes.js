const express = require('express')
const router = express.Router()
const catalog = require('../controllers/catalogController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)
router.get('/', catalog.getParts)
router.post('/', verifyRoles('Manager', 'Admin'), catalog.savePart)
router.patch('/', verifyRoles('Manager', 'Admin'), catalog.savePart)
router.delete('/:id', verifyRoles('Manager', 'Admin'), catalog.deletePart)

module.exports = router
