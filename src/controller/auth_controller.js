
const { User } = require("../models");
const ExpressError = require("../utils/express_error");
const { getHashedPassword, generateToken, comparePassword } = require("../utils/helper");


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
            email: email
        }
    });

    if (isExistingUser) {
        return next(new ExpressError("User already exist with this email", 404));
    }

    const hashedPassword = await getHashedPassword(password);

    const newUser = await User.create({
        email,
        fullName,
        password: hashedPassword
    });

    const token = generateToken(newUser.id);

    res.json({
        message: "signup successfully",
        status: 200,
        newUser
    });

};

const loginUser = async (req, res, next) => {
    const { email, password } = req.body;
    console.log(email);
    const user = await User.findOne({
        where: {
            email: email
        }
    });

    if (!user) {
        return next(new ExpressError("user not found with this email", 404));
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
        return next(new ExpressError("invalid credentials", 401));
    }
    const token = generateToken(user.id);

    return res.json({
        message: "login successfully",
        status: 200,
        token,
        user: {
            email: user.email
        }
    });
};

const logoutUser = (req, res) => { };


module.exports = { signupUser, loginUser, logoutUser, renderSignUpScreen, renderLoginScreen }
