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
    await queryInterface.addColumn("Messages", "isSeen", {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    });

    await queryInterface.addColumn("Messages", "seenAt", {
      type: Sequelize.DATE,
      allowNull: true
    });





  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Messages", "isSeen");
    await queryInterface.removeColumn("Messages", "seenAt");
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
