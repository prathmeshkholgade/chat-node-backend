const { verifyToken } = require("../utils/helper");



const verifyUser = (req, res, next) => {
    try {
        let token = req.headers.authorization;
        console.log(`token ${token}`);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }
        if (token.startsWith("Bearer ")) {
            token = token.split(" ")[1]
        }

        console.log(token);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }

        const decoded = verifyToken(token);
        req.user = decoded
        next()
    } catch (e) {
        next(e)
    }
}


const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, {
            abortEarly: true, // only first error
            allowUnknown: false
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }
        next();
    }
}


module.exports = { verifyUser, validateRequest };





















