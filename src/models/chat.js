'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Chat extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Chat.hasOne(models.Group, {
        foreignKey: "chatId"
      });
      // Used for filtering current user
      Chat.hasMany(models.ChatMember, {
        foreignKey: "chatId",
        as: "myMembership"
      });

      Chat.hasMany(models.ChatMember, {
        foreignKey: "chatId",
        as: "members"
      })
      // define association here
    }
  }
  Chat.init({
    type: {
      type: DataTypes.ENUM("direct", "group"),
      allowNull: false,
      defaultValue: "direct"
    },
  }, {
    sequelize,
    modelName: 'Chat',
  });
  return Chat;
};