import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useCartStore } from '@/features/cart';
import { formatCurrency, formatDateTime } from '@/shared/utils/formatCurrency';
import { useProductDetail } from '../hooks/useProducts';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const { data: product, isLoading, isError } = useProductDetail(id);
  const addItem = useCartStore((s) => s.addItem);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Đang tải chi tiết sản phẩm...
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-medium text-rose-700">Không tìm thấy sản phẩm này.</p>
        <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách sản phẩm
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.category}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{product.name}</h1>
            <p className="mt-1 text-xs text-slate-400">
              Cập nhật lần cuối: {formatDateTime(product.updatedAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-indigo-600">{formatCurrency(product.price)}</p>
            <p className="mt-1 text-xs text-slate-500">Còn lại: {product.stock} sản phẩm</p>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-6 text-sm leading-relaxed text-slate-700">
          {product.description}
        </p>

        <div className="mt-8">
          <button
            type="button"
            onClick={() =>
              addItem({
                id: product.id,
                name: product.name,
                category: product.category,
                price: product.price,
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <ShoppingCart className="h-4 w-4" />
            Thêm vào giỏ hàng
          </button>
        </div>
      </div>
    </div>
  );
}
