const express = require("express");
const router = express.Router();
const authRoutes = require("./auth_routes");
const chatsRoutes = require("./chat_routes");


router.use("/auth", authRoutes);
router.use("/chat", chatsRoutes);




module.exports = router;








