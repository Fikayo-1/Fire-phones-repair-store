const jwt = require('jsonwebtoken')

const verifyJWT = (req, res, next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    const token = authHeader.split(' ')[1]

    jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET,
        (err, decoded) => {
            if (err) return res.status(403).json({ message: 'Forbidden' })
            const userInfo = decoded?.UserInfo
            if (!userInfo?.username || !Array.isArray(userInfo.roles)) {
                return res.status(403).json({ message: 'Forbidden' })
            }
            req.user = userInfo.username
            req.roles = userInfo.roles
            next()
        }
    )
}

module.exports = verifyJWT 
