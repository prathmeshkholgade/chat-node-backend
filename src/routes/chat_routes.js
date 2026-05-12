const express = require("express");
const { getUsers, createDirectChatChannel } = require("../controller/chat_controller");
const { wrapAsync } = require("../utils/wrap_async");
const { verifyUser } = require("../middleware/middleware");
const router = express.Router();

router.use(verifyUser);
router.get("/", wrapAsync(getUsers));
router.post("/direct", wrapAsync(createDirectChatChannel));




module.exports = router;



















