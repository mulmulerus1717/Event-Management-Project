export class CategoriesRepository {
  constructor({ Category }) {
    this.Category = Category;
  }

  findAll() {
    return this.Category.findAll({ order: [['name', 'ASC']], raw: true });
  }

  findById(id) {
    return this.Category.findByPk(id);
  }

  /** MySQL's default collation compares names without looking at upper/lower case. */
  findByNameAndParent(name, parentId) {
    return this.Category.findOne({ where: { name, parentId } });
  }

  create({ name, parentId }) {
    return this.Category.create({ name, parentId });
  }
}
