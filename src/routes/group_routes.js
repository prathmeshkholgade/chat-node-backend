const express = require("express");
const { verifyUser, validateRequest } = require("../middleware/middleware");
const { wrapAsync } = require("../utils/wrap_async");
const { createGroup, createGroupAndChatChannel, getGroupMembers, addGroupMember, updateGroup } = require("../controller/group_controller");
const { groupSchema, updateGroupSchema } = require("../validations/validations");
const router = express.Router();



router.use(verifyUser);
router.post("/", validateRequest(groupSchema), wrapAsync(createGroupAndChatChannel));
router.get("/:chatId", wrapAsync(getGroupMembers));
router.post("/:chatId/:userId", wrapAsync(addGroupMember));
router.patch("/:chatId", validateRequest(updateGroupSchema), wrapAsync(updateGroup));



module.exports = router;








































































































