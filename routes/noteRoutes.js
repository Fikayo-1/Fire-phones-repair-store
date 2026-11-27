const express = require('express');
const router = express.Router(); 
const notesController = require('../controllers/notesController'); // the notesController module is imported from the controllers directory. It contains the logic for handling user-related operations such as retrieving, creating, updating, and deleting notes.
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles')

router.use(verifyJWT)

router.route('/') 
    .get(verifyRoles('Employee', 'Manager', 'Admin', 'Demo'), notesController.getAllNotes)
    .post(verifyRoles('Employee', 'Manager', 'Admin'), notesController.createNewNote)
    .patch(verifyRoles('Employee', 'Manager', 'Admin'), notesController.updateNote)
    .delete(verifyRoles('Employee', 'Manager', 'Admin'), notesController.deleteNote)

module.exports = router
