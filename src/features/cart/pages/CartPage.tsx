import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/shared/utils/formatCurrency';
import { selectCartCount, selectCartTotal, useCartStore } from '../store/cartStore';

export function CartPage() {
  const items = useCartStore((s) => s.items);
  const totalCount = useCartStore(selectCartCount);
  const totalPrice = useCartStore(selectCartTotal);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const [checkedOut, setCheckedOut] = useState(false);

  const handleCheckout = () => {
    clearCart();
    setCheckedOut(true);
  };

  if (checkedOut) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-14 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 text-xl font-bold text-slate-900">Đặt hàng thành công!</h2>
        <p className="mt-1 text-sm text-slate-600">
          Giỏ hàng Zustand đã được làm mới và đồng bộ tức thì với thanh điều hướng.
        </p>
        <Link
          to="/products"
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Giỏ hàng ({totalCount})</h1>
          <p className="text-sm text-slate-500">
            Global state quản lý bởi Zustand + persist, đồng bộ xuyên suốt Header và các trang.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
          >
            Xóa toàn bộ giỏ
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">Giỏ hàng đang trống</p>
          <p className="mt-1 text-sm text-slate-500">
            Hãy thêm sản phẩm từ trang Danh sách sản phẩm để kiểm tra đồng bộ state.
          </p>
          <Link
            to="/products"
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Xem sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-semibold text-slate-900">{item.name}</h3>
                  <p className="text-sm font-medium text-indigo-600">
                    {formatCurrency(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Giảm số lượng"
                      className="p-2 text-slate-600 hover:text-slate-900"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Tăng số lượng"
                      className="p-2 text-slate-600 hover:text-slate-900"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="min-w-28 text-right text-sm font-bold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Xóa khỏi giỏ"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Tóm tắt đơn hàng</h2>
            <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tổng số lượng</span>
                <span className="font-medium text-slate-900">{totalCount} sản phẩm</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-medium text-emerald-600">Miễn phí</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
              <span>Tổng cộng</span>
              <span className="text-indigo-600">{formatCurrency(totalPrice)}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Xác nhận đặt hàng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
