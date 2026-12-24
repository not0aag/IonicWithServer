import type { ProductRepository } from '../repositories/productRepository.js';
import type { ProductCreateInput, ProductListQueryInput, ProductUpdateInput } from '../schemas/product.js';
import type { PaginatedProducts, Product } from '../types/models.js';
import { notFound } from '../utils/errors.js';
import { roundMoney, toProduct } from '../utils/mappers.js';

export class ProductService {
  constructor(private readonly products: ProductRepository) {}

  list(query: ProductListQueryInput): Product[] | PaginatedProducts {
    const { rows, total } = this.products.list(query);
    const data = rows.map(toProduct);
    const paginate = query.page !== undefined || query.limit !== undefined;
    if (!paginate) {
      return data;
    }
    return {
      data,
      page: query.page ?? 1,
      limit: query.limit ?? 12,
      total,
    };
  }

  getById(id: number): Product {
    const product = this.products.findById(id);
    if (!product) {
      throw notFound('Product not found');
    }
    return toProduct(product);
  }

  categories(): Array<{ name: string; count: number }> {
    return this.products.listCategories();
  }

  create(input: ProductCreateInput): Product {
    return toProduct(
      this.products.create({
        name: input.name,
        price: roundMoney(input.price),
        description: input.description ?? '',
        quantity: input.quantity ?? 0,
        category: input.category ?? 'General',
        imageUrl: input.imageUrl ?? '',
      }),
    );
  }

  update(id: number, input: ProductUpdateInput): Product {
    const updated = this.products.update(id, {
      ...input,
      price: input.price === undefined ? undefined : roundMoney(input.price),
    });
    if (!updated) {
      throw notFound('Product not found');
    }
    return toProduct(updated);
  }

  remove(id: number): Product {
    const deleted = this.products.delete(id);
    if (!deleted) {
      throw notFound('Product not found');
    }
    return toProduct(deleted);
  }
}
