export class EventsController {
  constructor({ eventsService }) {
    this.eventsService = eventsService;
  }

  listPublished = async (req, res) => {
    await this.sendPage(res, { ...req.valid.query, status: 'published', timezone: req.timezone });
  };

  listForAdmin = async (req, res) => {
    await this.sendPage(res, { ...req.valid.query, timezone: req.timezone });
  };

  create = async (req, res) => {
    const data = await this.eventsService.create({
      ...req.valid.body,
      photos: req.valid.photos,
      userId: req.user.id,
      displayZone: req.timezone,
    });
    res.status(201).json({ success: true, data });
  };

  deleteOwn = async (req, res) => {
    await this.eventsService.deleteOwn(req.valid.params.id, req.user);
    res.json({ success: true, data: null });
  };

  deleteAsAdmin = async (req, res) => {
    await this.eventsService.deleteAsAdmin(req.valid.params.id, req.valid.query.mode);
    res.json({ success: true, data: null });
  };

  async sendPage(res, options) {
    const { events, meta } = await this.eventsService.list(options);
    res.json({ success: true, data: events, meta });
  }
}
