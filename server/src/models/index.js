import { User } from './User.js';
import { Category } from './Category.js';
import { Event } from './Event.js';
import { EventMedia } from './EventMedia.js';

// RESTRICT: a user or category that still has events cannot be removed by accident.
User.hasMany(Event, { as: 'events', foreignKey: 'userId', onDelete: 'RESTRICT' });
Event.belongsTo(User, { as: 'user', foreignKey: 'userId', onDelete: 'RESTRICT' });

Category.hasMany(Event, { as: 'events', foreignKey: 'categoryId', onDelete: 'RESTRICT' });
Event.belongsTo(Category, { as: 'category', foreignKey: 'categoryId', onDelete: 'RESTRICT' });

Category.belongsTo(Category, { as: 'parent', foreignKey: 'parentId', onDelete: 'RESTRICT' });

// CASCADE: media rows have no meaning without their event.
Event.hasMany(EventMedia, { as: 'media', foreignKey: 'eventId', onDelete: 'CASCADE' });
EventMedia.belongsTo(Event, { as: 'event', foreignKey: 'eventId', onDelete: 'CASCADE' });

export { User, Category, Event, EventMedia };
