import { apiClient } from '@/shared/lib/axios';
import type { PaginatedResponse } from '@/shared/types/common.types';
import type { Product, ProductFilters, ProductPayload } from '../types/product.types';

export const productApi = {
  async getProducts(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
    const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', {
      params: filters,
    });
    return data;
  },

  async getProductById(id: string): Promise<Product> {
    const { data } = await apiClient.get<Product>(`/products/${id}`);
    return data;
  },

  async createProduct(payload: ProductPayload): Promise<Product> {
    const { data } = await apiClient.post<Product>('/products', payload);
    return data;
  },

  async updateProduct(id: string, payload: ProductPayload): Promise<Product> {
    const { data } = await apiClient.put<Product>(`/products/${id}`, payload);
    return data;
  },

  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};
