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

const addGroupMember = async (req, res, next) => {
    const { chatId, userId } = req.params;

    const chat = await Chat.findOne({
        where: {
            id: chatId
        }
    });

    if (!chat) {
        return next(new ExpressError("chat not found", 404));
    }

    if (chat.type !== "group") {
        return next(new ExpressError("chat is not a group", 400));
    }

    const isChatMember = await ChatMember.findOne({
        where: {
            chatId: chatId,
            userId: req.user.userId
        }
    });

    if (!isChatMember) {
        return next(new ExpressError("you are not member of this chat", 403));
    }

    const isAdmin = await ChatMember.findOne({
        where: {
            userId: req.user.userId,
            chatId: chatId,
            role: "admin"
        }
    });

    if (!isAdmin) {
        return next(new ExpressError("only admin can perform this operation", 403));
    }

    const isAlreadyMember = await ChatMember.findOne({
        where: {
            chatId: chatId,
            userId: userId
        }
    });

    if (isAlreadyMember) {
        return next(new ExpressError("user is already member of this group", 400));
    }

    const member = await ChatMember.create({
        chatId: chatId,
        role: "member",
        userId: userId
    });

    return responseHandler(
        res,
        200,
        true,
        "group member added successfully",
        { member }
    );
};

const updateGroup = async (req, res, next) => {
    const { chatId } = req.params;
    const { name, description, image } = req.body;

    const chat = await Chat.findOne({
        where: {
            id: chatId
        }
    });

    if (!chat) {
        return next(new ExpressError("chat not found", 404));
    }

    if (chat.type !== "group") {
        return next(new ExpressError("chat is not a group", 400));
    }

    const isMember = await ChatMember.findOne({
        where: {
            chatId: chatId,
            userId: req.user.userId
        }
    });

    if (!isMember) {
        return next(new ExpressError("you are not member of this group", 403));
    }

    // verify admin
    const isAdmin = await ChatMember.findOne({
        where: {
            chatId: chatId,
            userId: req.user.userId,
            role: "admin"
        }
    });

    if (!isAdmin) {
        return next(new ExpressError("only admin can update group", 403));
    }

    const group = await Group.findOne({
        where: {
            chatId: chatId
        }
    });

    if (!group) {
        return next(new ExpressError("group details not found", 404));
    }

    if (name) {
        group.name = name;
    }

    if (description) {
        group.description = description;
    }

    if (image) {
        group.image = image;
    }

    await group.save();

    return responseHandler(
        res,
        200,
        true,
        "group updated successfully",
        {
            group
        }
    );
};

module.exports = { createGroupAndChatChannel, getGroupMembers, addGroupMember, updateGroup }













