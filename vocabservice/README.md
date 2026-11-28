# vocab-service

Từ vựng TOEIC: flashcard ôn tập ngắt quãng (Leitner 5 hộp), luyện tập trắc nghiệm, thử thách hằng ngày, XP, bảng xếp hạng và thống kê cá nhân.
Java 25, Spring Boot 4.1, MySQL 8 + Flyway, Caffeine. Không dùng Redis/Kafka/WebSocket.

## Chạy local

Dùng MySQL 8 sẵn có trên máy (cổng 3306); database `vocabservice` được tạo tự động khi chạy lần đầu.

```bash
./mvnw spring-boot:run   # profile dev, cổng 8087 (mật khẩu MySQL dev mặc định 123456)
```

Profile `dev` mặc định: `root@localhost:3306/vocabservice`, issuer `http://localhost:9080/realms/jhipster` (Keycloak của dự án),
đăng ký Consul tại `localhost:8500`. Chạy độc lập không có Consul: `CONSUL_ENABLED=false ./mvnw spring-boot:run`.

Qua gateway, frontend gọi `/api/vocab/**` (route `vocabservice-route`, cân bằng tải qua Consul).

Test (cần Docker cho Testcontainers, dùng image `mysql:8.4`): `./mvnw verify`

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VOCAB_DB_URL` | `jdbc:mysql://localhost:3306/vocabservice?createDatabaseIfNotExist=true&...` | JDBC URL (MySQL 8.0.19+) |
| `VOCAB_DB_USERNAME` / `VOCAB_DB_PASSWORD` | `root` / dev: `123456`, prod: bắt buộc | Tài khoản DB |
| `VOCAB_JWT_ISSUER_URI` | dev: realm `jhipster` local; prod: bắt buộc | Issuer phải khớp claim `iss` |
| `VOCAB_JWT_JWK_SET_URI` | `<issuer>/protocol/openid-connect/certs` | JWKS (mặc định theo Keycloak) |
| `VOCAB_JWT_AUDIENCES` | `account,api://default` | Token phải có ít nhất một `aud` trong danh sách |
| `CONSUL_ENABLED` / `CONSUL_HOST` / `CONSUL_PORT` | `true` / `localhost` / `8500` | Service discovery |
| `VOCAB_NEW_WORDS_PER_DAY` | `15` | Giới hạn thẻ mới/ngày |
| `VOCAB_PRACTICE_XP_DAILY_CAP` | `300` | Trần XP học/ôn/luyện tập mỗi ngày (thử thách không tính trần) |
| `VOCAB_CHALLENGE_MAX_DURATION` | `10m` | Thời gian tối đa từ lúc bắt đầu tới lúc nộp thử thách |
| `PORT` | `8087` | Cổng HTTP |
| `SPRING_PROFILES_ACTIVE` | `dev` (image Docker: `prod`) | `prod` bật log JSON (ECS) |

Kết nối luôn chạy với `connectionTimeZone=UTC`, `useAffectedRows=true` và mức cô lập `READ COMMITTED` (đặt trong `application.yml`, không phụ thuộc URL): các cột `DATETIME(6)` lưu UTC, và logic chống nộp trùng dựa vào số dòng bị ảnh hưởng.

`userId` lấy từ claim `sub`; tên hiển thị trên bảng xếp hạng lấy từ `name` / `given_name`, không có thì `User` + 4 ký tự cuối của `sub`. Không lưu email.

## Docker

```bash
docker build -t vocab-service .
docker run -p 8087:8087 \
  -e "VOCAB_DB_URL=jdbc:mysql://host.docker.internal:3306/vocabservice?createDatabaseIfNotExist=true" \
  -e VOCAB_DB_PASSWORD=... -e VOCAB_JWT_ISSUER_URI=... -e CONSUL_ENABLED=false vocab-service
```

Heap giới hạn `-Xmx256m` (đổi qua `JAVA_OPTS`), healthcheck `GET /management/health/liveness`.

## Ví dụ curl

```bash
TOKEN=...   # access token Keycloak
H="Authorization: Bearer $TOKEN"
B=http://localhost:8087/api/vocab

curl -H "$H" $B/topics
curl -H "$H" "$B/learn/new?topicId=1&limit=10"
curl -H "$H" -X POST $B/learn/2
curl -H "$H" "$B/review/due?limit=20"
curl -H "$H" -H 'Content-Type: application/json' -d '{"wordId":2,"rating":"GOOD"}' $B/review
curl -H "$H" -H 'Content-Type: application/json' -d '{"mode":"MEANING","size":10}' $B/practice/start
curl -H "$H" -H 'Content-Type: application/json' -d '{"answers":[{"questionId":1,"selectedIndex":2}]}' $B/practice/1/submit
curl -H "$H" $B/challenges/today
curl -H "$H" -X POST $B/challenges/1/start
curl -H "$H" -H 'Content-Type: application/json' -d '{"answers":[{"questionId":1,"selectedIndex":0,"timeMs":3200}]}' $B/challenges/1/submit
curl -H "$H" $B/xp/me
curl -H "$H" "$B/leaderboard?scope=week&limit=50"
curl -H "$H" $B/stats/me
```

Lỗi trả về dạng `application/problem+json`. Nộp lại bài đã nộp trả `409`; vượt rate limit trả `429`.
