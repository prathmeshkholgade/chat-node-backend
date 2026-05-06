const { Server } = require("socket.io");


function initSocket(server) {
    const io = new Server(server, {
        cors: {
            origin: "*"
        }
    });
    io.on("connection", (socket) => {
        console.log(`user connected ${socket.id}`);

        socket.on("join_chat", (channelId) => {
            socket.join(channelId);
            console.log(`Joined chat id ${channelId}`);
        });

        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });

}



module.exports = { initSocket };























