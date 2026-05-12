
const { User } = require("../models");
const ExpressError = require("../utils/express_error");
const { getHashedPassword, generateToken, comparePassword, responseHandler } = require("../utils/helper");


const renderLoginScreen = (req, res) => {
    return res.render("screens/auth/login.ejs");
}

const renderSignUpScreen = (req, res) => {
    return res.render("screens/auth/signup.ejs");
}

const signupUser = async (req, res, next) => {

    const { email, fullName, password } = req.body;

    const isExistingUser = await User.findOne({
        where: {
            email
        }
    });

    if (isExistingUser) {
        return next(
            new ExpressError("User already exists with this email", 400)
        );
    }

    const hashedPassword = await getHashedPassword(password);

    const newUser = await User.create({
        email,
        fullName,
        password: hashedPassword
    });

    const token = generateToken(newUser.id);

    return responseHandler(
        res, 200, true,
        "Account created successfully",
        {
            token,
            user: { id: newUser.id, email: newUser.email, fullName: newUser.fullName }
        }
    );



};


const loginUser = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await User.findOne({
        where: {
            email
        }
    });

    if (!user) {
        return next(
            new ExpressError("User not found with this email", 404)
        );
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
        return next(
            new ExpressError("Invalid credentials", 401)
        );
    }

    const token = generateToken(user.id);

    return responseHandler(
        res, 200, true,
        "login successfully",
        {
            token,
            user: { id: user.id, email: user.email, fullName: user.fullName }
        }
    );
};

const logoutUser = (req, res) => { };

module.exports = { signupUser, loginUser, logoutUser, renderSignUpScreen, renderLoginScreen }









