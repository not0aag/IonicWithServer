export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Harbor Market API',
    version: '1.0.0',
    description: 'REST API for the Harbor Market Ionic storefront.',
  },
  servers: [{ url: 'http://localhost:8887' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/api/health': {
      get: { summary: 'Health check', responses: { '200': { description: 'Service is healthy' } } },
    },
    '/api/auth/signup': {
      post: { summary: 'Create an account', responses: { '201': { description: 'Account created' } } },
    },
    '/api/auth/login': {
      post: { summary: 'Log in and receive a JWT', responses: { '200': { description: 'Authenticated' } } },
    },
    '/api/auth/me': {
      get: {
        summary: 'Current user',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Current user' } },
      },
    },
    '/api/products': {
      get: {
        summary: 'List products',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'inStock', in: 'query', schema: { type: 'boolean' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price', '-price', 'name', 'createdAt'] } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Product list' } },
      },
      post: {
        summary: 'Create a product (admin)',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Created' } },
      },
    },
    '/api/products/{id}': {
      get: { summary: 'Get a product', responses: { '200': { description: 'Product' } } },
      put: {
        summary: 'Replace or update a product (admin)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Updated' } },
      },
      patch: {
        summary: 'Partially update a product (admin)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Updated' } },
      },
      delete: {
        summary: 'Delete a product (admin)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Deleted' } },
      },
    },
    '/api/categories': {
      get: { summary: 'List categories', responses: { '200': { description: 'Categories' } } },
    },
    '/api/orders': {
      get: {
        summary: 'List the current user orders',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Orders' } },
      },
      post: {
        summary: 'Place an order from cart items',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Order placed' } },
      },
    },
  },
};
