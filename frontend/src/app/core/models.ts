export type UserRole = 'user' | 'admin';
export type ThemePreference = 'system' | 'light' | 'dark';
export type ProductSort = 'price' | '-price' | 'name' | 'createdAt';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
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

export interface PaginatedProducts {
  data: Product[];
  page: number;
  limit: number;
  total: number;
}

export interface ProductQuery {
  search?: string;
  category?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean | null;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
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

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: { path: string; message: string }[];
  };
  message?: string;
}

export interface ProductDraft {
  name: string;
  price: number;
  description: string;
  quantity: number;
  category: string;
  imageUrl: string;
}
