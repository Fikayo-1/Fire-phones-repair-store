const express = require('express');
const router = express.Router(); //the router variable is an instance of the express router, which is used to define routes for the application
const path = require('path');
const fs = require('fs')

// for getting the index.html file
router.get(/^\/$|\/index(\.html)?/, (req, res) => { 
    if (process.env.NODE_ENV !== 'production') {
        return res.json({
            service: 'Fire Phones API',
            status: 'running',
            frontend: 'http://localhost:3000'
        })
    }
    const clientIndex = path.join(__dirname, '..', 'build', 'index.html')
    if (fs.existsSync(clientIndex)) return res.sendFile(clientIndex)
    res.status(503).type('text').send('The Fire Phones frontend has not been built. Run npm run build first.')
});

module.exports = router; //the router is exported as a module so that it can be used in other parts of the application, such as in the server.js file where it is imported and used as middleware
