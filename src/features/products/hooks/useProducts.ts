import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../api/productApi';
import { productKeys } from '../api/productKeys';
import type { ProductFilters, ProductPayload } from '../types/product.types';

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productApi.getProducts(filters),
    placeholderData: keepPreviousData,
  });
}

export function useProductDetail(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productApi.getProductById(id),
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProductPayload) => productApi.createProduct(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProductPayload }) =>
      productApi.updateProduct(id, payload),
    onSuccess: (updatedProduct) => {
      queryClient.setQueryData(productKeys.detail(updatedProduct.id), updatedProduct);
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productApi.deleteProduct(id),
    onSuccess: (_data, deletedId) => {
      queryClient.removeQueries({ queryKey: productKeys.detail(deletedId) });
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
