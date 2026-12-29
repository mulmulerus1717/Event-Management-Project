import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCategoryTree } from '../src/modules/categories/buildCategoryTree.js';

const row = (id, name, parentId = null) => ({ id, name, parentId });

describe('buildCategoryTree', () => {
  it('returns an empty list when there are no categories', () => {
    assert.deepEqual(buildCategoryTree([]), []);
  });

  it('supports several roots and keeps the order of the rows', () => {
    const tree = buildCategoryTree([row(2, 'Music'), row(1, 'Sports'), row(3, 'Rock', 2), row(4, 'Pop', 2)]);

    assert.deepEqual(tree, [
      {
        ...row(2, 'Music'),
        children: [
          { ...row(3, 'Rock', 2), children: [] },
          { ...row(4, 'Pop', 2), children: [] },
        ],
      },
      { ...row(1, 'Sports'), children: [] },
    ]);
  });

  it('nests 5 levels deep, even when children come before their parents', () => {
    const tree = buildCategoryTree([
      row(5, 'Level 5', 4),
      row(4, 'Level 4', 3),
      row(3, 'Level 3', 2),
      row(2, 'Level 2', 1),
      row(1, 'Level 1'),
    ]);

    const names = [];
    for (let level = tree; level.length > 0; level = level[0].children) {
      assert.equal(level.length, 1);
      names.push(level[0].name);
    }
    assert.deepEqual(names, ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5']);
  });
});
