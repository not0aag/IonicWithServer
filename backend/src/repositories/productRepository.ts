import type { SqliteDatabase } from '../db/client.js';
import type { ProductListQuery, ProductRecord } from '../types/models.js';

const SORT_SQL: Record<NonNullable<ProductListQuery['sort']>, string> = {
  price: 'price ASC, id ASC',
  '-price': 'price DESC, id ASC',
  name: 'name COLLATE NOCASE ASC, id ASC',
  createdAt: 'created_at DESC, id DESC',
};

export class ProductRepository {
  constructor(private readonly db: SqliteDatabase) {}

  findById(id: number): ProductRecord | undefined {
    return this.db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRecord | undefined;
  }

  list(query: ProductListQuery): { rows: ProductRecord[]; total: number } {
    const where: string[] = [];
    const params: Record<string, string | number> = {};

    if (query.search) {
      where.push('(name LIKE @search OR description LIKE @search OR category LIKE @search)');
      params['search'] = `%${query.search}%`;
    }
    if (query.category) {
      where.push('category = @category');
      params['category'] = query.category;
    }
    if (query.minPrice !== undefined) {
      where.push('price >= @minPrice');
      params['minPrice'] = query.minPrice;
    }
    if (query.maxPrice !== undefined) {
      where.push('price <= @maxPrice');
      params['maxPrice'] = query.maxPrice;
    }
    if (query.inStock === true) {
      where.push('quantity > 0');
    }
    if (query.inStock === false) {
      where.push('quantity = 0');
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const sortSql = SORT_SQL[query.sort ?? 'createdAt'];
    const total = (
      this.db.prepare(`SELECT COUNT(*) AS count FROM products ${whereSql}`).get(params) as { count: number }
    ).count;

    const paginate = query.page !== undefined || query.limit !== undefined;
    if (!paginate) {
      const rows = this.db
        .prepare(`SELECT * FROM products ${whereSql} ORDER BY ${sortSql}`)
        .all(params) as ProductRecord[];
      return { rows, total };
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const offset = (page - 1) * limit;
    const rows = this.db
      .prepare(`SELECT * FROM products ${whereSql} ORDER BY ${sortSql} LIMIT @limit OFFSET @offset`)
      .all({ ...params, limit, offset }) as ProductRecord[];

    return { rows, total };
  }

  listCategories(): Array<{ name: string; count: number }> {
    return this.db
      .prepare(
        `SELECT category AS name, COUNT(*) AS count
         FROM products
         GROUP BY category
         ORDER BY category COLLATE NOCASE ASC`,
      )
      .all() as Array<{ name: string; count: number }>;
  }

  create(input: {
    name: string;
    price: number;
    description: string;
    quantity: number;
    category: string;
    imageUrl: string;
  }): ProductRecord {
    const result = this.db
      .prepare(
        `INSERT INTO products (name, price, description, quantity, category, image_url)
         VALUES (@name, @price, @description, @quantity, @category, @imageUrl)`,
      )
      .run(input);
    const created = this.findById(Number(result.lastInsertRowid));
    if (!created) {
      throw new Error('Failed to load created product');
    }
    return created;
  }

  update(
    id: number,
    input: Partial<{
      name: string;
      price: number;
      description: string;
      quantity: number;
      category: string;
      imageUrl: string;
    }>,
  ): ProductRecord | undefined {
    const current = this.findById(id);
    if (!current) {
      return undefined;
    }

    this.db
      .prepare(
        `UPDATE products
         SET name = @name,
             price = @price,
             description = @description,
             quantity = @quantity,
             category = @category,
             image_url = @imageUrl,
             updated_at = datetime('now')
         WHERE id = @id`,
      )
      .run({
        id,
        name: input.name ?? current.name,
        price: input.price ?? current.price,
        description: input.description ?? current.description,
        quantity: input.quantity ?? current.quantity,
        category: input.category ?? current.category,
        imageUrl: input.imageUrl ?? current.image_url,
      });

    return this.findById(id);
  }

  delete(id: number): ProductRecord | undefined {
    const current = this.findById(id);
    if (!current) {
      return undefined;
    }
    this.db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return current;
  }

  decrementStock(id: number, quantity: number): void {
    this.db.prepare('UPDATE products SET quantity = quantity - ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      quantity,
      id,
    );
  }
}
