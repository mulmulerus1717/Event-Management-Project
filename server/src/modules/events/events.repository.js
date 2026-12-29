import { Op } from 'sequelize';

// "Published" is decided at query time, so an event appears by itself when its time comes.
const STATUS_FILTERS = {
  all: () => ({}),
  published: (now) => ({ deletedAt: null, publishAt: { [Op.lte]: now } }),
  unpublished: (now) => ({ deletedAt: null, publishAt: { [Op.gt]: now } }),
  deleted: () => ({ deletedAt: { [Op.ne]: null } }),
};

/**
 * Rows that come after the given event in the order "publishAt DESC, id DESC". The id
 * decides between events with the same publish time, exactly as in the sort order.
 */
const isAfter = ({ publishAt, id }) => ({
  [Op.or]: [{ publishAt: { [Op.lt]: publishAt } }, { publishAt, id: { [Op.lt]: id } }],
});

export class EventsRepository {
  constructor({ Event, EventMedia, Category, User }) {
    this.Event = Event;
    this.EventMedia = EventMedia;
    this.relations = [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: User, as: 'user', attributes: ['id', 'name', 'username'] },
      // One extra query for the media of all events on the page. A join would repeat each
      // event once per photo, which breaks LIMIT and the total count.
      { model: EventMedia, as: 'media', separate: true, order: [['id', 'ASC']] },
    ];
  }

  /** Returns { rows, count }. With "after", both cover only the events that follow it. */
  findPage({ status, now, page, limit, after }) {
    return this.Event.findAndCountAll({
      where: { ...STATUS_FILTERS[status](now), ...(after && isAfter(after)) },
      // The filters above handle deleted rows themselves.
      paranoid: false,
      include: this.relations,
      // The id keeps pages stable when several events share a publish time.
      order: [['publishAt', 'DESC'], ['id', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
  }

  findById(id) {
    return this.Event.findByPk(id, { include: this.relations });
  }

  findByIdWithDeleted(id) {
    return this.Event.findByPk(id, { include: this.relations, paranoid: false });
  }

  /** Saves the event and its media rows together, or nothing at all. */
  async create(fields, media) {
    const event = await this.Event.sequelize.transaction((transaction) =>
      this.Event.create(
        { ...fields, media },
        { include: [{ model: this.EventMedia, as: 'media' }], transaction },
      ),
    );
    return this.findById(event.id);
  }

  /** Sets deletedAt; the row and its media stay. */
  softDelete(id) {
    return this.Event.destroy({ where: { id } });
  }

  /** Removes the row. Its media rows go with it through ON DELETE CASCADE. */
  hardDelete(id) {
    return this.Event.destroy({ where: { id }, force: true });
  }
}
