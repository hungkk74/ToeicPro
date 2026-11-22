'use client';

type Group = 'Gateway' | 'Business' | 'IAM' | 'Infra';

interface ServiceItem {
  name: string;
  group: Group;
  port: number;
  tech: string;
  url?: string;
  description: string;
}

const GROUPS: { key: Group; title: string }[] = [
  { key: 'Gateway', title: 'Cổng vào' },
  { key: 'Business', title: 'Dịch vụ nghiệp vụ' },
  { key: 'IAM', title: 'Định danh' },
  { key: 'Infra', title: 'Hạ tầng' },
];

// Static registry: ports from each service's application-dev.yml, versions from docker-compose images.
const SERVICES: ServiceItem[] = [
  { name: 'API Gateway', group: 'Gateway', port: 8080, tech: 'Spring Cloud Gateway', url: 'http://localhost:8080', description: 'Định tuyến request và chuyển tiếp token tới các service' },
  { name: 'User Service', group: 'Business', port: 8081, tech: 'Spring Boot 4.1', description: 'Hồ sơ học viên' },
  { name: 'Subscription Service', group: 'Business', port: 8082, tech: 'Spring Boot 4.1', description: 'Gói đăng ký và thời hạn, kích hoạt khi nhận sự kiện thanh toán' },
  { name: 'Payment Service', group: 'Business', port: 8083, tech: 'Spring Boot 4.1', description: 'Giao dịch VNPay, MoMo, ZaloPay, Stripe; phát sự kiện payment-completed' },
  { name: 'Exam Service', group: 'Business', port: 8084, tech: 'Spring Boot 4.1', description: 'Ngân hàng đề, chấm điểm, file audio/ảnh trên Cloudflare R2' },
  { name: 'Course Service', group: 'Business', port: 8085, tech: 'Spring Boot 4.1', description: 'Khóa học, chương, bài học và tiến độ học viên' },
  { name: 'Notification Service', group: 'Business', port: 8086, tech: 'Spring Boot 4.1', description: 'Thông báo và email từ sự kiện Kafka' },
  { name: 'Keycloak', group: 'IAM', port: 9080, tech: 'Keycloak 26.7.2', url: 'http://localhost:9080/admin/master/console/#/jhipster', description: 'Máy chủ OAuth2 / OIDC, realm jhipster' },
  { name: 'Consul', group: 'Infra', port: 8500, tech: 'Consul 2.0.3', url: 'http://localhost:8500', description: 'Service discovery và cấu hình; xem trạng thái health check thực tế ở đây' },
  { name: 'Kafka', group: 'Infra', port: 9092, tech: 'Apache Kafka 3.8.0', url: 'http://localhost:8989', description: 'Topic payment-completed, exam-finished, lesson-completed' },
  { name: 'MySQL', group: 'Infra', port: 3306, tech: 'MySQL 8.4', description: 'Cơ sở dữ liệu của các service' },
  { name: 'Redis', group: 'Infra', port: 6379, tech: 'Redis 8.10.1', description: 'Cache cho các service nghiệp vụ' },
];

export default function AdminServicesTab() {
  return (
    <div className="adm-root">
      <header className="adm-header">
        <div>
          <h1 className="adm-h1">Hạ tầng dịch vụ</h1>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            Danh sách cấu hình của hệ thống. Trang này không đo trạng thái chạy; xem tình trạng thực tế trên{' '}
            <a href="http://localhost:8500" target="_blank" rel="noreferrer" className="adm-lnk">
              Consul
            </a>
            .
          </p>
        </div>
        <div className="adm-stats">
          <div>
            <div className="adm-stat-num">{SERVICES.length}</div>
            <div className="adm-stat-label">thành phần</div>
          </div>
        </div>
      </header>

      {GROUPS.map(({ key, title }) => {
        const rows = SERVICES.filter((s) => s.group === key);
        return (
          <section key={key} className="adm-section">
            <div className="adm-section-head">
              <h2 className="adm-h2">{title}</h2>
              <span className="adm-count">{rows.length} thành phần</span>
            </div>

            {rows.map((svc) => (
              <div key={svc.name} className="adm-row" style={{ gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 1.4fr) 80px 110px' }}>
                <div className="min-w-0">
                  <div className="adm-name">{svc.name}</div>
                  <div className="adm-desc">{svc.description}</div>
                </div>
                <div className="adm-meta">{svc.tech}</div>
                <div className="adm-meta">:{svc.port}</div>
                <div className="text-right">
                  {svc.url ? (
                    <a className="adm-lnk" href={svc.url} target="_blank" rel="noreferrer">
                      Mở console
                    </a>
                  ) : (
                    <span className="text-sm text-slate-400">Nội bộ</span>
                  )}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
