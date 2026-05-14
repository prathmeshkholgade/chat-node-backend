const express = require("express");
const { signupUser, loginUser, renderLoginScreen, renderSignUpScreen } = require("../controller/auth_controller");
const { wrapAsync } = require("../utils/wrap_async");
const { validateRequest } = require("../middleware/middleware");
const { signUpSchema, baseUserSchema, loginSchema } = require("../validations/validations");
const router = express.Router();


router.get("/login", renderLoginScreen);
router.get("/signup", renderSignUpScreen);

router.post("/signup", validateRequest(signUpSchema), wrapAsync(signupUser));
router.post("/login", validateRequest(loginSchema), wrapAsync(loginUser));

module.exports = router;






module.exports = router;
