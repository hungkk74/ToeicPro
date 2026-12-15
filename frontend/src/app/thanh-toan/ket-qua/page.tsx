'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getStoredToken } from '@/lib/api-client';
import { fetchMyOrder, paymentErrorMessage, verifyVnpayReturn } from '@/services/paymentService';
import type { PaymentResultDTO } from '@/types/backend';

// The IPN usually lands within seconds of the redirect; poll briefly before showing "pending".
const POLL_DELAY_MS = 2000;
const POLL_ATTEMPTS = 5;

type ViewState =
  | { kind: 'loading' }
  | { kind: 'invalid' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; result: PaymentResultDTO; declined: boolean };

const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PaymentResultPage() {
  const [view, setView] = useState<ViewState>({ kind: 'loading' });

  useEffect(() => {
    const query = window.location.search;
    const params = new URLSearchParams(query);
    const isVnpay = Boolean(params.get('vnp_TxnRef'));
    const momoOrderId = params.get('orderId');
    if (!isVnpay && !momoOrderId) {
      setView({ kind: 'invalid' });
      return;
    }
    // Both gateways report a declined or cancelled payment on the redirect; no need to wait for the IPN then.
    // These redirect values are not trusted: the status shown always comes from the order recorded by the IPN.
    const declined = isVnpay ? params.get('vnp_ResponseCode') !== '00' : params.get('resultCode') !== '0';
    let cancelled = false;

    (async () => {
      try {
        // MoMo's return carries no checksum we verify, so the order is read as its owner, who must be signed in.
        let result = isVnpay ? await verifyVnpayReturn(query) : await fetchMyOrder(momoOrderId as string);
        for (let i = 0; i < POLL_ATTEMPTS && result.status === 'PENDING' && !declined && getStoredToken(); i++) {
          await sleep(POLL_DELAY_MS);
          if (cancelled) return;
          result = await fetchMyOrder(result.orderCode);
        }
        if (!cancelled) setView({ kind: 'done', result, declined });
      } catch (err) {
        if (!cancelled) setView({ kind: 'error', message: paymentErrorMessage(err) });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col">
      <Navbar />
      <main className="w-full flex-1 flex items-center justify-center px-4 py-20">
        <section
          aria-live="polite"
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        >
          <ResultContent view={view} />
        </section>
      </main>
      <Footer />
    </div>
  );
}

function ResultContent({ view }: { view: ViewState }) {
  if (view.kind === 'loading') {
    return (
      <>
        <Loader2 aria-hidden="true" className="mx-auto h-10 w-10 animate-spin text-blue-600" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Đang kiểm tra giao dịch…</h1>
      </>
    );
  }
  if (view.kind === 'invalid' || view.kind === 'error') {
    return (
      <>
        <XCircle aria-hidden="true" className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Không xác minh được giao dịch</h1>
        <p className="mt-2 text-sm text-slate-600">
          {view.kind === 'error' ? view.message : 'Thiếu thông tin giao dịch từ cổng thanh toán.'}
        </p>
        <BackLink />
      </>
    );
  }

  const { result, declined } = view;
  const details = (
    <dl className="mt-5 space-y-1.5 rounded-lg bg-slate-50 px-4 py-3 text-left text-sm">
      <div className="flex justify-between gap-4">
        <dt className="shrink-0 whitespace-nowrap text-slate-500">Mã đơn hàng</dt>
        <dd className="font-mono text-slate-900 break-all">{result.orderCode}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="shrink-0 whitespace-nowrap text-slate-500">Số tiền</dt>
        <dd className="font-semibold text-slate-900 tabular-nums">{VND.format(result.amount)}</dd>
      </div>
    </dl>
  );

  if (result.status === 'SUCCESS') {
    return (
      <>
        <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-green-600" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Thanh toán thành công</h1>
        <p className="mt-2 text-sm text-slate-600">
          Gói VIP sẽ được mở cho tài khoản của bạn trong giây lát.
        </p>
        {details}
        <BackLink label="Vào luyện thi" />
      </>
    );
  }
  if (result.status === 'PENDING' && !declined) {
    return (
      <>
        <Clock aria-hidden="true" className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Đang chờ cổng thanh toán xác nhận</h1>
        <p className="mt-2 text-sm text-slate-600">
          Kết quả thường được cập nhật trong vài phút. Bạn có thể tải lại trang này để kiểm tra.
        </p>
        {details}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Kiểm tra lại
        </button>
      </>
    );
  }
  return (
    <>
      <XCircle aria-hidden="true" className="mx-auto h-10 w-10 text-red-600" />
      <h1 className="mt-4 text-xl font-semibold text-slate-900">
        {result.status === 'REFUNDED' ? 'Giao dịch đã được hoàn tiền' : 'Thanh toán không thành công'}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {result.status === 'REFUNDED' ? 'Đơn hàng này đã được hoàn tiền.' : 'Giao dịch bị từ chối hoặc đã bị hủy. Bạn có thể thử lại.'}
      </p>
      {details}
      <BackLink />
    </>
  );
}

function BackLink({ label = 'Về trang chủ' }: { label?: string }) {
  return (
    <Link
      href="/"
      className="mt-6 inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
    >
      {label}
    </Link>
  );
}
