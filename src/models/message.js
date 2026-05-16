'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Message extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Message.belongsTo(models.Chat, {
        foreignKey: "chatId"
      });
      Message.belongsTo(models.User, {
        foreignKey: "senderId"
      });
      // define association here
    }
  }
  Message.init({
    type: {
      type: DataTypes.ENUM(["text", "file", "image", "video", "system"]),
      allowNull: false,
      defaultValue: "text"

    },
    senderId: {
      type: DataTypes.INTEGER,
      references: {
        model: "Users",
        key: "id"
      },
      allowNull: false,
    },
    chatId: {
      type: DataTypes.BIGINT,
      references: {
        model: "Chats",
        key: "id"
      },
      allowNull: false
    },
    text: {
      type: DataTypes.STRING,
      allowNull: true
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Message',
  });
  return Message;
};