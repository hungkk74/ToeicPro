import { NextRequest, NextResponse } from 'next/server';
import { getAdminToken, getKeycloakAdminUrl } from '@/lib/keycloak-admin';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 10;
const MAX_TRACKED_IPS = 10_000;
const attempts = new Map<string, { count: number; resetAt: number }>();

// ponytail: in-memory and per instance; move to the edge proxy or Redis if the frontend is scaled out.
function isRateLimited(request: NextRequest): boolean {
  // The last entry is the one appended by the nearest proxy; earlier ones are client-supplied.
  const ip = request.headers.get('x-forwarded-for')?.split(',').pop()?.trim() || 'unknown';
  const now = Date.now();
  if (attempts.size >= MAX_TRACKED_IPS) attempts.clear();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  return ++entry.count > RATE_LIMIT;
}

export async function POST(request: NextRequest) {
  try {
    if (isRateLimited(request)) {
      return NextResponse.json(
        { success: false, error: 'Bạn đăng ký quá nhiều lần, vui lòng thử lại sau ít phút.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { username, email, password, firstName, lastName } = body;

    // 1. Kiểm tra đầu vào hợp lệ
    // 36 is the width of the user_id columns that store the username.
    if (!username || typeof username !== 'string' || !/^[a-zA-Z0-9_.-]{3,36}$/.test(username.trim())) {
      return NextResponse.json(
        { success: false, error: 'Tên đăng nhập gồm 3-36 ký tự: chữ cái, số, dấu chấm, gạch dưới hoặc gạch nối.' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json(
        { success: false, error: 'Địa chỉ email không hợp lệ.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Mật khẩu phải có ít nhất 8 ký tự.' },
        { status: 400 }
      );
    }

    const keycloakBase = getKeycloakAdminUrl();

    const adminToken = await getAdminToken(keycloakBase);

    // 3. Gọi Keycloak Admin API tạo User trong Realm 'jhipster'
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    const createPayload = {
      username: cleanUsername,
      email: cleanEmail,
      firstName: (firstName || '').trim(),
      lastName: (lastName || '').trim(),
      enabled: true,
      emailVerified: false,
      credentials: [
        {
          type: 'password',
          value: password,
          temporary: false,
        },
      ],
      realmRoles: ['ROLE_USER'],
    };

    const createRes = await fetch(`${keycloakBase}/admin/realms/jhipster/users`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(createPayload),
      signal: AbortSignal.timeout(8000),
    });

    if (createRes.status === 201) {
      return NextResponse.json(
        {
          success: true,
          message: 'Tài khoản đã được tạo thành công!',
          username: cleanUsername,
        },
        { status: 201 }
      );
    }

    if (createRes.status === 409) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tên đăng nhập hoặc địa chỉ email đã tồn tại trong hệ thống.',
        },
        { status: 409 }
      );
    }

    const errorJson = await createRes.json().catch(() => null);
    const errorMessage =
      errorJson?.errorMessage ||
      errorJson?.error ||
      `Đăng ký thất bại với mã lỗi HTTP ${createRes.status}.`;

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: createRes.status }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Lỗi hệ thống';
    return NextResponse.json(
      {
        success: false,
        error: `Lỗi máy chủ nội bộ: ${msg}`,
      },
      { status: 500 }
    );
  }
}
