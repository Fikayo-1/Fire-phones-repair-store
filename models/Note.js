const mongoose = require('mongoose')
const AutoIncrement = require('mongoose-sequence')(mongoose) // for auto incrementing the note id

const noteSchema = new mongoose.Schema( // storing the note data in the database
    { 
    isDemo: { type: Boolean, default: false, index: true },
    user: { // the user who created the note
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', // the ref option is used to establish a reference to the User model, allowing for population of user data when querying notes.
    },
    title: { // the title of the note
        type: String,
        required: true,
    },
    text: { // the text of the note
        type: String,
        required: true,
    },
    completed: { // whether the note is completed
        type: Boolean,
        default: false,
    },
},
{    timestamps: true,}
)   

noteSchema.plugin(AutoIncrement, { // the AutoIncrement plugin is applied to the noteSchema to automatically increment the ticket field for each new note document created. The plugin is configured with the following options:
    inc_field: 'ticket',
    id: 'ticketNums',
    start_seq: 500
})

module.exports = mongoose.model('Note', noteSchema)
