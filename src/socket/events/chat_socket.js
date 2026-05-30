const { Message, Chat, User, ChatMember } = require("../../models");
const { socketResponse } = require("../../utils/helper");
const { onlineUsers } = require("../state/onlineUsers");

const registerEvents = (io, socket) => {

    socket.on("join_chat", async (channelId, callback) => {
        try {
            const channel = await Chat.findOne({
                where: {
                    id: channelId
                }
            });
            if (!channel) {
                throw "channel id not fount can't join room"
            }
            const room = `chat_${channelId}`
            socket.join(room);
            console.log(`Joined chat id ${room}`);

            if (callback) {
                callback(socketResponse(true, "joined chat room successfully"));
            }
        } catch (e) {
            if (callback) {
                callback(socketResponse(false, e));
                console.log(`${e} Dd`);

            }
            console.log(e);
        }
    });

    socket.on("register_user", async (userId, callback) => {
        const user = await User.findOne({
            where: {
                id: userId
            }
        });
        if (!user) {
            throw "user not found";
        }
        socket.join(`user_${userId}`);
        socket.userId = userId;
        if (!onlineUsers.has(userId)) {
            onlineUsers.set(userId, new Set());
        }
        // add current socket
        onlineUsers.get(userId).add(socket.id);
        console.log("online users", onlineUsers);

        io.emit("user_online", {
            userId,
            isOnline: true
        });

        callback(socketResponse(true, "user register successfully"));
    });

    socket.on("leave_chat", async (channelId) => {
        const room = `chat_${channelId}`;
        socket.leave(room);
    });


    socket.on("send_message", async (data, callback) => {
        try {
            if (typeof data === "string") {
                data = JSON.parse(data);
            }
            const room = `chat_${data.chatId}`;
            if (!socket.rooms.has(room)) {
                callback(socketResponse(false, "You are not in this chat room"));
            }
            const message = await Message.create({
                chatId: data.chatId,
                text: data.message,
                type: data.type ?? "text",
                senderId: data.senderId
            });

            io.to(room).emit("new_message", message);


            const chatmembers = await ChatMember.findAll({
                where: {
                    chatId: data.chatId
                }
            });
            const inboxPayload = {
                chatId: data.chatId,
                lastMessage: message
            };


            chatmembers.forEach((member) => {
                io.to(`user_${member.userId}`).emit("inbox_update", inboxPayload)
            });
            callback(socketResponse(true, "message sent"));

        } catch (e) {
            callback(socketResponse(false, e.message));
        }
    });


    socket.on("disconnect", async () => {
        try {
            const userId = socket.userId;
            if (!userId) return;
            const userSockets = onlineUsers.get(userId);
            if (userSockets) {
                // remove disconnected socket
                userSockets.delete(socket.id);
                console.log("remaining sockets", userSockets);
                if (userSockets.size === 0) {
                    onlineUsers.delete(userId);
                    io.emit("user_offline", {
                        userId,
                        isOnline: false,
                        lastSeen: new Date()
                    });
                    console.log(`user offline ${userId}`);
                }
            }
        } catch (e) {
            console.log(e);
        }
    });

}


module.exports = { registerEvents }