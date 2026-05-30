'use strict';
const {
  Model,
  Sequelize
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ChatMember extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ChatMember.belongsTo(models.User, {
        foreignKey: "userId"
      })
      ChatMember.belongsTo(models.Chat, {
        foreignKey: "chatId"
      });
      // define association here
    }
  }
  ChatMember.init({
    userId: {
      type: DataTypes.INTEGER,
      references: {
        model: "Users",
        key: "id"
      },
      allowNull: false
    },
    chatId: {
      type: DataTypes.BIGINT,
      references: {
        model: "Chats",
        key: "id"
      },
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM("admin", "member"),
      defaultValue: "member"
    },
    unreadCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    joinedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'ChatMember',
  });
  return ChatMember;
};