// src/types/index.ts

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  nickname: string; // เพิ่ม
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
  VENDOR = 'vendor',
  USER = 'user',
}

export interface User {
  id: number;
  nickname: string; // เพิ่ม
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  address: string | null;
  phone_number: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface ProductVariant {
  id: number;
  name: string;
  value: string;
  stock_quantity: number;
}

export interface ProductImage {
  id: number;
  url: string;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  category_id: number;
  category: Category;
  variants: ProductVariant[];
  stock_quantity: number;
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

export interface UpdateProductDto {
  title?: string;
  description?: string;
  price?: number;
  category_id?: number;
  stock_quantity?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  id: number;
  product_id: number;
  product: Product;
  quantity: number;
  price_at_purchase: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: OrderStatus;
  total_amount: number;
  discount_amount: number;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
  user?: Partial<User>;
}

export enum PromotionType {
  FIXED = 'fixed',
  PERCENTAGE = 'percentage',
}

export interface Promotion {
  id: number;
  code: string;
  description: string;
  type: PromotionType;
  value: number;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}