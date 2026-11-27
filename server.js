require('dotenv').config()
const express = require('express'); //express is a web application framework for Node.js that provides a set of features for building web applications and APIs
const app = express();  //the app variable is an instance of the express application, which is used to define routes, middleware, and other application settings
const errorHandler = require('./middleware/errorHandler'); //the errorHandler middleware is imported from the errorHandler.js file in the middleware directory. It is responsible for handling errors that occur during the processing of requests in the application
const cookieParser = require('cookie-parser'); //the cookie-parser middleware is imported from the cookie-parser module. It is responsible for parsing cookies attached to the client request object, allowing the server to access and manipulate cookie data
const cors = require('cors'); //the cors middleware is imported from the cors module. It is responsible for enabling Cross-Origin Resource Sharing (CORS) in the application, allowing resources to be requested from a different domain than the one serving the application
const corsOptions = require('./config/corsOptions'); //the corsOptions configuration is imported from the corsOptions.js file in the config directory. It defines the allowed origins and other settings for handling CORS requests in the application
const connectDB = require('./config/dbConn'); //the connectDB function is imported from the dbConn.js file in the config directory. It is responsible for establishing a connection to the database using the connection string defined in the .env file
const mongoose = require('mongoose'); //the mongoose module is imported to interact with the MongoDB database. It provides a schema-based solution to model application data and includes built-in type casting, validation, query building, and business logic hooks
const {logger,logEvents} = require('./middleware/logger'); //the logEvents middleware is imported from the logEvents.js file in the middleware directory. It is responsible for logging events and errors that occur during the processing of requests in the application 
const path = require('path'); //the path module provides utilities for working with file and directory paths
// CRA also reads PORT from .env. Keep the API on its own port so it cannot
// collide with the React development server (which normally uses 3000).
const PORT = process.env.API_PORT || 3500;


console.log(process.env.NODE_ENV); //the current environment mode (e.g., development, production) is logged to the console using the NODE_ENV environment variable. This can be useful for debugging and ensuring that the application is running in the expected environment.  


app.use(logger); //the logger middleware is added to the application using the app.use() method. This means that the logger function will be executed for every incoming request to the server, allowing it to log information about each request before passing control to the next middleware or route handler.

// In development, React proxies API requests through port 3000, so the browser
// sees same-origin requests and Express does not need CORS headers. Keep CORS
// enabled for production clients that call the API from another origin.
if (process.env.NODE_ENV === 'production') app.use(cors(corsOptions))

app.use(express.json()) //the app receives and parses the json data

app.use(cookieParser()); //the cookie-parser middleware is added to the application using the app.use() method. This means that the cookieParser function will be executed for every incoming request to the server, allowing it to parse cookies attached to the client request object and make them available for use in subsequent middleware or route handlers.

app.use('/auth', require('./routes/authRoutes'))
app.use('/users', require ('./routes/userRoutes'))
app.use('/notes', require('./routes/noteRoutes'))
app.use('/public', require('./routes/publicRoutes'))
app.use('/repairs', require('./routes/repairRoutes'))
app.use('/services', require('./routes/serviceRoutes'))
app.use('/inventory', require('./routes/inventoryRoutes'))
app.use('/reviews', require('./routes/reviewRoutes'))
app.use('/invoices', require('./routes/invoiceRoutes'))
app.use('/notifications', require('./routes/notificationRoutes'))
app.use('/dashboard', require('./routes/dashboardRoutes'))
app.use('/settings/business', require('./routes/businessRoutes'))
app.use('/', require('./routes/root'))

// Serve built React assets in production; CRA serves the client in development.
const clientDirectory = process.env.NODE_ENV === 'production' ? 'build' : 'public'
app.use(express.static(path.join(__dirname, clientDirectory), { index: false }))

if (process.env.NODE_ENV === 'production') {
    app.get(/^(?!\/(auth|users|notes)(\/|$)).*/, (req, res, next) => {
        if (!req.accepts('html')) return next()
        res.sendFile(path.join(__dirname, 'build', 'index.html'), err => {
            if (err) next()
        })
    })
}

app.all('*splat', (req, res) => { //the * route is a catch-all route that matches any HTTP method and any path that has not been matched by previous routes. It is used to handle requests for resources that do not exist on the server, such as when a user tries to access a page that has been deleted or moved. The route sends a 404 status code and an error message to the client, indicating that the requested resource could not be found. The meaning of the acronym "splat" is that it is a wildcard character that matches any number of characters in the URL path. It is often used in routing to capture all remaining parts of a URL after a certain point, allowing for more flexible and dynamic routing.
    res.status(404)
    if (req.accepts('html')) { //the accepts() method is used to check the Accept header of the incoming request and determine what type of response the client is willing to accept. In this case, it checks if the client accepts HTML responses. If the client does accept HTML, the server sends a 404 status code and an HTML file (404.html) as the response. The path.join() method is used to construct the file path to the 404.html file, which is located in the views directory.
        res.sendFile(path.join(__dirname, 'views', '404.html'))
    } else if (req.accepts('json')) {
        res.json({ error: '404 Not Found' })
    } else {
        res.type('txt').send('404 Not Found')
    }
});

app.use(errorHandler); //the errorHandler middleware is added to the application using the app.use() method. This means that the errorHandler function will be executed for any errors that occur during the processing of requests in the application.

mongoose.connection.on('error', err => {
    console.error(`MongoDB connection error (${err.code || err.name}).`)
    logEvents(`${err.name}\t${err.code || 'unknown'}`, 'mongoErrLog.log')
})

const startServer = async () => {
    try {
        await connectDB()
        console.log('Connected to MongoDB')
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
    } catch (err) {
        const safeDetail = value => String(value || '')
            .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, '[MongoDB URI redacted]')
            .replace(/(password|passwd|pwd)=([^&\s]+)/gi, '$1=[redacted]')
        console.error(`MongoDB connection failed (${err.code || err.name}): ${safeDetail(err.message) || 'No additional error detail.'}`)
        const serverErrors = err.reason?.servers
        if (serverErrors instanceof Map) {
            for (const server of serverErrors.values()) {
                const cause = server.error
                if (cause) console.error(`MongoDB server selection detail (${cause.code || cause.name}): ${safeDetail(cause.message)}`)
            }
        }
        console.error('Check that the Atlas cluster is running, the current public IP is allowed, and the database user credentials are correct.')
        await mongoose.disconnect().catch(() => {})
        process.exitCode = 1
    }
}

startServer()

