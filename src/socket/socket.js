const { Server } = require("socket.io");
const { Message, Chat, User, ChatMember } = require("../models");
const { socketResponse } = require("../utils/helper");
const { registerEvents } = require("./events/chat_socket");

function initSocket(server) {
    const io = new Server(server, {
        cors: {
            origin: "*"
        }
    });
    io.on("connection", (socket) => {
        console.log(`user connected ${socket.id}`);
        registerEvents(io, socket);
    });

}



module.exports = { initSocket };























