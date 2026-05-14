'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Group extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Group.belongsTo(models.Chat, {
        foreignKey: "chatId"
      });
      Group.belongsTo(models.User, {
        foreignKey: "createdBy",
        as: "groupCreatedBy"
      });
      // define association here
    }
  }
  Group.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: { type: DataTypes.STRING, allowNull: false },
    image: { type: DataTypes.STRING, allowNull: true },
    chatId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: "Chats",
        key: "id"
      }
    },
    createdBy: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: "Users",
        key: "id"
      }
    },
  }, {
    sequelize,
    modelName: 'Group',
  });
  return Group;
};