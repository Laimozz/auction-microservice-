# 🔨 Gavel — Online Auction Platform

Nền tảng đấu giá trực tuyến cho tài sản giá trị cao (nghệ thuật, cổ vật, trang sức), xây dựng theo kiến trúc **microservices** với Spring Boot, React, Docker Compose.

---

## 👥 Thành Viên Nhóm

| Họ Tên | MSSV | Vai Trò | Đóng Góp |
|---|---|---|---|
| Lưu Bảo Long | B22DCCN498 | Member | gateway, auth-service, item-service, selection-service |
| Nguyễn Hoàng Tân | B22DCCN714 | Member | Frontend, user-service, docs |
| Đào Ngọc Huy | B22DCCN378 | Member | auction-service, bid-service, docs |

---

## 🚀 Khởi Động Nhanh

### Yêu cầu

- [Docker Desktop](https://docs.docker.com/get-docker/) (bao gồm Docker Compose v2)
- [Git](https://git-scm.com/)

### Chạy toàn bộ hệ thống

```bash
# 1. Clone repo
git clone <repo-url>
cd mid-project-378714498

# 2. Tạo file cấu hình môi trường
cp .env.example .env   # chỉnh sửa nếu cần

# 3. Build và khởi động tất cả service
docker compose up --build

# 4. Truy cập ứng dụng
# http://localhost:18090   — Frontend (React)
# http://localhost:18080   — API Gateway
# http://localhost:18761   — Eureka Dashboard
```

> **Lần đầu build** mất khoảng 3–5 phút (tải Maven dependencies). Các lần sau nhanh hơn nhờ Docker layer cache.

### Tài khoản mặc định

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | ADMIN |

---

## 🏗️ Kiến Trúc Hệ Thống

```mermaid
graph TD
    Browser -->|HTTP REST| Frontend
    Browser -->|WebSocket STOMP| Frontend

    Frontend -->|api requests| Gateway
    Frontend -->|ws requests| BidService

    Gateway --> AuthService
    Gateway --> ItemService
    Gateway --> AuctionService
    Gateway --> UserService
    Gateway --> SelectionService
    Gateway --> BidService

    BidService -->|Feign| AuctionService
    SelectionService -->|Feign| BidService
    SelectionService -->|Feign| AuctionService
    SelectionService -->|Feign| UserService
    UserService -->|Feign| BidService

    AuthService --- AuthDB[(auth-db)]
    ItemService --- ItemDB[(item-db)]
    AuctionService --- AuctionDB[(auction-db)]
    UserService --- UserDB[(user-db)]
    SelectionService --- SelectionDB[(selection-db)]
    BidService --- BidDB[(bid-db)]
```

> 📖 Tài liệu kiến trúc đầy đủ: [`docs/architecture.md`](docs/architecture.md)

---

## ⚙️ Danh Sách Service

| Service | Trách Nhiệm | Tech Stack | Port |
|---|---|---|---|
| `frontend` | Giao diện React SPA | React + Vite + Nginx | **18090** |
| `gateway` | Xác thực JWT, định tuyến | Spring Cloud Gateway | **18080** |
| `eureka-server` | Service discovery | Spring Cloud Eureka | **18761** |
| `auth-service` | Đăng ký, đăng nhập, phát JWT | Spring Boot + PostgreSQL | 18081 |
| `item-service` | Quản lý sản phẩm, upload ảnh | Spring Boot + PostgreSQL + Cloudinary | 18082 |
| `auction-service` | Vòng đời phiên đấu giá, scheduler | Spring Boot + PostgreSQL | 18083 |
| `user-service` | Hồ sơ, lịch sử đấu giá | Spring Boot + PostgreSQL | 18084 |
| `selection-service` | Xác nhận kết quả, lộ thông tin người thắng | Spring Boot + PostgreSQL | 18085 |
| `bid-service` | Đặt giá realtime, anti-snipe, WebSocket | Spring Boot + PostgreSQL + STOMP | 18086 |

---

## ✨ Tính Năng Chính

### 👤 Người dùng (Seller & Bidder)
- Đăng ký / Đăng nhập bằng JWT
- Cập nhật hồ sơ cá nhân (SĐT, email bắt buộc trước khi đặt giá)
- Xem lịch sử các phiên đã tham gia

### 📦 Quản lý Sản phẩm
- Upload nhiều ảnh sản phẩm lên Cloudinary
- Admin duyệt / từ chối với lý do cụ thể
- Chỉ sản phẩm được duyệt (`APPROVED`) mới tạo được phiên đấu giá

### 🔨 Phiên Đấu Giá
- Tạo phiên từ item đã duyệt, thời gian tự động tính từ biến môi trường
- Vòng đời: `ACTIVE` → `ENDED` → `SELECTING` → `COMPLETED`
- Scheduler tự động đóng phiên khi hết giờ (quét mỗi 60 giây)
- Seller có thể kết thúc phiên thủ công sớm hơn

### ⚡ Đặt Giá Realtime
- Giá phải cao hơn giá hiện tại + bước giá tối thiểu
- Kết quả broadcast tức thì đến **tất cả** người xem qua **WebSocket STOMP**
- Bidder phải có đủ email và SĐT trước khi đặt giá
- Seller không thể tự đặt giá cho phiên của mình

### 🏆 Xác Nhận Kết Quả
- Seller xác nhận → hệ thống tự động chọn bidder giá cao nhất làm winner
- Sau khi xác nhận, seller xem được **SĐT và email** của người thắng
- Cập nhật trạng thái giao dịch: `PENDING` → `CONTACTED` → `COMPLETED` / `CANCELLED`

---

## 📁 Cấu Trúc Thư Mục

```
mid-project-378714498/
├── README.md                        # File này
├── docker-compose.yml               # Orchestration toàn bộ hệ thống
├── .env.example                     # Template biến môi trường
│
├── docs/                            # 📖 Tài liệu
│   ├── architecture.md              # Kiến trúc hệ thống, sơ đồ
│   ├── analysis-and-design.md       # Phân tích & thiết kế hướng dịch vụ
│   └── api-specs/                   # OpenAPI 3.0 specification
│       ├── auth-service.yaml
│       ├── item-service.yaml
│       ├── auction-service.yaml
│       ├── bid-service.yaml
│       ├── selection-service.yaml
│       └── user-service.yaml
│
├── frontend/                        # 🖥️ React SPA
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── pages/                   # AuctionList, AuctionDetail, Profile...
│       ├── components/              # Header, Footer, MainLayout
│       ├── apis/                    # Axios API calls
│       ├── hooks/                   # useBidSocket (WebSocket)
│       └── constants/               # Routes, API endpoints
│
└── services/                        # ⚙️ Backend microservices
    ├── euruka-server/
    ├── gateway/
    ├── auth-service/
    ├── item-service/
    ├── auction-service/
    ├── bid-service/
    ├── selection-service/
    └── user-service/
```

---

## 🔌 API Gateway & Bảo Mật

Mọi request đều đi qua `gateway` (:18080). Gateway sẽ:
1. Kiểm tra JWT trong header `Authorization: Bearer <token>`
2. Giải mã token, trích xuất `userId`, `username`, `role`
3. Gắn thêm header `X-User-Id`, `X-User-Username`, `X-User-Role` rồi forward tới service tương ứng

**Ngoại lệ — WebSocket:** `bid-service` expose WebSocket STOMP trực tiếp. Nginx proxy `/ws/*` thẳng đến `bid-service:8086/ws`, không qua Gateway.

---

## 🔑 Biến Môi Trường Quan Trọng

Tạo file `.env` từ `.env.example` và điền các giá trị:

| Biến | Mô tả | Mặc định |
|---|---|---|
| `JWT_SECRET` | Secret key ký JWT (dùng chung auth + gateway) | *(xem .env.example)* |
| `AUCTION_DURATION_SECONDS` | Thời gian mỗi phiên đấu giá | `3600` (1 giờ) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name để upload ảnh | *(cần điền)* |
| `CLOUDINARY_API_KEY` | Cloudinary API key | *(cần điền)* |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | *(cần điền)* |
| `FRONTEND_PORT` | Port expose frontend ra ngoài | `18090` |
| `GATEWAY_PORT` | Port expose gateway | `18080` |

---

## 📋 API Specifications

Xem đặc tả OpenAPI 3.0 đầy đủ trong [`docs/api-specs/`](docs/api-specs/):

| Service | Endpoint chính |
|---|---|
| **auth-service** | `POST /api/auth/register`, `POST /api/auth/login` |
| **item-service** | `POST /api/items`, `PUT /api/items/{id}/approve` |
| **auction-service** | `POST /api/auctions`, `GET /api/auctions`, `PUT /api/auctions/{id}/end` |
| **bid-service** | `POST /api/bids/{auctionId}`, `WS /topic/auctions/{id}` |
| **selection-service** | `POST /api/selections/{auctionId}/confirm`, `GET /api/selections/{id}/contact` |
| **user-service** | `GET /api/users/me`, `PUT /api/users/me`, `GET /api/users/me/auction-history`, `GET /api/users/{userID}/profile` |

---

## 🧪 Kiểm Tra Health

Mỗi service đều expose endpoint `GET /health` trả về `{"status": "ok"}`:

```bash
curl http://localhost:18081/health   # auth-service
curl http://localhost:18082/health   # item-service
curl http://localhost:18083/health   # auction-service
curl http://localhost:18084/health   # user-service
curl http://localhost:18085/health   # selection-service
curl http://localhost:18086/health   # bid-service
```

---

## 🔧 Lệnh Thường Dùng

```bash
# Khởi động toàn bộ (lần đầu hoặc sau khi thay đổi code)
docker compose up --build

# Chạy nền
docker compose up --build -d

# Rebuild chỉ một service cụ thể
docker compose up --build bid-service

# Xem log của một service
docker compose logs -f auction-service

# Dừng tất cả
docker compose down

# Xóa toàn bộ (bao gồm volumes/database)
docker compose down -v
```

---

## 📖 Tài Liệu

| Tài liệu | Mô tả |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | Kiến trúc tổng thể, sơ đồ luồng, database schema |
| [`docs/analysis-and-design.md`](docs/analysis-and-design.md) | Phân tích nghiệp vụ, thiết kế hướng dịch vụ, sequence diagrams |
| [`docs/api-specs/`](docs/api-specs/) | OpenAPI 3.0 cho từng service |

---

## ✅ Checklist Nộp Bài

- [x] `README.md` đã cập nhật thông tin nhóm, mô tả service, hướng dẫn sử dụng
- [x] Tất cả service khởi động bằng `docker compose up --build`
- [x] Mỗi service có `GET /health` trả về `{"status": "ok"}`
- [x] API documentation đầy đủ trong `docs/api-specs/`
- [x] Kiến trúc được mô tả trong `docs/architecture.md`
- [x] Phân tích & thiết kế trong `docs/analysis-and-design.md`
- [x] Không hardcode secret — dùng biến môi trường
- [x] Service giao tiếp qua Docker Compose DNS (không dùng `localhost`)
