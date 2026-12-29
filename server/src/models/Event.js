import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Event = sequelize.define(
  'Event',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    publishAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    tableName: 'events',
    // Adds deletedAt: destroy() then only marks the row, and queries skip marked rows.
    paranoid: true,
    indexes: [{ fields: ['publishAt'] }, { fields: ['categoryId'] }, { fields: ['userId'] }],
  },
);
