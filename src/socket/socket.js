const { Server } = require("socket.io");
const { Message, Chat } = require("../models");
const { socketResponse } = require("../utils/helper");

function initSocket(server) {
    const io = new Server(server, {
        cors: {
            origin: "*"
        }
    });

    io.on("connection", (socket) => {
        console.log(`user connected ${socket.id}`);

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

        socket.on("leave_chat", async (channelId) => {
            const room = `chat_${channelId}`;
            socket.leave(room);
        });

        socket.on("send_message", async (data, callback) => {
            try {
                if (typeof data === "string") {
                    data = JSON.parse(data);
                }

                console.log(data);
                console.log(data.chatId);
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
            } catch (e) {
                callback(socketResponse(false, e.message));
            }
        });

        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });

}



module.exports = { initSocket };























