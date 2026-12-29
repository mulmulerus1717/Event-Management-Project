import { AppError } from '../../utils/AppError.js';
import { buildCategoryTree } from './buildCategoryTree.js';

export class CategoriesService {
  constructor({ categoriesRepository }) {
    this.categoriesRepository = categoriesRepository;
  }

  async getTree() {
    return buildCategoryTree(await this.categoriesRepository.findAll());
  }

  async create({ name, parentId }) {
    if (parentId !== null) await this.assertParentExists(parentId);
    await this.assertNameIsFree(name, parentId);

    const category = await this.categoriesRepository.create({ name, parentId });
    return { id: category.id, name: category.name, parentId: category.parentId };
  }

  async assertParentExists(parentId) {
    const parent = await this.categoriesRepository.findById(parentId);
    if (!parent) {
      const message = 'The parent category does not exist.';
      throw new AppError(400, 'PARENT_NOT_FOUND', message, { parentId: message });
    }
  }

  /** Checked here because a MySQL unique index would allow duplicates at root (NULL parent). */
  async assertNameIsFree(name, parentId) {
    const duplicate = await this.categoriesRepository.findByNameAndParent(name, parentId);
    if (duplicate) {
      const message = `"${duplicate.name}" already exists ${parentId === null ? 'at the top level' : 'under this parent'}.`;
      throw new AppError(409, 'CATEGORY_EXISTS', message, { name: message });
    }
  }
}
