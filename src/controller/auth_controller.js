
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
        req.flash("error", "User already exists with this email");
        return res.redirect("/auth/signup");
    }

    const hashedPassword = await getHashedPassword(password);

    const newUser = await User.create({
        email,
        fullName,
        password: hashedPassword
    });

    const token = generateToken(newUser.id);

    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    });

    req.flash("success", "Account created successfully!");

    return res.redirect("/");
};

const loginUser = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await User.findOne({
        where: {
            email: email
        }
    });

    if (!user) {
        req.flash("error", "User not found with this email");
        return res.redirect("/auth/login");
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
        req.flash("error", "Invalid credentials");
        return res.redirect("/auth/login");
    }

    const token = generateToken(user.id);
    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    });
    req.flash("success", "Login successful!");
    return res.redirect("/");
};

const logoutUser = (req, res) => { };

module.exports = { signupUser, loginUser, logoutUser, renderSignUpScreen, renderLoginScreen }









