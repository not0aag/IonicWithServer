import type { SqliteDatabase } from '../db/client.js';
import type { OrderRepository } from '../repositories/orderRepository.js';
import type { ProductRepository } from '../repositories/productRepository.js';
import type { OrderCreateInput } from '../schemas/order.js';
import type { Order, OrderItem } from '../types/models.js';
import { AppError, forbidden, notFound } from '../utils/errors.js';
import { roundMoney, toOrder } from '../utils/mappers.js';

export class OrderService {
  constructor(
    private readonly db: SqliteDatabase,
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
  ) {}

  create(userId: number, input: OrderCreateInput): Order {
    const place = this.db.transaction(() => {
      const items: OrderItem[] = [];
      let total = 0;

      for (const line of input.items) {
        const product = this.products.findById(line.productId);
        if (!product) {
          throw notFound(`Product ${line.productId} not found`);
        }
        if (product.quantity < line.quantity) {
          throw new AppError(409, 'INSUFFICIENT_STOCK', `${product.name} does not have enough stock`);
        }
        this.products.decrementStock(product.id, line.quantity);
        items.push({
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: line.quantity,
        });
        total += Number(product.price) * line.quantity;
      }

      return this.orders.create(userId, roundMoney(total), items);
    });

    const order = place();
    return toOrder(order, this.orders.listItems(order.id));
  }

  listForUser(userId: number): Order[] {
    return this.orders.listByUser(userId).map((order) => toOrder(order, this.orders.listItems(order.id)));
  }

  getForUser(orderId: number, userId: number, role: string): Order {
    const order = this.orders.findById(orderId);
    if (!order) {
      throw notFound('Order not found');
    }
    if (order.user_id !== userId && role !== 'admin') {
      throw forbidden('You cannot view this order');
    }
    return toOrder(order, this.orders.listItems(order.id));
  }
}
