const express = require("express");
const path = require("path");
const ejsMate = require("ejs-mate");
const expressSession = require("express-session");
const flash = require("connect-flash");
const cookieParser = require("cookie-parser");

const connectToDb = require("./config/db");
const routes = require("./routes");
const { globalErrorHandler } = require("./utils/global_error_handler");

const app = express();

connectToDb();

app.use(
    expressSession({
        secret: process.env["SESSION_SECRET"],
        resave: false,
        saveUninitialized: true,
    })
);

app.use(flash());

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "public")));

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

app.use(routes);

app.use(globalErrorHandler);

module.exports = app;s