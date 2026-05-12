
const { User, Chat, ChatMember, sequelize } = require("../models");
const chatmember = require("../models/chatmember");
const ExpressError = require("../utils/express_error");
const { responseHandler } = require("../utils/helper");


const getUsers = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const { count, rows: allUsers } = await User.findAndCountAll({
        offset: (page - 1) * limit,
        limit: limit,
        attributes: {
            exclude: ["password", "createdAt", "updatedAt"]
        }
    }
    );
    const totalPages = Math.ceil(count / limit);
    return responseHandler(res, 200, true,
        "success",
        { allUsers, totalUser: count, totalPages: totalPages });
}


const createDirectChatChannel = async (req, res, next) => {
    const targetedUserId = req.body.id;
    const myId = req.user.userId;

    const existing = await ChatMember.findOne({
        where: {
            userId: myId
        },
        include: {
            model: Chat,
            where: { type: "direct" },
            required: true,
            include: {
                model: ChatMember,
                where: {
                    userId: targetedUserId
                }
            }
        }

    })

    if (existing) {
        return responseHandler(res, 200, true, "already exist chat", { chatId: existing.chatId, isNew: false });
    }

    const result = await sequelize.transaction(async (t) => {
        const chat = await Chat.create({ type: "direct" }, { transaction: t });
        await ChatMember.bulkCreate([
            { chatId: chat.id, userId: myId, role: "member" },
            { chatId: chat.id, userId: targetedUserId, role: "member" }
        ], { transaction: t });
        return chat
    });
    return responseHandler(res, 200, true, "already exist chat", { chatId: result.chatId, isNew: true });
}

module.exports = { getUsers, createDirectChatChannel }






























