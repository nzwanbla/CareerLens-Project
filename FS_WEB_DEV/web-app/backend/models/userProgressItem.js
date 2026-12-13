const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('UserProgressItem', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    role_id: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    role_name: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    item_type: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    item_key: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    item_label: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    step_number: {
      type: DataTypes.INTEGER,
    },
    platform: {
      type: DataTypes.TEXT,
    },
    completed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    completed_at: {
      type: DataTypes.DATE,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'user_progress_items',
    timestamps: false,
  });
};
