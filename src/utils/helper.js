const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const generateToken = (userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET);
    return token;
}

const getHashedPassword = async (password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    return hashedPassword;
}


const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}

const responseHandler = (res, status, success = true, message = "success", data = null,) => {
    const response = { status, success, message };
    if (data) response.data = data;
    return res.status(status).json(response);
}

function socketResponse(success = true, message, data = null) {
    const response = {
        success,
        message,
        data,
    };
    return response;
}


module.exports = { generateToken, getHashedPassword, verifyToken, comparePassword, responseHandler, socketResponse };








