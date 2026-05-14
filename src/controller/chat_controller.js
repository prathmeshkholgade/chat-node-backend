
const { User, Chat, ChatMember, sequelize, Group } = require("../models");
const chatmember = require("../models/chatmember");
const ExpressError = require("../utils/express_error");
const { responseHandler } = require("../utils/helper");
const { Op } = require("sequelize");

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


    const chats = await Chat.findAll({
        attributes: {
            exclude: ["createdAt", "updatedAt"]
        },
        include: [
            {
                model: ChatMember,
                where: {
                    userId: myId   // find all members of logged in user 
                },
                attributes: {
                    exclude: ["createdAt", "updatedAt"]
                }
            },
            {
                model: ChatMember,
                include: [{
                    model: User,
                    attributes: ["id", "email", "fullName", "image"]
                }]
            },
            {
                model: Group
            }

        ]
    }
    );

    return res.json({ chats })

}

module.exports = { getUsers, createDirectChatChannel, getChatsUser }






// const getChatsUser = async (req, res, next) => {
//     const myId = req.user.userId;

//     const chats = await Chat.findAll({
//         include: [
//             {
//                 model: ChatMember,
//                 where: { userId: myId },
//                 attributes: []
//             },
//             {
//                 model: ChatMember,
//                 include: [
//                     {
//                         model: User,
//                         attributes: ["id", "fullName", "email", "image"]
//                     }
//                 ]
//             },
//             {
//                 model: Group
//             }
//         ],
//         order: [["updatedAt", "DESC"]]
//     });

//     const formattedChats = chats.map((chat) => {
//         const plainChat = chat.toJSON();

//         if (plainChat.type === "direct") {
//             const otherMember = plainChat.ChatMembers.find(
//                 (member) => member.userId !== myId
//             );

//             return {
//                 chatId: plainChat.id,
//                 type: "direct",
//                 name: otherMember?.User?.fullName,
//                 image: otherMember?.User?.image,
//                 user: otherMember?.User,
//                 members: plainChat.ChatMembers
//             };
//         }

//         return {
//             chatId: plainChat.id,
//             type: "group",
//             name: plainChat.Group?.name,
//             description: plainChat.Group?.description,
//             image: plainChat.Group?.image,
//             group: plainChat.Group,
//             members: plainChat.ChatMembers
//         };
//     });

//     return res.json({ chats: formattedChats });
// };



























