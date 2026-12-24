import type { Request, Response } from 'express';
import type { ProductListQueryInput, ProductUpdateInput } from '../schemas/product.js';
import type { ProductService } from '../services/productService.js';

export class ProductController {
  constructor(private readonly products: ProductService) {}

  list = (req: Request, res: Response): void => {
    res.json(this.products.list(req.query as unknown as ProductListQueryInput));
  };

  categories = (_req: Request, res: Response): void => {
    res.json(this.products.categories());
  };

  getById = (req: Request, res: Response): void => {
    res.json(this.products.getById(Number(req.params['id'])));
  };

  create = (req: Request, res: Response): void => {
    res.status(201).json(this.products.create(req.body));
  };

  update = (req: Request, res: Response): void => {
    res.json(this.products.update(Number(req.params['id']), req.body as ProductUpdateInput));
  };

  remove = (req: Request, res: Response): void => {
    res.json(this.products.remove(Number(req.params['id'])));
  };
}
