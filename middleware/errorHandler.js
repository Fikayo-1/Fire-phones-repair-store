const { logEvents } = require('./logger'); //the logEvents function is imported from the logger.js file in the middleware directory. It is responsible for logging events to a specified log file.

const errorHandler = (err, req, res, next) => { //the errorHandler function is a middleware function that takes four parameters: err, req, res, and next. It is responsible for handling errors that occur during the processing of requests in the application.
    logEvents(`${err.name}: ${err.message}\t${req.method}\t${req.url}\t
        ${req.headers.origin}`, 'errLog.log') //the logEvents() function is called with a formatted string containing the name and message of the error. The log entries are written to a file named errLog.log.
    console.error(err.stack) //the console.error() statement logs the stack trace of the error to the console. This provides detailed information about where the error occurred in the code, which can be useful for debugging.

    const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500 //the status variable is set to the current response status code if it exists and is not equal to 200 (indicating a successful response). If the status code is not set or is equal to 200, it defaults to 500, which represents an internal server error.
    
    res.status(status) //the response status code is set to the value of the status variable using the res.status() method. This allows the server to communicate the nature of the error to the client.
    res.json({ message: err.message }) //the response is sent as a JSON object containing the error message. This allows the client to receive information about the error in a structured format, which can be useful for debugging and displaying error messages to users.
}

module.exports = errorHandler //the errorHandler function is exported as a module, allowing it to be imported and used in other files within the application. This enables centralized error handling for the entire application, making it easier to manage and maintain.

