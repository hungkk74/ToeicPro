'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { fetchMyOrders, fetchPlans } from '@/services/paymentService';
import type { OrderHistoryDTO, PaymentStatus } from '@/types/backend';

const PAGE_SIZE = 10;
const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const STATUS: Record<PaymentStatus, { label: string; className: string }> = {
  SUCCESS: { label: 'Thành công', className: 'text-emerald-700' },
  PENDING: { label: 'Chờ thanh toán', className: 'text-amber-700' },
  FAILED: { label: 'Thất bại', className: 'text-red-700' },
  CANCELLED: { label: 'Đã huỷ', className: 'text-slate-600' },
  REFUNDED: { label: 'Đã hoàn tiền', className: 'text-slate-600' },
};

export default function OrderHistory() {
  const [orders, setOrders] = useState<OrderHistoryDTO[]>([]);
  const [planNames, setPlanNames] = useState<Record<number, string>>({});
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (nextPage: number) => {
    setLoading(true);
    try {
      const rows = await fetchMyOrders(nextPage, PAGE_SIZE);
      setOrders((prev) => (nextPage === 0 ? rows : [...prev, ...rows]));
      setHasMore(rows.length === PAGE_SIZE);
      setPage(nextPage);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(0);
    // Plan names are decoration: a failure only falls back to a generic label.
    fetchPlans()
      .then((plans) => setPlanNames(Object.fromEntries(plans.map((p) => [p.id, p.name]))))
      .catch(() => undefined);
  }, [load]);

  return (
    <section aria-labelledby="order-history-title" className="mt-8">
      <h2 id="order-history-title" className="text-lg font-bold text-slate-900">
        Lịch sử giao dịch
      </h2>
      {failed && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">Không tải được lịch sử giao dịch. Vui lòng thử lại sau.</p>}
      {!failed && !loading && orders.length === 0 && <p className="mt-3 text-sm text-slate-600">Bạn chưa có giao dịch nào.</p>}
      {orders.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {orders.map((order) => (
            <li key={order.orderCode} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <div className="min-w-0">
                <div className="font-semibold text-slate-900">
                  {(order.planId != null && planNames[order.planId]) || 'Gói VIP'}
                  {order.couponCode && <span className="ml-2 text-xs font-medium text-slate-500">mã {order.couponCode}</span>}
                </div>
                <div className="text-xs text-slate-500">
                  {order.gateway === 'MOMO' ? 'MoMo' : 'VNPay'} · {order.orderCode} · {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : ''}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold tabular-nums">{VND.format(order.amount)}</div>
                <div className={`text-xs font-semibold ${STATUS[order.status]?.className ?? 'text-slate-600'}`}>
                  {STATUS[order.status]?.label ?? order.status}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {loading && <Loader2 aria-label="Đang tải" className="mt-3 h-5 w-5 animate-spin text-blue-600" />}
      {hasMore && !loading && (
        <button type="button" onClick={() => load(page + 1)} className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-800">
          Xem thêm
        </button>
      )}
    </section>
  );
}
