import bcrypt from 'bcryptjs';
import type { SqliteDatabase } from './client.js';
import { SEED_PRODUCTS, SEED_USERS } from './seed-data.js';

export function seedIfEmpty(db: SqliteDatabase): { users: number; products: number } {
  const userCount = (db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }).count;
  const productCount = (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number })
    .count;

  if (userCount === 0) {
    const insertUser = db.prepare(
      'INSERT INTO users (username, password_hash, role) VALUES (@username, @password_hash, @role)',
    );
    const insertUsers = db.transaction(() => {
      for (const user of SEED_USERS) {
        insertUser.run({
          username: user.username,
          password_hash: bcrypt.hashSync(user.password, 10),
          role: user.role,
        });
      }
    });
    insertUsers();
  }

  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (name, price, description, quantity, category, image_url)
      VALUES (@name, @price, @description, @quantity, @category, @imageUrl)
    `);
    const insertProducts = db.transaction(() => {
      for (const product of SEED_PRODUCTS) {
        insertProduct.run(product);
      }
    });
    insertProducts();
  }

  return {
    users: (db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }).count,
    products: (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number }).count,
  };
}

export function reseed(db: SqliteDatabase): { users: number; products: number } {
  db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM products; DELETE FROM users;');
  return seedIfEmpty(db);
}
