require("dotenv").config();

const http = require("http");
const { initSocket } = require("./src/socket/socket");
const app = require("./src/app");

const server = http.createServer(app);

initSocket(server);

const port = process.env["PORT"] || 3000;

server.listen(port, () => {
    console.log(`Server is listening on ${port}`);
});