const express = require("express");
const { getUsers } = require("../controller/chat_controller");
const { wrapAsync } = require("../utils/wrap_async");
const { verifyUser } = require("../middleware/middleware");


const router = express.Router();

// router.use(verifyUser());
router.get("/", wrapAsync(getUsers));







module.exports = router;



















