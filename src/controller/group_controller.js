const { sequelize, Chat, Group, ChatMember, User } = require("../models");
const ExpressError = require("../utils/express_error");
const { responseHandler } = require("../utils/helper");





const createGroupAndChatChannel = async (req, res, next) => {
    const { name, description, image, memberIds } = req.body;
    const myId = req.user.userId;


    const result = await sequelize.transaction(async (t) => {

        const chat = await Chat.create({ type: "group" }, { transaction: t })

        const group = await Group.create({
            chatId: chat.id,
            name: name,
            description: description,
            image: image,
            createdBy: myId,
        }, { transaction: t });


        const allMembers = [...new Set([myId, ...memberIds])];
        await ChatMember.bulkCreate(
            allMembers.map((userId) => ({
                chatId: chat.id,
                userId,
                role: userId === myId ? "admin" : "member"
            })),
            { transaction: t }
        );

        return { chat, group }

    });



    return responseHandler(res, 200, true, "group created successfully", { result });

}


const getGroupMembers = async (req, res, next) => {
    const { chatId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const { userId: myId } = req.user;


    const isMember = await ChatMember.findOne({
        where: {
            chatId: chatId,
            userId: myId
        }
    });

    if (!isMember) {
        return next(new ExpressError("Not a member of this chat", 400))
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await ChatMember.findAndCountAll({
        where: { chatId },
        attributes: ["userId", "role", "joinedAt"],
        limit: parseInt(limit),
        offset,
        include: [{
            model: User,
            attributes: ["id", "fullName", "email", "image"]
        }]
    });

    return responseHandler(res, 200, true, "group memeber fetched successfully", {
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / parseInt(limit)),
        members: rows
    });


}

module.exports = { createGroupAndChatChannel, getGroupMembers }












