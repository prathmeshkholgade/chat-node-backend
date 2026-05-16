const express = require("express");
const { getUsers, createDirectChatChannel, getChatsUser, sendFiles, getChatMessages } = require("../controller/chat_controller");
const { wrapAsync } = require("../utils/wrap_async");
const { verifyUser } = require("../middleware/middleware");
const router = express.Router();

router.use(verifyUser);
router.get("/", wrapAsync(getUsers));
router.post("/direct", wrapAsync(createDirectChatChannel));
router.get("/inbox", wrapAsync(getChatsUser));
router.get("/upload", wrapAsync(sendFiles));
router.get("/:chatId", wrapAsync(getChatMessages));



module.exports = router;























