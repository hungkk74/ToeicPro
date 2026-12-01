import { ApiError, fetchApi } from '@/lib/api-client';
import type { CheckoutResponseDTO, PaymentResultDTO } from '@/types/backend';

const BASE = '/api/payment-transactions';

export type CheckoutTarget = { courseId: number } | { planId: number };

/** Creates a VNPay order and returns the URL to send the browser to. */
export function startCheckout(target: CheckoutTarget): Promise<CheckoutResponseDTO> {
  return fetchApi<CheckoutResponseDTO>(`${BASE}/checkout`, { method: 'POST', body: JSON.stringify(target) });
}

/** Forwards VNPay's return query string (checksum-protected) and gets the status recorded by the IPN. */
export function verifyVnpayReturn(queryString: string): Promise<PaymentResultDTO> {
  return fetchApi<PaymentResultDTO>(`${BASE}/vnpay-return${queryString}`, { skipAuth: true });
}

export function fetchMyOrder(orderCode: string): Promise<PaymentResultDTO> {
  return fetchApi<PaymentResultDTO>(`${BASE}/order/${encodeURIComponent(orderCode)}`);
}

/** Backend errors are ProblemDetail JSON; show their Vietnamese `detail` instead of the raw API message. */
export function paymentErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const body = err.message.slice(err.message.indexOf('{'));
    try {
      const detail = (JSON.parse(body) as { detail?: string }).detail;
      if (detail) return detail;
    } catch {
      // Not JSON: fall through to the generic message.
    }
    if (err.status === 401) return 'Vui lòng đăng nhập để thanh toán.';
  }
  return 'Không kết nối được cổng thanh toán. Vui lòng thử lại sau.';
}
