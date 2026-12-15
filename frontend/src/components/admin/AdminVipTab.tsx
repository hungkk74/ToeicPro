'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  createCoupon,
  createPlan,
  fetchAllPlans,
  fetchCoupons,
  grantVip,
  paymentErrorMessage,
  setCouponActive,
  setPlanActive,
} from '@/services/paymentService';
import type { CouponDTO, PlanDTO } from '@/types/backend';
import AdminNotice, { Notice } from './AdminNotice';

const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

export default function AdminVipTab() {
  const [plans, setPlans] = useState<PlanDTO[]>([]);
  const [coupons, setCoupons] = useState<CouponDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);

  const reload = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([fetchAllPlans(), fetchCoupons()]);
      setPlans(p);
      setCoupons(c);
    } catch (err) {
      setNotice({ type: 'error', text: `Không tải được dữ liệu gói VIP: ${paymentErrorMessage(err)}` });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      setNotice({ type: 'success', text: success });
      await reload();
      return true;
    } catch (err) {
      setNotice({ type: 'error', text: paymentErrorMessage(err) });
      return false;
    }
  };

  const submitPlan = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const ok = await run(
      () =>
        createPlan({
          code: String(data.get('code')).trim(),
          name: String(data.get('name')).trim(),
          price: Number(data.get('price')),
          durationDays: Number(data.get('durationDays')),
          features: String(data.get('features') ?? '').trim() || undefined,
          isActive: true,
        }),
      'Đã tạo gói mới.',
    );
    if (ok) form.reset();
  };

  const submitCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const maxUses = String(data.get('maxUses') ?? '');
    const expires = String(data.get('expiresAt') ?? '');
    const ok = await run(
      () =>
        createCoupon({
          code: String(data.get('code')).trim(),
          percentOff: Number(data.get('percentOff')),
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : null,
          active: true,
        }),
      'Đã tạo mã giảm giá.',
    );
    if (ok) form.reset();
  };

  const submitGrant = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const userId = String(data.get('userId')).trim();
    const planId = Number(data.get('planId'));
    if (!window.confirm(`Tặng gói VIP cho tài khoản "${userId}"?`)) return;
    const ok = await run(() => grantVip(userId, planId), `Đã tặng VIP cho ${userId}.`);
    if (ok) form.reset();
  };

  return (
    <div className="adm-root">
      <header className="adm-header">
        <h1 className="adm-h1">Gói VIP</h1>
      </header>
      {notice && <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />}

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Gói bán</h2>
          <span className="adm-count">{plans.length} gói</span>
        </div>
        {loading ? (
          <p className="adm-empty">Đang tải...</p>
        ) : plans.length === 0 ? (
          <p className="adm-empty">Chưa có gói nào.</p>
        ) : (
          plans.map((plan) => (
            <div key={plan.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.4fr) 110px 120px' }}>
              <div className="min-w-0">
                <div className="adm-name truncate">{plan.name}</div>
                <div className="adm-desc">{plan.code}</div>
              </div>
              <div className="adm-meta">
                {VND.format(plan.price)} · {plan.durationDays} ngày
              </div>
              <div className="adm-meta">{plan.isActive ? 'Đang bán' : 'Ngừng bán'}</div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="adm-lnk"
                  onClick={() => run(() => setPlanActive(plan.id, !plan.isActive), plan.isActive ? 'Đã ngừng bán gói.' : 'Đã mở bán lại gói.')}
                >
                  {plan.isActive ? 'Ngừng bán' : 'Mở bán'}
                </button>
              </div>
            </div>
          ))
        )}
        <form onSubmit={submitPlan} className="mt-4 grid gap-2 sm:grid-cols-4">
          <input name="code" required maxLength={50} placeholder="Mã gói (VIP_30)" className="adm-input" aria-label="Mã gói" />
          <input name="name" required maxLength={100} placeholder="Tên gói" className="adm-input" aria-label="Tên gói" />
          <input name="price" required type="number" min={1000} step={1000} placeholder="Giá (VND)" className="adm-input" aria-label="Giá" />
          <input name="durationDays" required type="number" min={1} placeholder="Số ngày" className="adm-input" aria-label="Số ngày" />
          <textarea name="features" maxLength={255} rows={2} placeholder="Quyền lợi, mỗi dòng một mục" className="adm-input sm:col-span-3" aria-label="Quyền lợi" />
          <button type="submit" className="adm-btn adm-btn-primary">Thêm gói</button>
        </form>
      </section>

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Mã giảm giá</h2>
          <span className="adm-count">{coupons.length} mã</span>
        </div>
        {!loading && coupons.length === 0 && <p className="adm-empty">Chưa có mã giảm giá.</p>}
        {coupons.map((c) => (
          <div key={c.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.4fr) 110px 120px' }}>
            <div className="min-w-0">
              <div className="adm-name truncate">{c.code}</div>
              <div className="adm-desc">{c.expiresAt ? `Hết hạn ${new Date(c.expiresAt).toLocaleDateString('vi-VN')}` : 'Không hết hạn'}</div>
            </div>
            <div className="adm-meta">
              Giảm {c.percentOff}% · đã dùng {c.usedCount ?? 0}
              {c.maxUses ? `/${c.maxUses}` : ''}
            </div>
            <div className="adm-meta">{c.active ? 'Đang bật' : 'Đã tắt'}</div>
            <div className="flex justify-end">
              <button type="button" className="adm-lnk" onClick={() => run(() => setCouponActive(c.id!, !c.active), c.active ? 'Đã tắt mã.' : 'Đã bật mã.')}>
                {c.active ? 'Tắt' : 'Bật'}
              </button>
            </div>
          </div>
        ))}
        <form onSubmit={submitCoupon} className="mt-4 grid gap-2 sm:grid-cols-5">
          <input name="code" required pattern="[A-Za-z0-9_-]{3,50}" placeholder="Mã (TET2027)" className="adm-input" aria-label="Mã giảm giá" />
          <input name="percentOff" required type="number" min={1} max={99} placeholder="% giảm" className="adm-input" aria-label="Phần trăm giảm" />
          <input name="maxUses" type="number" min={1} placeholder="Số lượt (tuỳ chọn)" className="adm-input" aria-label="Số lượt tối đa" />
          <input name="expiresAt" type="date" className="adm-input" aria-label="Ngày hết hạn" />
          <button type="submit" className="adm-btn adm-btn-primary">Thêm mã</button>
        </form>
      </section>

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Tặng VIP</h2>
        </div>
        <p className="adm-desc">Cộng thời hạn của gói vào tài khoản (cộng dồn nếu đang là VIP). Không tạo giao dịch thanh toán.</p>
        <form onSubmit={submitGrant} className="mt-3 grid gap-2 sm:grid-cols-3">
          <input name="userId" required maxLength={36} placeholder="Tên đăng nhập" className="adm-input" aria-label="Tên đăng nhập" />
          <select name="planId" required className="adm-input" aria-label="Gói" defaultValue="">
            <option value="" disabled>Chọn gói</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.durationDays} ngày)</option>
            ))}
          </select>
          <button type="submit" className="adm-btn adm-btn-primary">Tặng VIP</button>
        </form>
      </section>
    </div>
  );
}
