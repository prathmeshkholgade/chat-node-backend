const db = require("../models");

const connectToDb = async () => {
    try {
        await db.sequelize.authenticate();
        console.log("connected to db");
    } catch (error) {
        console.log(`Error ${error}`);
    }
}

module.exports = connectToDb;

















