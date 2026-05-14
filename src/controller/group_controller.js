const { sequelize, Chat, Group, ChatMember } = require("../models");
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

module.exports = { createGroupAndChatChannel }