import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const EventMedia = sequelize.define(
  'EventMedia',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    eventId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fileName: { type: DataTypes.STRING(100), allowNull: false },
    originalName: { type: DataTypes.STRING(255), allowNull: false },
    mimeType: { type: DataTypes.STRING(50), allowNull: false },
    size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  },
  { tableName: 'event_media', timestamps: false },
);
