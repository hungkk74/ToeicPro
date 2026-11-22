'use client';

import { useState, useEffect } from 'react';
import { getStoredToken } from '@/lib/api-client';
import { Search, RefreshCw } from 'lucide-react';
import AdminNotice, { Notice } from './AdminNotice';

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
  const [message, setMessage] = useState<Notice | null>(null);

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
      <header className="adm-header">
        <h1 className="adm-h1">Tài khoản</h1>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{isLoading ? '—' : users.length}</div>
            <div className="adm-stat-label">tài khoản</div>
          </div>
          <div>
            <div className="adm-stat-num">{isLoading ? '—' : adminCount}</div>
            <div className="adm-stat-label">quản trị viên</div>
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Lọc tài khoản"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Lọc theo username, họ tên hoặc email..."
            className="adm-input pl-9 w-full"
          />
        </div>
        <button type="button" onClick={fetchUsers} disabled={isLoading} className="adm-btn" title="Tải lại danh sách từ Keycloak">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Tải lại</span>
        </button>
      </div>

      {message && <AdminNotice notice={message} onDismiss={() => setMessage(null)} />}

      <section className="adm-section">
        <div className="adm-section-head">
          <h2 className="adm-h2">Danh sách tài khoản</h2>
          <span className="adm-count">{filteredUsers.length} tài khoản</span>
        </div>

        {isLoading ? (
          <p className="adm-empty">Đang tải danh sách tài khoản từ Keycloak...</p>
        ) : users.length === 0 ? (
          <p className="adm-empty">Chưa tải được tài khoản nào. Xem thông báo lỗi phía trên, rồi bấm “Tải lại”.</p>
        ) : filteredUsers.length === 0 ? (
          <p className="adm-empty">Không có tài khoản nào khớp “{searchQuery}”.</p>
        ) : (
          filteredUsers.map((u) => {
            const isUpdating = updatingUserId === u.id;
            const initial = (u.firstName?.[0] || u.username[0] || 'U').toUpperCase();
            return (
              <div key={u.id} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 2.5fr) minmax(0, 2fr) 120px 100px 150px' }}>
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                      u.isAdmin ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="adm-name truncate">{u.username}</div>
                    {u.fullName && <div className="adm-desc truncate">{u.fullName}</div>}
                  </div>
                </div>

                <div className="adm-meta truncate">{u.email || '—'}</div>

                <div>
                  <span className={`adm-badge${u.isAdmin ? ' adm-badge-admin' : ''}`}>{u.isAdmin ? 'Quản trị viên' : 'Học viên'}</span>
                </div>

                <span className={`adm-status${u.enabled ? '' : ' danger'}`}>
                  <span className="adm-dot" aria-hidden="true" />
                  {u.enabled ? 'Hoạt động' : 'Đã khoá'}
                </span>

                <div className="text-right">
                  {isUpdating ? (
                    <span className="text-sm text-slate-500">Đang lưu...</span>
                  ) : u.username === 'admin' ? (
                    <span className="text-sm text-slate-400">Tài khoản gốc</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleAdmin(u)}
                      className={`adm-lnk${u.isAdmin ? ' adm-lnk-danger' : ''}`}
                    >
                      {u.isAdmin ? 'Gỡ quyền Admin' : 'Cấp quyền Admin'}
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
