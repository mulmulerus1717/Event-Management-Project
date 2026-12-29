import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Category = sequelize.define(
  'Category',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    parentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  },
  { tableName: 'categories', timestamps: false },
);
