const allowedOrigins = [
    'http://localhost:3000', //where the react app is running
    'https://www.yourdomain.com',
    'https://yourdomain.com',
    process.env.APP_BASE_URL
].filter(Boolean);

module.exports = allowedOrigins;