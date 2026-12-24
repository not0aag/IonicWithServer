import type { SqliteDatabase } from '../db/client.js';
import type { OrderItem } from '../types/models.js';

export interface OrderRow {
  id: number;
  user_id: number;
  status: string;
  total: number;
  created_at: string;
}

export class OrderRepository {
  constructor(private readonly db: SqliteDatabase) {}

  create(userId: number, total: number, items: OrderItem[]): OrderRow {
    const insertOrder = this.db.prepare(
      'INSERT INTO orders (user_id, status, total) VALUES (?, ?, ?)',
    );
    const insertItem = this.db.prepare(
      `INSERT INTO order_items (order_id, product_id, name, price, quantity)
       VALUES (?, ?, ?, ?, ?)`,
    );

    const create = this.db.transaction(() => {
      const result = insertOrder.run(userId, 'placed', total);
      const orderId = Number(result.lastInsertRowid);
      for (const item of items) {
        insertItem.run(orderId, item.productId, item.name, item.price, item.quantity);
      }
      return orderId;
    });

    const orderId = create();
    const order = this.findById(orderId);
    if (!order) {
      throw new Error('Failed to load created order');
    }
    return order;
  }

  findById(id: number): OrderRow | undefined {
    return this.db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as OrderRow | undefined;
  }

  listByUser(userId: number): OrderRow[] {
    return this.db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
      .all(userId) as OrderRow[];
  }

  listItems(orderId: number): OrderItem[] {
    const rows = this.db
      .prepare('SELECT product_id, name, price, quantity FROM order_items WHERE order_id = ?')
      .all(orderId) as Array<{ product_id: number; name: string; price: number; quantity: number }>;
    return rows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      price: Number(row.price),
      quantity: row.quantity,
    }));
  }
}
