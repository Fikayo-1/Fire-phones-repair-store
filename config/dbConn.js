const mongoose = require('mongoose')

const connectDB = async () => { //the function to connect to the database
    const uri = process.env.DATABASE_URI
    if (!uri) throw new Error('DATABASE_URI is not configured')
    return mongoose.connect(uri)
}

module.exports = connectDB
