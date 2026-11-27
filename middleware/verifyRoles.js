const verifyRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.roles?.some(role => allowedRoles.includes(role))) {
        return res.status(403).json({ message: 'Forbidden' })
    }

    next()
}

module.exports = verifyRoles
