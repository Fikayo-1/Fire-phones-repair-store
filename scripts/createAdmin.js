require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const User = require('../models/User')

const createInitialAdmin = async () => {
    const { DATABASE_URI, FIREPHONES_ADMIN_USERNAME, FIREPHONES_ADMIN_PASSWORD, FIREPHONES_BOOTSTRAP_CONFIRM } = process.env
    const username = FIREPHONES_ADMIN_USERNAME?.trim()
    const password = FIREPHONES_ADMIN_PASSWORD

    if (!DATABASE_URI) throw new Error('DATABASE_URI is required in .env')
    if (!username || !/^[A-Za-z]{3,20}$/.test(username)) {
        throw new Error('Set FIREPHONES_ADMIN_USERNAME to 3–20 letters in .env')
    }
    if (!password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new Error('Set FIREPHONES_ADMIN_PASSWORD to 12–72 bytes in .env')
    }
    if (FIREPHONES_BOOTSTRAP_CONFIRM !== 'I_OWN_THIS_DATABASE') {
        throw new Error('After checking DATABASE_URI points to a database you own, set FIREPHONES_BOOTSTRAP_CONFIRM=I_OWN_THIS_DATABASE')
    }

    await mongoose.connect(DATABASE_URI)
    const existingUser = await User.exists({})
    if (existingUser) {
        throw new Error('This database already has a user. Bootstrap only runs on an empty database.')
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    await User.create({ username, password: hashedPassword, roles: ['Admin'], active: true })
    console.log(`Initial Admin account created for ${username}. Remove the temporary bootstrap variables from .env.`)
}

createInitialAdmin()
    .catch(error => {
        console.error(error.message)
        process.exitCode = 1
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
    })
