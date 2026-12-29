export class CategoriesController {
  constructor({ categoriesService }) {
    this.categoriesService = categoriesService;
  }

  getTree = async (req, res) => {
    res.json({ success: true, data: await this.categoriesService.getTree() });
  };

  create = async (req, res) => {
    const data = await this.categoriesService.create(req.valid.body);
    res.status(201).json({ success: true, data });
  };
}
