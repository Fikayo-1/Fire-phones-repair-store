const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({ // storing the user data in the database
    username: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    roles: {
        type: [String],
        default: ['Employee'],
    },
    active: {
        type: Boolean,
        default: true,
    },
    isDemo: {
        type: Boolean,
        default: false,
    },
})

module.exports = mongoose.model('User', userSchema)
