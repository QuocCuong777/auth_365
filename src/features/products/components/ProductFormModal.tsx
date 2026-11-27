import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '@/shared/components/ui/Modal';
import { PRODUCT_CATEGORIES, type Product, type ProductPayload } from '../types/product.types';

const productSchema = z.object({
  name: z.string().min(2, 'Tên sản phẩm tối thiểu 2 ký tự.'),
  category: z.string().min(1, 'Vui lòng chọn danh mục.'),
  price: z.number({ message: 'Vui lòng nhập giá hợp lệ.' }).min(1000, 'Giá tối thiểu 1.000₫.'),
  stock: z
    .number({ message: 'Vui lòng nhập tồn kho hợp lệ.' })
    .int('Tồn kho phải là số nguyên.')
    .min(0, 'Tồn kho không âm.'),
  description: z.string().min(5, 'Mô tả tối thiểu 5 ký tự.'),
});

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: Product | null;
  onSubmit: (payload: ProductPayload) => Promise<void>;
  isSubmitting: boolean;
}

export function ProductFormModal({
  isOpen,
  onClose,
  initialProduct,
  onSubmit,
  isSubmitting,
}: ProductFormModalProps) {
  const isEditing = Boolean(initialProduct);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductPayload>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      category: PRODUCT_CATEGORIES[0],
      price: 0,
      stock: 1,
      description: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        initialProduct
          ? {
              name: initialProduct.name,
              category: initialProduct.category,
              price: initialProduct.price,
              stock: initialProduct.stock,
              description: initialProduct.description,
            }
          : {
              name: '',
              category: PRODUCT_CATEGORIES[0],
              price: 1000000,
              stock: 10,
              description: '',
            }
      );
    }
  }, [initialProduct, isOpen, reset]);

  const handleFormSubmit = async (values: ProductPayload) => {
    await onSubmit(values);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Modal.Header>{isEditing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</Modal.Header>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <Modal.Body>
          <div className="space-y-4">
            <div>
              <label htmlFor="prd-name" className="mb-1 block text-sm font-medium text-slate-700">
                Tên sản phẩm
              </label>
              <input
                id="prd-name"
                {...register('name')}
                placeholder="VD: MacBook Air M3"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prd-category"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Danh mục
                </label>
                <select
                  id="prd-category"
                  {...register('category')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prd-stock"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Tồn kho
                </label>
                <input
                  id="prd-stock"
                  type="number"
                  {...register('stock', { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
                {errors.stock && (
                  <p className="mt-1 text-xs text-rose-600">{errors.stock.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="prd-price" className="mb-1 block text-sm font-medium text-slate-700">
                Giá bán (VNĐ)
              </label>
              <input
                id="prd-price"
                type="number"
                {...register('price', { valueAsNumber: true })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price.message}</p>}
            </div>

            <div>
              <label htmlFor="prd-desc" className="mb-1 block text-sm font-medium text-slate-700">
                Mô tả
              </label>
              <textarea
                id="prd-desc"
                rows={3}
                {...register('description')}
                placeholder="Thông số kỹ thuật hoặc mô tả ngắn..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
              )}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Đang lưu...' : isEditing ? 'Cập nhật' : 'Tạo mới'}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
