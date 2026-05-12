const { verifyToken } = require("../utils/helper");

const verifyUser = (req, res, next) => {
    try {
        console.log(req.headers.authorization);
        let token = req.cookies.token || req.headers.authorization;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }
        if (token.startsWith("Bearer ")) {
            token = token.split(" ")[1]
        }
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No token provided",
            });
        }
        const decoded = verifyToken(token);
        req.user = decoded
        next();
    } catch (e) {
        next(e);
    }
}





module.exports = {verifyUser};





















