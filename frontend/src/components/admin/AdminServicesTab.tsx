'use client';

/**
 * AdminServicesTab — bản code khớp 1:1 với demo trên canvas.
 * CSS được giữ nguyên từ demo (scope bằng tiền tố "svc-"), font tải qua Google Fonts
 * nên không cần cấu hình thêm trong layout.
 */

type Group = 'Gateway' | 'Business' | 'IAM' | 'Infra';

interface ServiceItem {
  name: string;
  group: Group;
  port: number;
  tech: string;
  status: 'online' | 'warning';
  uptime: string;
  url?: string;
  description: string;
}

const GROUPS: { key: Group; title: string }[] = [
  { key: 'Gateway', title: 'Cổng vào' },
  { key: 'Business', title: 'Dịch vụ nghiệp vụ' },
  { key: 'IAM', title: 'Bảo mật và định danh' },
  { key: 'Infra', title: 'Hạ tầng' },
];

const SERVICES_DATA: ServiceItem[] = [
  {
    name: 'API Gateway',
    group: 'Gateway',
    port: 8080,
    tech: 'Spring Cloud Gateway · WebFlux',
    status: 'online',
    uptime: '99.98%',
    url: 'http://localhost:8080',
    description: 'Cổng định tuyến trung tâm, Token Relay và Circuit Breaker',
  },
  {
    name: 'User Service',
    group: 'Business',
    port: 8081,
    tech: 'Spring Boot 3.4 · MySQL · Redis',
    status: 'online',
    uptime: '99.95%',
    description: 'Thông tin học viên và hồ sơ cá nhân',
  },
  {
    name: 'Exam Service',
    group: 'Business',
    port: 8082,
    tech: 'Spring Boot 3.4 · MySQL · Audio Storage',
    status: 'online',
    uptime: '99.99%',
    description: 'Ngân hàng đề TOEIC, âm thanh Part 1–4, chấm điểm tự động',
  },
  {
    name: 'Course Service',
    group: 'Business',
    port: 8083,
    tech: 'Spring Boot 3.4 · MySQL · Redis',
    status: 'online',
    uptime: '99.92%',
    description: 'Lộ trình bài giảng, chương học, tiến độ học viên',
  },
  {
    name: 'Subscription Service',
    group: 'Business',
    port: 8084,
    tech: 'Spring Boot 3.4 · MySQL',
    status: 'online',
    uptime: '99.90%',
    description: 'Gói thi thử VIP và thời hạn tài khoản',
  },
  {
    name: 'Payment Service',
    group: 'Business',
    port: 8085,
    tech: 'Spring Boot 3.4 · MySQL · Kafka Producer',
    status: 'online',
    uptime: '99.95%',
    description: 'Thanh toán VnPay / Momo, xử lý giao dịch',
  },
  {
    name: 'Notification Service',
    group: 'Business',
    port: 8086,
    tech: 'Spring Boot 3.4 · Kafka Consumer · Mail',
    status: 'online',
    uptime: '99.90%',
    description: 'Thông báo kết quả thi và nhắc học qua sự kiện Kafka',
  },
  {
    name: 'Keycloak IAM',
    group: 'IAM',
    port: 9080,
    tech: 'Keycloak 26.7.2 · OAuth2 / OIDC',
    status: 'online',
    uptime: '100.0%',
    url: 'http://localhost:9080/admin/master/console/#/jhipster',
    description: 'Máy chủ định danh trung tâm, Realm jhipster',
  },
  {
    name: 'Consul Service Discovery',
    group: 'Infra',
    port: 8500,
    tech: 'HashiCorp Consul 2.0.3',
    status: 'online',
    uptime: '100.0%',
    url: 'http://localhost:8500',
    description: 'Khám phá dịch vụ và cấu hình phân tán',
  },
  {
    name: 'Kafka Message Broker',
    group: 'Infra',
    port: 9092,
    tech: 'Apache Kafka 3.8.0',
    status: 'online',
    uptime: '100.0%',
    url: 'http://localhost:8989',
    description: 'Hàng đợi sự kiện: payment-completed, exam-finished',
  },
  {
    name: 'MySQL Database Cluster',
    group: 'Infra',
    port: 3306,
    tech: 'MySQL 8.4 Enterprise Container',
    status: 'online',
    uptime: '100.0%',
    description: 'Lưu trữ đề thi, tài khoản, giao dịch',
  },
  {
    name: 'Redis Cache Server',
    group: 'Infra',
    port: 6379,
    tech: 'Redis 8.10.1 in-memory',
    status: 'online',
    uptime: '100.0%',
    description: 'Bộ nhớ đệm L2 tăng tốc truy vấn đề thi và phiên',
  },
];

export default function AdminServicesTab() {
  const online = SERVICES_DATA.filter((s) => s.status === 'online').length;
  const lowestUptime = SERVICES_DATA.reduce(
    (min, s) => (parseFloat(s.uptime) < parseFloat(min) ? s.uptime : min),
    SERVICES_DATA[0].uptime,
  );

  return (
    <div className="svc-root">
        <header className="svc-header">
          <div>
            <div className="svc-mono svc-eyebrow">Hệ thống luyện thi TOEIC</div>
            <h1 className="svc-h1">Giám sát hạ tầng Microservices</h1>
          </div>
          <div className="svc-stats">
            <div>
              <div className="svc-mono svc-stat-num">
                {online}/{SERVICES_DATA.length}
              </div>
              <div className="svc-stat-label">thành phần online</div>
            </div>
            <div>
              <div className="svc-mono svc-stat-num">{lowestUptime}</div>
              <div className="svc-stat-label">uptime thấp nhất</div>
            </div>
          </div>
        </header>

        {GROUPS.map(({ key, title }) => {
          const rows = SERVICES_DATA.filter((s) => s.group === key);
          return (
            <section key={key} className="svc-section">
              <div className="svc-section-head">
                <h2 className="svc-h2">{title}</h2>
                <span className="svc-mono svc-count">{rows.length} dịch vụ</span>
              </div>

              {rows.map((svc) => (
                <div key={svc.name} className="svc-row">
                  <div>
                    <div className="svc-name">{svc.name}</div>
                    <div className="svc-desc">{svc.description}</div>
                  </div>
                  <div className="svc-mono svc-tech">{svc.tech}</div>
                  <div className="svc-mono svc-num">:{svc.port}</div>
                  <div className="svc-mono svc-num">{svc.uptime}</div>
                  <div className={`svc-status${svc.status === 'warning' ? ' warn' : ''}`}>
                    <span aria-hidden="true" className="svc-dot" />
                    {svc.status === 'online' ? 'Online' : 'Cảnh báo'}
                  </div>
                  {svc.url ? (
                    <a className="svc-lnk" href={svc.url} target="_blank" rel="noreferrer">
                      Mở console →
                    </a>
                  ) : (
                    <span className="svc-internal">Nội bộ</span>
                  )}
                </div>
              ))}
            </section>
          );
        })}
      </div>
  );
}
