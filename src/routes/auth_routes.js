const express = require("express");
const { signupUser, loginUser, renderLoginScreen, renderSignUpScreen } = require("../controller/auth_controller");
const { wrapAsync } = require("../utils/wrap_async");
const router = express.Router();


router.get("/login", renderLoginScreen);
router.get("/signup", renderSignUpScreen);

router.post("/signup", wrapAsync(signupUser));
router.post("/login", wrapAsync(loginUser));

module.exports = router;






module.exports = router;
