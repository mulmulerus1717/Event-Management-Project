import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(100), allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'user'), allowNull: false, defaultValue: 'user' },
    timezone: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'UTC' },
    // The one session allowed to use the API. Null means logged out.
    currentSessionId: { type: DataTypes.STRING(36), allowNull: true },
  },
  { tableName: 'users', timestamps: false },
);
