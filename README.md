# TOEIC Pro — Nền tảng Luyện thi & Học TOEIC Trực tuyến

Hệ thống luyện thi TOEIC theo kiến trúc microservices: thi thử và chấm điểm, khóa học, từ vựng, gói VIP và thanh toán VNPay.

> Khóa học đã có backend và thanh toán, nhưng giao diện đang ẩn bằng cờ `COURSES_ENABLED` (`frontend/src/config/features.ts`).

---

## 1. Kiến trúc tổng thể

```mermaid
flowchart TB
    Browser(["Trình duyệt"])

    subgraph Edge["Tầng truy cập"]
        direction LR
        FE["frontend :3000<br/>Next.js 14"]
        GW["gateway :8080<br/>Spring Cloud Gateway"]
        KC["Keycloak :9080<br/>đăng nhập, JWT"]
    end

    subgraph Services["Tầng nghiệp vụ"]
        direction LR
        ES["examservice :8084<br/>đề thi, chấm điểm"]
        CS["courseservice :8085<br/>khóa học, tiến độ"]
        VS["vocabservice :8087<br/>từ vựng, XP"]
        PS["paymentservice :8083<br/>đơn hàng, VNPay"]
        SS["subscriptionservice :8082<br/>gói VIP"]
        US["userservice :8081<br/>hồ sơ"]
        NS["notificationservice :8086<br/>thông báo, email"]
    end

    Kafka[["Kafka :9092<br/>payment-completed, exam-finished"]]

    subgraph Data["Dữ liệu và hạ tầng"]
        direction LR
        DB[("MySQL<br/>một database mỗi service")]
        Redis[("Redis :6379<br/>cache")]
        Consul["Consul :8500<br/>service discovery"]
    end

    subgraph External["Dịch vụ ngoài"]
        direction LR
        VNPay["VNPay"]
        R2["Cloudflare R2 và Stream"]
        SMTP["SMTP"]
    end

    Browser -->|"trang web"| FE
    Browser -->|"REST + JWT"| GW
    FE -->|"SSR"| GW
    FE -->|"đăng nhập, quản trị user"| KC
    GW -->|"định tuyến /api/**"| Services

    ES -->|"exam-finished"| Kafka
    PS -->|"payment-completed"| Kafka
    Kafka --> SS
    Kafka --> NS

    Services --> Data

    PS <--> VNPay
    ES -->|"upload"| R2
    CS -->|"ký URL"| R2
    NS --> SMTP
    Browser -.->|"tải audio, ảnh, video"| R2
```

- Mũi tên nối với cả khối áp dụng cho các service bên trong. Mỗi service tự xác minh JWT với Keycloak và đăng ký vào Consul.
- `vocabservice` dùng Flyway và cache Caffeine, không dùng Redis/Kafka. Các service còn lại dùng Liquibase.
- `gateway` không có database, chỉ định tuyến và chuyển tiếp token.

## 2. Giao tiếp giữa các service

### Đồng bộ (REST qua Consul)

```mermaid
flowchart LR
    PS["paymentservice"] -->|"giá gói VIP"| SS["subscriptionservice"]
    PS -->|"giá khóa học"| CS["courseservice"]
    CS -->|"user còn VIP không?"| SS
```

### Bất đồng bộ (Kafka)

```mermaid
flowchart LR
    PS["paymentservice"] --> T1[["payment-completed-topic"]]
    ES["examservice"] --> T2[["exam-finished-topic"]]
    T1 -->|"đơn mua gói: kích hoạt VIP"| SS["subscriptionservice"]
    T1 -->|"đơn mua khóa học: ghi danh"| CS["courseservice"]
    T1 -->|"thông báo, biên lai"| NS["notificationservice"]
    T2 -->|"thông báo điểm thi"| NS
```

Consumer lỗi được retry rồi chuyển sang `<topic>.DLT`.

### Dịch vụ ngoài

| Dịch vụ | Dùng ở | Mục đích |
| :--- | :--- | :--- |
| VNPay | paymentservice | Thanh toán, IPN và trang trả về |
| Cloudflare R2 | examservice | Upload audio/ảnh đề thi; trình duyệt tải thẳng từ CDN |
| Cloudflare R2, Stream | courseservice | Ký URL tạm cho tài liệu và video bài giảng |
| SMTP | notificationservice | Gửi email (chỉ khi cấu hình `spring.mail.host`) |

---

## 3. Luồng nghiệp vụ

### 3.1. Tổng quan

```mermaid
flowchart TB
    Guest(["Khách"]) -->|"xem danh sách đề, lấy đề"| Exam
    Guest -->|"đăng ký, đăng nhập"| Learner(["Học viên"])

    subgraph Exam["Luyện đề thi (examservice)"]
        direction LR
        E1["Chọn đề"] --> E2["Làm bài"] --> E3["Nộp, chấm điểm"] --> E4["Xem lại, lịch sử"]
    end

    subgraph Vocab["Từ vựng (vocabservice)"]
        direction LR
        V1["Học từ mới"] --> V2["Ôn flashcard"] --> V3["Luyện tập, thử thách ngày"] --> V4["XP, bảng xếp hạng"]
    end

    Learner --> Exam
    Learner --> Vocab
    Learner --> Course
    E3 -->|"sự kiện kết quả"| Notify["Thông báo + email<br/>(notificationservice)"]

    subgraph Course["Khóa học (courseservice), giao diện đang ẩn"]
        direction LR
        C1["Mua khóa học hoặc có VIP"] --> C2["Ghi danh"] --> C3["Học bài, lưu tiến độ"]
    end

    Admin(["Admin"]) -->|"nhập đề, upload audio/ảnh, công bố"| Exam
    Admin -->|"cấp/gỡ quyền admin"| Users["Tài khoản (Keycloak)"]
```

| Nghiệp vụ | Trạng thái |
| :--- | :--- |
| Luyện đề, từ vựng, tài khoản | Đang dùng được |
| Thông báo | Có backend, frontend chưa có màn hình xem thông báo |
| Gói VIP | Có API, mở khóa toàn bộ khóa học; chưa có màn hình mua |
| Khóa học | Backend và mua lẻ qua VNPay đã có; trang `/khoa-hoc` hiển thị "Sắp ra mắt" |

### 3.2. Đăng nhập

```mermaid
sequenceDiagram
    participant B as Trình duyệt
    participant F as frontend
    participant K as Keycloak
    participant G as gateway
    participant S as service
    B->>F: POST /api/auth/login
    F->>K: password grant (client web_app)
    K-->>F: access token + refresh token
    F-->>B: token (lưu localStorage)
    B->>G: /api/** + Bearer JWT
    G->>S: chuyển tiếp kèm token
    S-->>B: dữ liệu (qua gateway)
    Note over B,F: Gặp 401 thì gọi /api/auth/refresh
```

Mỗi service tự xác minh JWT, kiểm tra `ROLE_ADMIN` và quyền sở hữu dữ liệu. `vocabservice` định danh user bằng claim `sub`, các service khác bằng `preferred_username` (tối đa 36 ký tự).

### 3.3. Luyện đề thi

```mermaid
flowchart TD
    A["Chọn đề đã công bố"] --> B["GET /api/exams/{id}/take<br/>đề không kèm đáp án, cache Redis"]
    B --> C["Làm bài, tiến độ lưu ở trình duyệt"]
    C -->|"chọn đáp án đầu tiên"| D["POST /api/exam-attempts<br/>tạo lượt làm, hủy lượt dở cũ cùng đề"]
    D --> E["POST /api/exam-attempts/{id}/submit<br/>nộp tay hoặc hết giờ"]
    E --> F["Khóa bản ghi, chấm Listening + Reading"]
    F --> G["Lưu kết quả"]
    G -->|"sau commit"| H[["exam-finished-topic"]]
    H --> I["Thông báo + email điểm"]
    G --> J{"Đã trả lời từ 80% số câu?"}
    J -->|"có"| K["Xem đáp án và lời giải"]
    J -->|"không"| L["Chỉ xem điểm"]
    D -.->|"bỏ dở quá 24 giờ"| M["Job dọn mỗi giờ xóa"]
```

Nộp lại một lượt đã nộp trả về kết quả cũ, không chấm lại.

### 3.4. Học từ vựng

```mermaid
flowchart TD
    A["Chọn chủ đề"] --> B["Học từ mới<br/>giới hạn số từ mỗi ngày"]
    B --> C["Từ vào hộp Leitner 1"]
    C --> D["Đến hạn: ôn flashcard"]
    D -->|"nhớ: lên hộp, giãn lịch ôn"| D
    D -->|"quên: ôn lại sớm"| D
    C --> E["Luyện tập trắc nghiệm<br/>ưu tiên từ hay sai"]
    F["Thử thách hằng ngày<br/>10 câu, mỗi người 1 lần"]
    B --> X["Cộng XP"]
    D --> X
    E --> X
    F --> X
    X --> R["Bảng xếp hạng tuần và toàn thời gian"]
```

XP từ học, ôn và luyện tập có trần mỗi ngày; thử thách không tính trần.

### 3.5. Thanh toán VNPay (khóa học, gói VIP)

```mermaid
sequenceDiagram
    participant B as Trình duyệt
    participant P as paymentservice
    participant V as VNPay
    participant K as Kafka
    participant C as subscription / course / notification
    B->>P: POST /api/payment-transactions/checkout
    P-->>B: URL thanh toán (đơn PENDING)
    B->>V: thanh toán
    V->>P: IPN (kiểm tra chữ ký, số tiền)
    P->>K: PaymentCompletedEvent (sau commit)
    K->>C: kích hoạt VIP hoặc ghi danh, thông báo
    V-->>B: quay về /thanh-toan/ket-qua
```

Sự kiện chưa được Kafka xác nhận sẽ được gửi lại mỗi 5 phút; consumer chống xử lý trùng theo mã đơn.

---

## 4. Cổng mạng

| Thành phần | Cổng | Ghi chú |
| :--- | :--- | :--- |
| frontend | 3000 | |
| gateway | 8080 | Cửa vào duy nhất của API |
| userservice … notificationservice | 8081–8086 | Chỉ trong mạng Docker |
| vocabservice | 8087 | **Chưa có trong `docker-compose-all.yml`**, chạy riêng (xem `vocabservice/README.md`) |
| Keycloak | 9080 | |
| MySQL, Redis, Consul, Kafka | 3306, 6379, 8500, 9092 | Chỉ mở ở `127.0.0.1` |
| Kafka UI | 8989 | Chỉ mở ở `127.0.0.1` |

## 5. Công nghệ

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS.
- **Backend:** Java 25, Spring Boot 4.1, JHipster 9 (gateway dùng WebFlux, không có database; `vocabservice` không dùng JHipster).
- **Dữ liệu:** MySQL 8.4 khi chạy local; code tương thích TiDB cho production.
- **Hạ tầng:** Keycloak 26, Consul 2.0, Kafka 3.8 (KRaft, 3 partition), Redis 8.10.
- **CI:** GitHub Actions build image bằng Jib, đẩy lên GHCR khi merge vào `main`.

## 6. Cấu trúc thư mục

```text
Toeic_Pro/
├── frontend/              # Next.js
├── gateway/               # API Gateway
├── userservice/
├── subscriptionservice/
├── paymentservice/
├── examservice/
├── courseservice/
├── notificationservice/
├── vocabservice/
├── docker/                # Script khởi tạo database MySQL
├── docker-compose-all.yml
├── docker-compose-kafka.yml
└── .doc/                  # Tài liệu, dữ liệu seed, Postman
```

## 7. Chạy hệ thống

Yêu cầu: Docker Compose, JDK 25, Node.js 20+.

Compose dùng image có sẵn trên máy (frontend tự build), nên build image backend trước:

```bash
for s in gateway userservice subscriptionservice paymentservice examservice courseservice notificationservice; do
  (cd $s && ./mvnw -Pprod -DskipTests verify jib:dockerBuild)
done
docker compose -f docker-compose-all.yml up -d
```

- Frontend: <http://localhost:3000>
- Gateway health: <http://localhost:8080/management/health>
- Consul: <http://localhost:8500>
- Keycloak: <http://localhost:9080> (mặc định `admin` / `admin`, chỉ dùng cho local)
- Kafka UI: <http://localhost:8989>

Chạy test: các service JHipster **bỏ qua test mặc định**.

```bash
./mvnw verify -DskipTests=false -DskipITs=false
```
