export const PRODUCT_CATEGORIES = [
  'Laptop',
  'Màn hình',
  'Phụ kiện',
  'Âm thanh',
  'Tablet',
  'Khác',
] as const;

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}
