'use client';

import { useState, useEffect } from 'react';
import { getStoredToken } from '@/lib/api-client';
import { Search, RefreshCw, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface KeycloakUserItem {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  enabled: boolean;
  createdTimestamp?: number;
  isAdmin: boolean;
  roles: string[];
}

export default function AdminUsersTab() {
  const [users, setUsers] = useState<KeycloakUserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const token = getStoredToken();
      const res = await fetch('/api/admin/users', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (data.success && data.users) {
        setUsers(data.users);
      } else {
        setMessage({ type: 'error', text: data.error || 'Lỗi khi tải danh sách người dùng' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Không thể kết nối đến máy chủ Keycloak Admin' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleAdmin = async (user: KeycloakUserItem) => {
    const newAdminState = !user.isAdmin;
    const confirmMsg = newAdminState
      ? `Bạn có chắc muốn cấp quyền Quản Trị Viên (Admin) cho tài khoản '${user.username}' không?`
      : `Bạn có chắc muốn gỡ quyền Admin của tài khoản '${user.username}' và chuyển về Học viên không?`;

    if (!window.confirm(confirmMsg)) return;

    setUpdatingUserId(user.id);
    setMessage(null);

    try {
      const token = getStoredToken();
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ userId: user.id, makeAdmin: newAdminState }),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id
              ? {
                  ...u,
                  isAdmin: newAdminState,
                  roles: newAdminState
                    ? Array.from(new Set([...u.roles, 'ROLE_ADMIN']))
                    : u.roles.filter((r) => r !== 'ROLE_ADMIN'),
                }
              : u
          )
        );
      } else {
        setMessage({ type: 'error', text: data.error || 'Thao tác thất bại' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Lỗi kết nối khi cập nhật quyền' });
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const adminCount = users.filter((u) => u.isAdmin).length;

  return (
    <div className="adm-root">
      {/* Editorial Header */}
      <header className="adm-header">
        <div>
          <div className="adm-eyebrow">IDENTITY &amp; ACCESS MANAGEMENT</div>
          <h1 className="adm-h1">Quản lý học viên &amp; Phân quyền</h1>
        </div>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{isLoading ? '—' : users.length}</div>
            <div className="adm-stat-label">tổng tài khoản</div>
          </div>
          <div>
            <div className="adm-stat-num">{isLoading ? '—' : adminCount}</div>
            <div className="adm-stat-label">quản trị viên</div>
          </div>
          <div>
            <div className="adm-stat-num">jhipster</div>
            <div className="adm-stat-label">realm keycloak</div>
          </div>
        </div>
      </header>

      {/* Toolbar / Search & Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-[#D5D9D2]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#5A6168] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Lọc theo username, họ tên hoặc email..."
            className="adm-input pl-8 w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={isLoading}
            className="adm-btn"
            title="Đồng bộ lại danh sách từ Keycloak"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới dữ liệu</span>
          </button>
        </div>
      </div>

      {/* Feedback banner */}
      {message && (
        <div
          className={`mt-4 p-3 border flex items-center gap-2 text-xs adm-font-mono ${
            message.type === 'success'
              ? 'bg-[#E6F4F1] border-[#0F6B5C] text-[#0F6B5C]'
              : 'bg-[#F7E8E8] border-[#9E2A2B] text-[#9E2A2B]'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      {/* Section: User Registry */}
      <section className="adm-section mt-8">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh sách tài khoản Keycloak IAM</h2>
          <span className="adm-count">
            {filteredUsers.length} tài khoản hiển thị
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-[#5A6168] adm-font-mono">
            <Loader2 className="w-5 h-5 animate-spin text-[#14171A]" />
            <span>Đang nạp danh sách tài khoản từ Keycloak Master (:9080)...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#5A6168] adm-font-mono">
            Không tìm thấy tài khoản phù hợp với từ khóa tìm kiếm.
          </div>
        ) : (
          filteredUsers.map((u) => {
            const isUpdating = updatingUserId === u.id;
            const initial = (u.firstName?.[0] || u.username[0] || 'U').toUpperCase();
            return (
              <div
                key={u.id}
                className="adm-row"
                style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) 140px 100px 160px' }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 flex items-center justify-center adm-font-mono text-xs font-semibold shrink-0 ${
                      u.isAdmin
                        ? 'bg-[#14171A] text-[#FFFFFF]'
                        : 'bg-[#EAECE6] text-[#14171A] border border-[#D5D9D2]'
                    }`}
                  >
                    {initial}
                  </div>
                  <div>
                    <div className="adm-name">{u.username}</div>
                    <div className="adm-desc">{u.fullName || 'Học viên'}</div>
                  </div>
                </div>

                <div className="adm-font-mono text-xs text-[#3B4248] truncate">
                  {u.email || '—'}
                </div>

                <div>
                  {u.isAdmin ? (
                    <span className="adm-badge adm-badge-admin">ROLE_ADMIN</span>
                  ) : (
                    <span className="adm-badge">ROLE_USER</span>
                  )}
                </div>

                <div className="adm-status">
                  <span className="adm-dot" />
                  {u.enabled ? 'Kích hoạt' : 'Khóa'}
                </div>

                <div className="text-right">
                  {isUpdating ? (
                    <span className="adm-font-mono text-xs text-[#5A6168]">Đang lưu...</span>
                  ) : u.username === 'admin' ? (
                    <span className="adm-font-mono text-[11px] text-[#5A6168]">Root Admin</span>
                  ) : u.isAdmin ? (
                    <button
                      type="button"
                      onClick={() => handleToggleAdmin(u)}
                      className="adm-font-mono text-xs text-[#9E2A2B] hover:underline cursor-pointer"
                    >
                      Hạ quyền Admin
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleAdmin(u)}
                      className="adm-lnk"
                    >
                      Cấp quyền Admin →
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
