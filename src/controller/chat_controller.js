
const { User } = require("../models")


const getUsers = async (req, res) => {
    const allUsers = await User.findAll({
        attributes: {
            exclude: ["password"]
        }
    }
    );
    return res.json({ users: allUsers });
}


module.exports = { getUsers }






























