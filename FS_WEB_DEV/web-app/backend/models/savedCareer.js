const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('SavedCareer', {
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
    notes: {
      type: DataTypes.TEXT,
    },
    source_method: {
      type: DataTypes.TEXT,
    },
    match_pct: {
      type: DataTypes.DOUBLE,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'saved_careers',
    timestamps: false,
  });
};
