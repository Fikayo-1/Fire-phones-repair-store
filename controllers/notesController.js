const mongoose = require('mongoose')
const User = require('../models/User')
const Note = require('../models/Note')
const canManageAllNotes = req => req.roles?.some(role => ['Manager', 'Admin'].includes(role))
const getRequestUser = req => User.findOne({ username: req.user }).select('_id').lean().exec()
const asyncHandler = require('express-async-handler') // the express-async-handler module is imported to handle asynchronous route handlers and middleware in Express.js. It allows for easier error handling by automatically catching any errors that occur in asynchronous functions and passing them to the next error-handling middleware.


//@desc Get all notes
// @route GET /notes
// @access Private
const getAllNotes = asyncHandler(async (req, res) => {
    const managerAccess = canManageAllNotes(req)
    const requestUser = managerAccess ? null : await getRequestUser(req)
    if (!managerAccess && !requestUser) return res.status(401).json({ message: 'Unauthorized' })
    const notes = await Note.find(managerAccess ? {} : { user: requestUser._id }).lean()
    if (!notes.length) return res.json([])

    const notesWithUser = await Promise.all(notes.map(async (note) => {
        const user = await User.findById(note.user).lean().exec()
        return { ...note, username: user?.username } //
    }))

  

    res.json(notesWithUser)
})
//@desc Create new notes
// @route POST /notes
// @access Private
const createNewNote = asyncHandler(async (req, res) => {
    const { user, title, text } = req.body

    // Confirm data
    if (
        !user ||
        !title ||
        !text ) {
        return res.status(400).json({ message: 'All fields are required' })
    }

    if (!mongoose.isValidObjectId(user)) {
        return res.status(400).json({ message: 'Invalid user ID' })
    }

    if (!canManageAllNotes(req)) {
        const requestUser = await getRequestUser(req)
        if (!requestUser || requestUser._id.toString() !== user) {
            return res.status(403).json({ message: 'You can only create notes for your own account' })
        }
    }

    const userData = await User.findById(user).exec() // the User model is used to find a user document in the database by its id. The findById() method returns the user document if found, or null if not found. Here exec() is called to execute the query and return a Mongoose document instead of a plain JavaScript object. This allows for further manipulation of the user document, such as updating its properties and saving it back to the database.
    if (!userData) {
        return res.status(400).json({ message: 'Assigned user not found' })
    }
    // Check for duplicate titles
    const duplicate = await Note.findOne({ title }).lean().exec()
    if (duplicate) {
        return res.status(409).json({ message: 'Title already exists' }) 
    }


    // Create and store new note
    const note = await Note.create({ user, title, text})

    if (note) {
        res.status(201).json({ message: `New note ${title} created successfully` })
    } else {
        res.status(400).json({ message: 'Invalid note data received' })
    }
})

//@desc Update notes
// @route PATCH /notes
// @access Private
const updateNote = asyncHandler(async (req, res) => {
    const { id, user, title, text, completed } = req.body // the request body is destructured to extract the id, user, title, and text properties. These values are expected to be sent in the request payload when updating a note.

    //Confirm data
    if (!id || !user || !title || !text || typeof completed !== 'boolean') { // the condition checks if any of the required fields (id, user, title, text) are missing, and that completed is a boolean. !completed would wrongly reject completed: false (an OPEN note).
        return res.status(400).json({ message: 'All fields are required' })
    }

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(user)) { // isValidObjectId() only checks one value, so each ID is checked separately
        return res.status(400).json({ message: 'Invalid note ID or User' })
    }
    

    const note = await Note.findById(id).exec() // the Note model is used to find a note document in the database by its id. The findById() method returns the note document if found, or null if not found. Here lean() method is not used because the response needs to be saved to the database. But exec() is called to execute the query and return a Mongoose document instead of a plain JavaScript object. This allows for further manipulation of the note document, such as updating its properties and saving it back to the database.

    if (!note) {
        return res.status(400).json({ message: 'Note not found' }) // if the note is not found, a 400 Bad Request response is sent back to the client with a JSON object containing an error message.
    }

    if (!canManageAllNotes(req)) {
        const requestUser = await getRequestUser(req)
        if (!requestUser || note.user.toString() !== requestUser._id.toString() || user !== requestUser._id.toString()) {
            return res.status(403).json({ message: "You can only update your own notes" })
        }
    }

    const userData = await User.findById(user).exec() // the User model is used to find a user document in the database by its id. The findById() method returns the user document if found, or null if not found. Here exec() is called to execute the query and return a Mongoose document instead of a plain JavaScript object. This allows for further manipulation of the user document, such as updating its properties and saving it back to the database.
    if (!userData) {
        return res.status(400).json({ message: 'Assigned user not found' })
    }

    // Check for duplicate
    const duplicate = await Note.findOne({ title }).lean().exec() // the Note model is used to find a note document in the database by its title. The findOne() method returns the note document if found, or null if not found. The lean() method is called to return a plain JavaScript object instead of a Mongoose document. The lean() method is used here to improve performance since we only need to check for the existence of a duplicate note and do not need to modify it.

    //Allow updates to the original note
    if (duplicate && duplicate?._id.toString() !== id) { // the condition checks if a duplicate note with the same title exists and if its id is different from the id of the note being updated. The optional chaining operator (?.) is used to safely access the _id property of the duplicate note.
        return res.status(409).json({ message: 'Duplicate note title' }) // if a duplicate note is found, a 409 Conflict response is sent back to the client with a JSON object containing an error message.
    }

    note.user = user // the assigned employee of the note document is updated with the new value provided in the request body.
    note.title = title // the title of the note document is updated with the new value provided in the request body.
    note.text = text // the content of the note document is updated with the new value provided in the request body.
    note.completed = completed // the completed status of the note document is updated with the new value provided in the request body.

    if (!note.isModified()) {
        return res.json({ message: 'No changes made in the note' })
    }

    const updatedNote = await note.save() // the updated note document is saved to the database using the save() method. This persists the changes made to the note document.
    res.json({ message: `${updatedNote.title} updated` }) // a JSON response is sent back to the client containing a success message with the updated note title.
})

//@desc Delete a note
// @route DELETE /notes
// @access Private
const deleteNote = asyncHandler(async (req, res) => {
    const { id } = req.body // the request body is destructured to extract the id property. This value is expected to be sent in the request payload when deleting a note.

    if (!id) return res.status(400).json({ message: 'Note ID required' }) // the condition checks if the id property is missing in the request body. If it is missing, a 400 Bad Request response is sent back to the client with a JSON object containing an error message.

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid note ID' })
    }

    const note = await Note.findById(id).exec() // the Note model is used to find a note document in the database by its id. The findById() method returns the note document if found, or null if not found.
    if (!note) {
        return res.status(400).json({ message: 'Note not found' }) // if the note is not found, a 400 Bad Request response is sent back to the client with a JSON object containing an error message.
    }

    if (!canManageAllNotes(req)) {
        const requestUser = await getRequestUser(req)
        if (!requestUser || note.user.toString() !== requestUser._id.toString()) {
            return res.status(403).json({ message: "You can only delete your own notes" })
        }
    }

    await note.deleteOne()

    const reply = `Note ${note.title} with ticket ${note.ticket} deleted` // a success message is constructed using the title and ticket of the deleted note document.
    res.json(reply) // a JSON response is sent back to the client containing the success message about the deleted note.

})

module.exports = {
    getAllNotes,
    createNewNote,
    updateNote,
    deleteNote
}
