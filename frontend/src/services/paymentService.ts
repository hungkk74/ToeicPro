import { ApiError, fetchApi } from '@/lib/api-client';
import type { CheckoutResponseDTO, CouponDTO, MySubscriptionDTO, OrderHistoryDTO, PaymentMethod, PaymentResultDTO, PlanDTO } from '@/types/backend';

const BASE = '/api/payment-transactions';

/** Plans on sale; anonymous, so admins see the same list as buyers. */
export async function fetchPlans(): Promise<PlanDTO[]> {
  const plans = await fetchApi<PlanDTO[]>('/api/plans?size=20&sort=price', { skipAuth: true });
  return plans.filter((plan) => plan.isActive);
}

export function fetchMySubscription(): Promise<MySubscriptionDTO> {
  return fetchApi<MySubscriptionDTO>('/api/subscriptions/me');
}

/** Creates an order for a plan with the chosen gateway and returns the URL to send the browser to. */
export function startCheckout(planId: number, couponCode?: string, gateway: PaymentMethod = 'VNPAY'): Promise<CheckoutResponseDTO> {
  return fetchApi<CheckoutResponseDTO>(`${BASE}/checkout`, {
    method: 'POST',
    body: JSON.stringify({ planId, couponCode: couponCode || null, gateway }),
  });
}

/** Rejects with the backend's Vietnamese reason (see paymentErrorMessage) when the code is not usable. */
export function checkCoupon(code: string): Promise<{ code: string; percentOff: number }> {
  return fetchApi(`${BASE}/coupons/check?code=${encodeURIComponent(code.trim())}`);
}

export function fetchMyOrders(page: number, size: number): Promise<OrderHistoryDTO[]> {
  return fetchApi<OrderHistoryDTO[]>(`${BASE}/my-orders?page=${page}&size=${size}`);
}

/** Free trial, once per account. */
export function startTrial(): Promise<MySubscriptionDTO> {
  return fetchApi<MySubscriptionDTO>('/api/subscriptions/me/trial', { method: 'POST' });
}

export function fetchAllPlans(): Promise<PlanDTO[]> {
  return fetchApi<PlanDTO[]>('/api/plans?size=50&sort=price');
}

export function createPlan(plan: Omit<PlanDTO, 'id'>): Promise<PlanDTO> {
  return fetchApi<PlanDTO>('/api/plans', { method: 'POST', body: JSON.stringify(plan) });
}

export function setPlanActive(id: number, isActive: boolean): Promise<PlanDTO> {
  return fetchApi<PlanDTO>(`/api/plans/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: JSON.stringify({ id, isActive }),
  });
}

export function fetchCoupons(): Promise<CouponDTO[]> {
  return fetchApi<CouponDTO[]>(`${BASE}/coupons?size=100&sort=id,desc`);
}

export function createCoupon(coupon: CouponDTO): Promise<CouponDTO> {
  return fetchApi<CouponDTO>(`${BASE}/coupons`, { method: 'POST', body: JSON.stringify(coupon) });
}

export function setCouponActive(id: number, active: boolean): Promise<CouponDTO> {
  return fetchApi<CouponDTO>(`${BASE}/coupons/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
}

export function grantVip(userId: string, planId: number): Promise<unknown> {
  return fetchApi('/api/subscriptions/grant', { method: 'POST', body: JSON.stringify({ userId, planId }) });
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
