import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import type { AppConfig } from './config/env.js';
import type { SqliteDatabase } from './db/client.js';
import { openApiDocument } from './docs/openapi.js';
import { createAuthMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { validate } from './middleware/validate.js';
import { OrderRepository } from './repositories/orderRepository.js';
import { ProductRepository } from './repositories/productRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { credentialsSchema } from './schemas/auth.js';
import { orderCreateSchema, orderIdParamsSchema } from './schemas/order.js';
import {
  productCreateSchema,
  productIdParamsSchema,
  productListQuerySchema,
  productUpdateSchema,
} from './schemas/product.js';
import { AuthService } from './services/authService.js';
import { OrderService } from './services/orderService.js';
import { ProductService } from './services/productService.js';
import { AuthController } from './controllers/authController.js';
import { OrderController } from './controllers/orderController.js';
import { ProductController } from './controllers/productController.js';

export interface AppDependencies {
  db: SqliteDatabase;
  config: AppConfig;
}

export function createApp({ db, config }: AppDependencies) {
  const app = express();
  const logger = pino({ level: config.logLevel });

  const users = new UserRepository(db);
  const products = new ProductRepository(db);
  const orders = new OrderRepository(db);
  const authService = new AuthService(users, config);
  const productService = new ProductService(products);
  const orderService = new OrderService(db, orders, products);
  const authController = new AuthController(authService);
  const productController = new ProductController(productService);
  const orderController = new OrderController(orderService);
  const auth = createAuthMiddleware(users, config);

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: config.nodeEnv === 'production' ? undefined : false,
    }),
  );
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  if (!config.isTest) {
    app.use(pinoHttp({ logger }));
  }

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.isTest ? 1000 : 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts' } },
  });

  app.get('/', (_req, res) => {
    res
      .type('text')
      .send('Store API server is running. Use /api/products to access the API. Docs: /api/docs');
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'harbor-market-api' });
  });

  app.get('/api/openapi.json', (_req, res) => {
    res.json(openApiDocument);
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.post('/api/auth/signup', authLimiter, validate(credentialsSchema), authController.signup);
  app.post('/api/auth/login', authLimiter, validate(credentialsSchema), authController.login);
  app.get('/api/auth/me', auth.requireAuth, authController.me);
  app.post('/api/signup', authLimiter, validate(credentialsSchema), authController.signup);
  app.post('/api/login', authLimiter, validate(credentialsSchema), authController.login);

  app.get('/api/categories', productController.categories);
  app.get('/api/products', validate(productListQuerySchema, 'query'), productController.list);
  app.get('/api/products/:id', validate(productIdParamsSchema, 'params'), productController.getById);
  app.post(
    '/api/products',
    auth.requireAuth,
    auth.requireAdmin,
    validate(productCreateSchema),
    productController.create,
  );
  app.put(
    '/api/products/:id',
    auth.requireAuth,
    auth.requireAdmin,
    validate(productIdParamsSchema, 'params'),
    validate(productUpdateSchema),
    productController.update,
  );
  app.patch(
    '/api/products/:id',
    auth.requireAuth,
    auth.requireAdmin,
    validate(productIdParamsSchema, 'params'),
    validate(productUpdateSchema),
    productController.update,
  );
  app.delete(
    '/api/products/:id',
    auth.requireAuth,
    auth.requireAdmin,
    validate(productIdParamsSchema, 'params'),
    productController.remove,
  );

  app.post('/api/orders', auth.requireAuth, validate(orderCreateSchema), orderController.create);
  app.get('/api/orders', auth.requireAuth, orderController.list);
  app.get(
    '/api/orders/:id',
    auth.requireAuth,
    validate(orderIdParamsSchema, 'params'),
    orderController.getById,
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
