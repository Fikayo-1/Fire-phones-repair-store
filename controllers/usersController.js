const mongoose = require('mongoose')    
const User = require('../models/User')
const Note = require('../models/Note')
const Repair = require('../models/Repair')
const allowedRoles = new Set(['Employee', 'Manager', 'Admin'])
const isAdmin = req => req.roles?.includes('Admin')
const asyncHandler = require('express-async-handler') // the express-async-handler module is imported to handle asynchronous route handlers and middleware in Express.js. It allows for easier error handling by automatically catching any errors that occur in asynchronous functions and passing them to the next error-handling middleware.
const bcrypt = require('bcrypt') // the bcrypt module is imported to handle password hashing and comparison. It provides a secure way to store and verify passwords by applying a one-way hashing algorithm, making it difficult for attackers to retrieve the original password even if they gain access to the hashed value.

//@desc Get all users
// @route GET /users
// @access Private
const getAllUsers = asyncHandler(async (req, res) => {
    const users = await User.find({ isDemo: { $ne: true } }).select('-password').lean() // Demo access is a portfolio viewer, not part of the managed staff roster.
    if (!users?.length) { // the optional chaining operator (?.) is used to check if the users array exists and has a length property. If the users array is null or undefined, the condition will evaluate to true, indicating that no users were found in the database.
        return res.status(400).json({ message: 'No users found' }) // if no users are found, a 400 Bad Request response is sent back to the client with a JSON object containing an error message.
    }
    res.json(users) // if users are found, a JSON response is sent back to the client containing the array of user objects.
})
//@desc Create new users
// @route POST /users
// @access Private
const createNewUser = asyncHandler(async (req, res) => {
    const { username, password, roles } = req.body

    // Confirm data
    if (
        !username ||
        !password ||
        !Array.isArray(roles) ||
        !roles.length ||
        roles.some(role => typeof role !== 'string' || !role.trim())// the condition checks if any of the required fields (username, password, roles) are missing or invalid. It verifies that the username and password are provided, that roles is an array with at least one element, and that each role in the array is a non-empty string. The some() method is used to iterate over the roles array and check if any role is not a string or is an empty string after trimming whitespace.
    ) {
        return res.status(400).json({ message: 'All fields are required' })
    }

    if (!/^[A-Za-z]{3,20}$/.test(username) || Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72 || roles.some(role => !allowedRoles.has(role))) {
        return res.status(400).json({ message: 'Use a 3–20 letter username, a 12–72 byte password, and valid roles' })
    }
    if (!isAdmin(req) && roles.includes('Admin')) {
        return res.status(403).json({ message: 'Only an Admin can create another Admin' })
    }

    // Check for duplicate username
    const duplicate = await User.findOne({ username }).lean().exec()
    if (duplicate) {
        return res.status(409).json({ message: 'Username already exists' }) // if a duplicate user with the same username is found, a 409 Conflict response is sent back to the client with a JSON object containing an error message.
    }

    // Hash password
    const hashedPwd = await bcrypt.hash(password, 12)

    // Create and store new user
    const user = await User.create({ username, password: hashedPwd, roles })

    if (user) {
        res.status(201).json({ message: `New user ${username} created successfully` })
    } else {
        res.status(400).json({ message: 'Invalid user data received' })
    }
})

// @desc Update a user
// @route PATCH /users
// @access Private
const updateUser = asyncHandler(async (req, res) => {
    const { id, username, roles, active, password } = req.body

    // Confirm data 
    if (!id || !username || !Array.isArray(roles) || !roles.length || typeof active !== 'boolean') {
        return res.status(400).json({ message: 'All fields except password are required' })
    }

    // Does the user exist to update?
    const user = await User.findById(id).exec()

    if (!user) {
        return res.status(400).json({ message: 'User not found' })
    }

    if (!/^[A-Za-z]{3,20}$/.test(username) || !roles.every(role => allowedRoles.has(role)) || (password && (Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72))) {
        return res.status(400).json({ message: 'Use a 3–20 letter username, valid roles, and a 12–72 byte password' })
    }
    if (!isAdmin(req) && (user.roles.includes('Admin') || roles.includes('Admin'))) {
        return res.status(403).json({ message: 'Only an Admin can change Admin accounts or roles' })
    }

    // Check for duplicate 
    const duplicate = await User.findOne({ username }).lean().exec()

    // Allow updates to the original user 
    if (duplicate && duplicate?._id.toString() !== id) {
        return res.status(409).json({ message: 'Duplicate username' })
    }

    user.username = username
    user.roles = roles
    user.active = active

    if (password) {
        // Hash password 
        user.password = await bcrypt.hash(password, 12)
    }

    const updatedUser = await user.save()

    res.json({ message: `${updatedUser.username} updated` })
})

// @desc Delete a user
// @route DELETE /users
// @access Private
const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.body

    // Confirm data
    if (!id) {
        return res.status(400).json({ message: 'User ID Required' })
    }

    // Does the user still have assigned notes?
    const note = await Note.findOne({ user: id }).lean().exec()
    if (note) {
        return res.status(400).json({ message: 'User has assigned notes' })
    }

    const assignedRepair = await Repair.findOne({ assignedTo: id }).select('_id').lean().exec()
    if (assignedRepair) return res.status(400).json({ message: 'Reassign this team member’s repairs before deleting the account.' })

    // Does the user exist to delete?
    const user = await User.findById(id).exec()

    if (!user) {
        return res.status(400).json({ message: 'User not found' })
    }

    if (!isAdmin(req) && user.roles.includes('Admin')) {
        return res.status(403).json({ message: 'Only an Admin can delete an Admin account' })
    }

    const result = await user.deleteOne()

    const reply = `Username ${result.username} with ID ${result._id} deleted`

    res.json(reply)
})

module.exports = {
    getAllUsers,
    createNewUser,
    updateUser,
    deleteUser
}
