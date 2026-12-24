export type UserRole = 'user' | 'admin';

export interface UserRecord {
  id: number;
  username: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface PublicUser {
  id: number;
  username: string;
  role: UserRole;
  createdAt: string;
}

export interface ProductRecord {
  id: number;
  name: string;
  price: number;
  description: string;
  quantity: number;
  category: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  quantity: number;
  category: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListQuery {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: 'price' | '-price' | 'name' | 'createdAt';
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  data: Product[];
  page: number;
  limit: number;
  total: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export interface AuthTokenPayload {
  sub: number;
  username: string;
  role: UserRole;
}
