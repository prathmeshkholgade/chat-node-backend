require("dotenv").config();
const express = require("express");
const connectToDb = require("./src/config/db");
const { initSocket } = require("./src/socket/socket");
const app = express();
const http = require("http");
const server = http.createServer(app);
const path = require("path");
const ejsMate = require("ejs-mate");
const routes = require("./src/routes/index");
const expressSession = require("express-session");
const flash = require("connect-flash");
const cookieParser = require("cookie-parser");
const { globalErrorHandler } = require("./src/utils/global_error_handler");

connectToDb();
initSocket(server);

app.use(expressSession({
    secret: process.env["SESSION_SECRET"],
    resave: false,
    saveUninitialized: true,
}));
app.use(flash());
app.use(express.urlencoded({ extended: true }))
app.use(express.json());
app.use(cookieParser());
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));
app.use(express.static(path.join(__dirname, "src", "public")));
app.engine("ejs", ejsMate);

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next()
});

app.use(routes);


app.get("/", (req, res) => {
    res.render("screens/index.ejs");
});


app.use(globalErrorHandler);

const port = process.env["PORT"] || 3000;
server.listen(port, () => {
    console.log(`server is listeing to ${port}`);
});













