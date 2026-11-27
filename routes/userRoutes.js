const express = require('express');
const router = express.Router(); 
const usersController = require('../controllers/usersController'); // the usersController module is imported from the controllers directory. It contains the logic for handling user-related operations such as retrieving, creating, updating, and deleting users.
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)

router.route('/') 
    .get(verifyRoles('Manager', 'Admin'), usersController.getAllUsers)
    .post(verifyRoles('Manager', 'Admin'), usersController.createNewUser)
    .patch(verifyRoles('Manager', 'Admin'), usersController.updateUser)
    .delete(verifyRoles('Manager', 'Admin'), usersController.deleteUser)

module.exports = router
