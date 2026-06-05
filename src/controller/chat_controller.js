
const { required } = require("joi");
const { User, Chat, ChatMember, sequelize, Group, Message } = require("../models");
const chatmember = require("../models/chatmember");
const ExpressError = require("../utils/express_error");
const { responseHandler } = require("../utils/helper");
const { Op, where } = require("sequelize");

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
    const { userId: targetedUserId } = req.body;
    const myId = req.user.userId;

    if (!targetedUserId) {
        return next(new ExpressError("targeted user id is required", 400));
    }

    if (targetedUserId == myId) {
        return next(new ExpressError("targeted userId and userId can not be same", 400));
    }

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
    return responseHandler(res, 200, true, "chat created", { chatId: result.chatId, isNew: true });
}

const getChatsUser = async (req, res, next) => {
    const { userId: myId } = req.user;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);


    const { count, rows: members } = await ChatMember.findAndCountAll({
        where: {
            userId: myId,
        },
        attributes: ["chatId", "unreadCount"],
    });

    if (!members.length) {
        return res.json({ total: 0, page, totalPages: 0, chats: [] });
    }

    const chatIds = members.map((m) => m.chatId);
    const latestMessageRows = await Message.findAll({
        where: {
            chatId: chatIds
        },
        attributes: [
            "chatId",
            [sequelize.fn("MAX", sequelize.col("createdAt")), "lastMessageAt"]
        ],
        group: ["chatId"],
        raw: true,
    });

    const latestMessageAtMap = new Map(
        latestMessageRows.map((message) => [
            String(message.chatId),
            message.lastMessageAt ? new Date(message.lastMessageAt).getTime() : 0
        ])
    );

    const sortedChatIds = [...chatIds].sort((a, b) => {
        const latestMessageDiff = (latestMessageAtMap.get(String(b)) ?? 0) - (latestMessageAtMap.get(String(a)) ?? 0);

        if (latestMessageDiff !== 0) {
            return latestMessageDiff;
        }

        return b - a;
    });

    const paginatedChatIds = sortedChatIds.slice((page - 1) * limit, page * limit);

    if (!paginatedChatIds.length) {
        return responseHandler(res, 200, true, "chats user", {
            total: count,
            page,
            totalPages: Math.ceil(count / limit),
            chats: [],
        });
    }

    const chatTypes = await Chat.findAll({
        where: {
            id: paginatedChatIds
        },
        attributes: ["id", "type"],
        row: true
    });

    const directIds = chatTypes.filter((c) => c.type === "direct").map((c) => c.id);
    const groupIds = chatTypes.filter((c) => c.type === "group").map((c) => c.id);


    const [directChats, groupChats, latestMessages] = await Promise.all([

        directIds.length ? Chat.findAll({
            where: {
                id: directIds,
            },
            attributes: { exclude: ["createdAt", "updatedAt"] },
            include: [
                {
                    model: ChatMember,
                    as: "members",
                    where: {
                        userId: { [Op.ne]: myId }
                    },
                    required: true,
                    attributes: ["id"],
                    include: {
                        model: User,
                        attributes: ["id", "email", "fullName", "image"],
                    }
                }
            ]
        }) : [],

        groupIds.length ?
            Chat.findAll({
                where: {
                    id: groupIds
                },
                attributes: {
                    exclude: ["createdAt", "updatedAt"],
                },
                include: {
                    model: Group,
                    attributes: { exclude: ["createdAt", "updatedAt", "chatId", "createdBy"] },
                    include: {
                        model: User,
                        as: "groupCreatedBy",
                        attributes: ["id", "fullName", "email"],
                    }
                }
            })
            : []
        ,

        Message.findAll({
            where: {
                chatId: paginatedChatIds
            },
            order: [
                ["createdAt", "DESC"],
                ["id", "DESC"],
            ],
            include: {
                model: User,
                attributes: ["id", "fullName", "email", "image"],
            }
        })
    ])

    const latestMessageMap = new Map();
    latestMessages.forEach((message) => {
        const plain = message.toJSON();
        const chatIdKey = String(plain.chatId);

        if (!latestMessageMap.has(chatIdKey)) {
            latestMessageMap.set(chatIdKey, plain);
        }
    });

    const directMap = new Map(
        directChats.map((c) => {
            const plain = c.toJSON();
            return [plain.id, {
                chatId: plain.id,
                type: "direct",
                user: plain.members?.[0]?.User ?? null,
                lastMessage: latestMessageMap.get(String(plain.id)) ?? null,
            }];
        })
    );

    const groupMap = new Map(
        groupChats.map((c) => {
            const plain = c.toJSON();
            return [plain.id, {
                chatId: plain.id,
                type: "group",
                memberCount: parseInt(plain.memberCount ?? 0),
                group: plain.Group ?? null,
                lastMessage: latestMessageMap.get(String(plain.id)) ?? null,
            }];
        })
    );


    const chats = paginatedChatIds
        .map((id) => directMap.get(id) ?? groupMap.get(id))
        .filter(Boolean);

    return responseHandler(res, 200, true, "chats user", {
        total: count,
        page,
        totalPages: Math.ceil(count / limit),
        chats,
    });

}

const sendFiles = async (req, res, next) => {}

const getChatMessages = async (req, res, next) => {
    const { chatId } = req.params;
    const { page = 1, limit = 30 } = req.query;

    if (!chatId) {
        return next(new ExpressError("chat id is required", 4000))
    }

    const chats = await Message.findAll({
        where: {
            chatId: chatId
        },
        order: [
            ["createdAt", "DESC"]
        ],
        limit: limit,
        offset: (page - 1) * limit,
    });

    return responseHandler(res, 200, true, "chat messages fetched successfully", { chats: chats.reverse() });





}


module.exports = { getUsers, createDirectChatChannel, getChatsUser, sendFiles, getChatMessages }
































