import type { Request, Response } from 'express';
import type { OrderCreateInput } from '../schemas/order.js';
import type { OrderService } from '../services/orderService.js';
import { unauthorized } from '../utils/errors.js';

export class OrderController {
  constructor(private readonly orders: OrderService) {}

  create = (req: Request, res: Response): void => {
    if (!req.user) {
      throw unauthorized();
    }
    res.status(201).json(this.orders.create(req.user.id, req.body as OrderCreateInput));
  };

  list = (req: Request, res: Response): void => {
    if (!req.user) {
      throw unauthorized();
    }
    res.json(this.orders.listForUser(req.user.id));
  };

  getById = (req: Request, res: Response): void => {
    if (!req.user) {
      throw unauthorized();
    }
    res.json(this.orders.getForUser(Number(req.params['id']), req.user.id, req.user.role));
  };
}
