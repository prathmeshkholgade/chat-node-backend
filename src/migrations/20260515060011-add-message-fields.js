'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.addColumn("Messages", "type", {
      type: Sequelize.ENUM("text", "file", "image", "video", "system"),
      allowNull: false,
      defaultValue: "text"
    });

    await queryInterface.addColumn("Messages", "senderId", {
      type: Sequelize.INTEGER,
      references: {
        model: "Users",
        key: "id"
      },
      allowNull: false
    });

    await queryInterface.addColumn("Messages", "chatId", {
      type: Sequelize.BIGINT,
      references: {
        model: "Chats",
        key: "id"
      },
      allowNull: false
    });

    await queryInterface.addColumn("Messages", "fileUrl", {
      type: Sequelize.STRING,
      allowNull: true
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Messages", "type");
    await queryInterface.removeColumn("Messages", "fileUrl");
    await queryInterface.removeColumn("Messages", "chatId");
    await queryInterface.removeColumn("Messages", "senderId");
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
