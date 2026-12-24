import type {
  Order,
  OrderItem,
  Product,
  ProductRecord,
  PublicUser,
  UserRecord,
} from '../types/models.js';

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    createdAt: user.created_at,
  };
}

export function toProduct(row: ProductRecord): Product {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    description: row.description,
    quantity: row.quantity,
    category: row.category,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toOrder(
  row: { id: number; user_id: number; status: string; total: number; created_at: string },
  items: OrderItem[],
): Order {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    total: Number(row.total),
    createdAt: row.created_at,
    items,
  };
}
