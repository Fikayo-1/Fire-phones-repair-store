const allowedOrigins = require('./allowedOrigins');

const corsOptions = {
    origin: (origin, callback) => { //the origin property is a function that takes two parameters: origin and callback. It is responsible for determining whether the incoming request's origin is allowed to access the server's resources.
        if (allowedOrigins.indexOf(origin) !== -1 || !origin) { //the if statement checks if the origin of the incoming request is present in the allowedOrigins array or if the origin is not provided (e.g., for same-origin requests). If either condition is true, it means the request is allowed.
            callback(null, true) //the callback function is called with null as the first argument (indicating no error) and true as the second argument (indicating that the request is allowed). This allows the request to proceed and access the server's resources.
        } else {
            callback(new Error('Not allowed by CORS'), false)
        }
    },
    credentials: true, //the credentials property is set to true, which allows the server to accept requests that include credentials (e.g., cookies, authorization headers) from the client. This is important for scenarios where the client needs to send authentication information along with the request.
    optionsSuccessStatus: 200 //the optionsSuccessStatus property is set to 200, which specifies the status code that should be sent in response to successful preflight requests (HTTP OPTIONS requests). This is necessary because some legacy browsers (e.g., IE11) may not handle the default status code of 204 correctly, so setting it to 200 ensures compatibility.
};

module.exports = corsOptions;