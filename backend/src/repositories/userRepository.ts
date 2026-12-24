import type { SqliteDatabase } from '../db/client.js';
import type { UserRecord, UserRole } from '../types/models.js';

export class UserRepository {
  constructor(private readonly db: SqliteDatabase) {}

  findByUsername(username: string): UserRecord | undefined {
    return this.db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRecord | undefined;
  }

  findById(id: number): UserRecord | undefined {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRecord | undefined;
  }

  create(username: string, passwordHash: string, role: UserRole = 'user'): UserRecord {
    const result = this.db
      .prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run(username, passwordHash, role);
    const created = this.findById(Number(result.lastInsertRowid));
    if (!created) {
      throw new Error('Failed to load created user');
    }
    return created;
  }
}
