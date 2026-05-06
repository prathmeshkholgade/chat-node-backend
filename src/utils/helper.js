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


const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET)

const comparePassword = async(password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}

module.exports = { generateToken, getHashedPassword, verifyToken, comparePassword };








