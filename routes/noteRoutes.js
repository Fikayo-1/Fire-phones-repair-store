const express = require('express');
const router = express.Router(); 
const notesController = require('../controllers/notesController'); // the notesController module is imported from the controllers directory. It contains the logic for handling user-related operations such as retrieving, creating, updating, and deleting notes.
const verifyJWT = require('../middleware/verifyJWT')

router.use(verifyJWT)

router.route('/') 
    .get(notesController.getAllNotes)
    .post(notesController.createNewNote)
    .patch(notesController.updateNote)
    .delete(notesController.deleteNote)

module.exports = router
