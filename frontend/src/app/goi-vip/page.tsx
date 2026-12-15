'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import LoginModal from '@/components/account/LoginModal';
import { getStoredToken } from '@/lib/api-client';
import { checkCoupon, fetchMySubscription, fetchPlans, paymentErrorMessage, startCheckout, startTrial } from '@/services/paymentService';
import type { MySubscriptionDTO, PaymentMethod, PlanDTO } from '@/types/backend';

const PAYMENT_METHODS: { method: PaymentMethod; label: string }[] = [
  { method: 'VNPAY', label: 'Thanh toán VNPay' },
  { method: 'MOMO', label: 'Thanh toán MoMo' },
];

const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

export default function VipPlansPage() {
  const [plans, setPlans] = useState<PlanDTO[] | null>(null);
  const [subscription, setSubscription] = useState<MySubscriptionDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buying, setBuying] = useState<{ planId: number; method: PaymentMethod } | null>(null);
  const [loginFor, setLoginFor] = useState<{ planId: number; method: PaymentMethod } | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; percentOff: number } | null>(null);
  const [trialStarting, setTrialStarting] = useState(false);

  const applyCoupon = async () => {
    setError(null);
    if (!couponInput.trim()) {
      setCoupon(null);
      return;
    }
    if (!getStoredToken()) {
      setError('Vui lòng đăng nhập để dùng mã giảm giá.');
      return;
    }
    try {
      setCoupon(await checkCoupon(couponInput));
    } catch (err) {
      setCoupon(null);
      setError(paymentErrorMessage(err));
    }
  };

  const beginTrial = async () => {
    setError(null);
    setTrialStarting(true);
    try {
      setSubscription(await startTrial());
    } catch (err) {
      setError(paymentErrorMessage(err));
    } finally {
      setTrialStarting(false);
    }
  };

  useEffect(() => {
    fetchPlans()
      .then(setPlans)
      .catch(() => {
        setPlans([]);
        setError('Không tải được danh sách gói. Vui lòng thử lại sau.');
      });
    if (getStoredToken()) {
      fetchMySubscription()
        .then(setSubscription)
        .catch(() => setSubscription(null));
    }
  }, []);

  const buy = async (planId: number, method: PaymentMethod) => {
    setError(null);
    if (!getStoredToken()) {
      setLoginFor({ planId, method });
      return;
    }
    setBuying({ planId, method });
    try {
      const { paymentUrl } = await startCheckout(planId, coupon?.code, method);
      window.location.assign(paymentUrl);
    } catch (err) {
      setError(paymentErrorMessage(err));
      setBuying(null);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
      <Navbar />
      <main className="w-full flex-1 max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold tracking-tight">Gói VIP</h1>
        <p className="mt-3 max-w-prose text-base leading-relaxed text-slate-600">
          Làm đề, chấm điểm và xem đáp án luôn miễn phí. VIP mở thêm lời giải chi tiết, lời thoại khi xem lại bài thi và học từ vựng không giới hạn số từ mới mỗi ngày.
        </p>

        {subscription?.active && subscription.expiresAt && (
          <p className="mt-4 text-sm font-semibold text-emerald-700">
            Bạn đang là VIP đến hết ngày {new Date(subscription.expiresAt).toLocaleDateString('vi-VN')}. Mua thêm sẽ cộng dồn thời hạn.
          </p>
        )}
        {getStoredToken() && subscription && !subscription.status && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-slate-800">
            <span className="min-w-0 flex-1">Dùng thử VIP miễn phí 7 ngày, mỗi tài khoản một lần.</span>
            <button
              type="button"
              onClick={beginTrial}
              disabled={trialStarting}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {trialStarting && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              Dùng thử
            </button>
          </div>
        )}
        <div className="mt-6 flex max-w-md items-center gap-2">
          <label htmlFor="coupon" className="sr-only">Mã giảm giá</label>
          <input
            id="coupon"
            value={couponInput}
            onChange={(e) => {
              setCouponInput(e.target.value);
              setCoupon(null);
            }}
            placeholder="Mã giảm giá"
            maxLength={50}
            className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          />
          <button type="button" onClick={applyCoupon} className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Áp dụng
          </button>
        </div>
        {coupon && <p className="mt-2 text-sm font-semibold text-emerald-700">Đã áp dụng mã {coupon.code}: giảm {coupon.percentOff}%.</p>}
        {error && (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        {plans === null ? (
          <Loader2 aria-label="Đang tải" className="mt-10 h-8 w-8 animate-spin text-blue-600" />
        ) : plans.length === 0 ? (
          !error && <p className="mt-10 text-slate-600">Hiện chưa có gói nào được mở bán.</p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {plans.map((plan) => (
              <li key={plan.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold">{plan.name}</h2>
                <p className="mt-2 text-2xl font-bold tabular-nums">
                  {coupon ? VND.format(Math.round((plan.price * (100 - coupon.percentOff)) / 100)) : VND.format(plan.price)}
                  {coupon && <span className="ml-2 text-sm font-medium text-slate-500 line-through">{VND.format(plan.price)}</span>}
                </p>
                <p className="text-sm text-slate-500">{plan.durationDays} ngày</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                  {(plan.features ?? '').split('\n').filter(Boolean).map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {PAYMENT_METHODS.map(({ method, label }) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => buy(plan.id, method)}
                      disabled={buying !== null}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      {buying?.planId === plan.id && buying.method === method && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                      {label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />

      <LoginModal
        isOpen={loginFor !== null}
        onClose={() => setLoginFor(null)}
        onLoginSuccess={() => {
          const pending = loginFor;
          setLoginFor(null);
          if (pending) buy(pending.planId, pending.method);
        }}
      />
    </div>
  );
}
