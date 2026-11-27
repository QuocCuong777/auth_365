import { useState } from 'react';
import { Eye, Pencil, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Can, PERMISSIONS } from '@/features/auth';
import { useCartStore } from '@/features/cart';
import { formatCurrency } from '@/shared/utils/formatCurrency';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { ProductFormModal } from '../components/ProductFormModal';
import {
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from '../hooks/useProducts';
import { PRODUCT_CATEGORIES, type Product, type ProductPayload } from '../types/product.types';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(1);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const addItem = useCartStore((s) => s.addItem);

  const { data, isLoading, isFetching, isError } = useProducts({
    search: search || undefined,
    category: category === 'ALL' ? undefined : category,
    page,
    limit: 6,
  });

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormModalOpen(true);
  };

  const handleSaveProduct = async (payload: ProductPayload) => {
    if (editingProduct) {
      await updateMutation.mutateAsync({ id: editingProduct.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    await deleteMutation.mutateAsync(deletingProduct.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý sản phẩm</h1>
          <p className="text-sm text-slate-500">
            Dữ liệu đồng bộ qua TanStack Query (cache &amp; invalidate tự động sau CRUD).
          </p>
        </div>

        <Can perform={PERMISSIONS.PRODUCT_CREATE}>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Thêm sản phẩm
          </button>
        </Can>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm kiếm tên sản phẩm, mô tả..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3.5 pl-10 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="ALL">Tất cả danh mục</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {isFetching && !isLoading && (
          <span className="text-xs font-medium text-indigo-600">Đang đồng bộ cache...</span>
        )}
      </div>

      {/* Table */}
      {isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          Không thể tải danh sách sản phẩm. Hãy đảm bảo Mock API server đang chạy ở cổng 4000.
        </div>
      ) : isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Đang tải dữ liệu sản phẩm...
        </div>
      ) : !data || data.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Không tìm thấy sản phẩm nào phù hợp.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Sản phẩm</th>
                  <th className="px-5 py-3.5">Danh mục</th>
                  <th className="px-5 py-3.5 text-right">Giá bán</th>
                  <th className="px-5 py-3.5 text-center">Tồn kho</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.data.map((product) => (
                  <tr key={product.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link
                        to={`/products/${product.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-slate-500">
                        {product.description}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-indigo-600">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/products/${product.id}`}
                          title="Xem chi tiết"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>

                        <button
                          type="button"
                          title="Thêm vào giỏ hàng"
                          onClick={() =>
                            addItem({
                              id: product.id,
                              name: product.name,
                              category: product.category,
                              price: product.price,
                            })
                          }
                          className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </button>

                        <Can perform={PERMISSIONS.PRODUCT_UPDATE}>
                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => openEditModal(product)}
                            className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        </Can>

                        <Can perform={PERMISSIONS.PRODUCT_DELETE}>
                          <button
                            type="button"
                            title="Xóa sản phẩm"
                            onClick={() => setDeletingProduct(product)}
                            className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
              <span>
                Trang {data.page} / {data.totalPages} (Tổng {data.total} sản phẩm)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-50"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-50"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Compound Component Modal: Create / Update */}
      <ProductFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        initialProduct={editingProduct}
        onSubmit={handleSaveProduct}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Compound Component Modal: Delete Confirm */}
      <DeleteConfirmModal
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
