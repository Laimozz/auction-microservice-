# Kiến trúc hệ thống — Auction Platform

## 1. Overview

Hệ thống đấu giá trực tuyến cho phép người dùng đăng sản phẩm, tạo phiên đấu giá và tham gia đặt giá theo thời gian thực.

**Ba loại người dùng:**

| Vai trò | Mô tả |
|---|---|
| Guest (chưa đăng nhập) | Xem danh sách phiên |
| User (`ROLE_USER`) | Đăng sản phẩm, tạo phiên đấu giá, xác nhận kết quả, tham gia đấu giá |
| Admin (`ROLE_ADMIN`) | Duyệt / từ chối sản phẩm |

---

## 2. Phong cách kiến trúc

| Pattern | Áp dụng ở đâu |
|---|---|
| **Microservices** | Mỗi domain nghiệp vụ là một service độc lập |
| **API Gateway** | Một điểm vào duy nhất, xác thực JWT trước khi forward, truyền userID, role đến các service khác |
| **Database per Service** | Database riêng biệt, không service nào dùng chung DB |
| **Service Discovery** | Eureka Server, Eureka Client Discovery — các service đăng ký và tìm nhau qua DNS nội bộ |
| **Synchronous REST** | Feign Client cho giao tiếp inter-service |
| **Real-time WebSocket** | STOMP qua SockJS tại `bid-service` để broadcast bid |

---

## 3. Danh sách thành phần

| Container | Trách nhiệm | Tech Stack | Port |
|---|---|---|---|
| `frontend` | Giao diện người dùng | React + Vite + Nginx | 18090 |
| `gateway` | Xác thực JWT, định tuyến request | Spring Cloud Gateway + Spring Security | 18080 |
| `euruka-server` | Service registry | Spring Cloud Netflix Eureka | 18761 |
| `auth-service` | Đăng ký, đăng nhập, phát JWT | Spring Boot + PostgreSQL + Spring Security | 18081 |
| `item-service` | Quản lý sản phẩm, upload ảnh Cloudinary | Spring Boot + PostgreSQL + Cloudinary + Spring Security | 18082 |
| `auction-service` | Vòng đời phiên đấu giá, auto-close scheduler | Spring Boot + PostgreSQL + + Spring Security | 18083 |
| `user-service` | Hồ sơ cá nhân, lịch sử đấu giá | Spring Boot + PostgreSQL + Spring Security | 18084 |
| `selection-service` | Xác nhận kết quả, lộ thông tin liên hệ người thắng | Spring Boot + PostgreSQL + Spring Security | 18085 |
| `bid-service` | Đặt giá realtime, anti-snipe, WebSocket STOMP | Spring Boot + PostgreSQL + Spring Security | 18086 |

---

## 4. Sơ đồ kiến trúc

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

---

## 5. Giao tiếp giữa các service

### 5.1 Luồng chính qua API Gateway

Mọi request từ frontend đều đi qua `gateway` (port 18080). Gateway:
1. Kiểm tra JWT trong header `Authorization: Bearer <token>`
2. Giải mã token, trích xuất `userId`, `username`, `role`
3. Gắn thêm header `X-User-Id`, `X-User-Username`, `X-User-Role` rồi forward đến service tương ứng

### 5.2 WebSocket (ngoại lệ)

`bid-service` expose WebSocket STOMP trực tiếp. Nginx proxy `/ws/*` thẳng đến `bid-service:8086/ws`, **không** qua Gateway.

### 5.3 Ma trận giao tiếp inter-service (Feign)

| Caller | Callee | Endpoint | Mục đích |
|---|---|---|---|
| `bid-service` | `auction-service` | `GET /api/auctions/{id}` | Lấy thông tin phiên để validate bid |
| `bid-service` | `auction-service` | `PUT /api/auctions/{id}/extend` | Gia hạn phiên khi anti-snipe kích hoạt |
| `bid-service` | `auction-service` | `PUT /api/auctions/{id}/bid-update` | Cập nhật `currentPrice` và `highestBidderId` |
| `selection-service` | `bid-service` | `GET /api/bids/{id}/ranking` | Lấy danh sách bidder xếp hạng |
| `selection-service` | `auction-service` | `PUT /api/auctions/{id}/selecting` | Chuyển trạng thái phiên sang SELECTING |
| `selection-service` | `user-service` | `GET /api/users/{id}/profile` | Lấy SĐT, email của người thắng |
| `user-service` | `bid-service` | `GET /api/bids/internal/users/{id}/participations` | Lấy lịch sử các phiên user đã tham gia |

---

## 6. Vòng đời phiên đấu giá

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Seller tạo từ item APPROVED
    ACTIVE --> ENDED : Scheduler tự đóng khi hết endedAt
    ACTIVE --> ENDED : Seller kết thúc sớm thủ công
    ENDED --> SELECTING : Seller xác nhận kết quả (selection-service)
    SELECTING --> COMPLETED : Giao dịch hoàn tất
```

| Trạng thái | Ý nghĩa |
|---|---|
| `ACTIVE` | Phiên đang diễn ra, nhận bid |
| `ENDED` | Hết giờ, chờ seller xác nhận |
| `SELECTING` | Seller đã xác nhận, đang liên hệ người thắng |
| `COMPLETED` | Giao dịch hoàn tất |
| `CANCEL` | Giao dịch không hoàn tất |

**Scheduler tự động đóng phiên:**  
`AuctionScheduler` chạy mỗi 60 giây (cấu hình qua `auction.scheduler-interval-ms`), tìm các phiên `ACTIVE` có `endedAt < now()` và chuyển sang `ENDED`.

---

## 7. Schema database

Mỗi service có database riêng. Các service **không** truy cập chéo DB nhau.

### auth-db — `accounts`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | BIGINT PK | |
| `username` | VARCHAR UNIQUE | |
| `password` | VARCHAR | BCrypt hash |
| `role` | ENUM | `USER`, `ADMIN` |

### item-db — `items` + `item_images`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | BIGINT PK | |
| `name` | VARCHAR | |
| `description` | TEXT | |
| `starting_price` | DECIMAL(15,2) | |
| `category` | VARCHAR | |
| `seller_id` | BIGINT | FK logic đến auth |
| `status` | ENUM | `PENDING`, `APPROVED`, `REJECTED` |
| `rejection_reason` | VARCHAR | nullable |

### auction-db — `auctions`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | BIGINT PK | |
| `item_id` | BIGINT | FK logic đến item |
| `seller_id` | BIGINT | FK logic đến auth |
| `starting_price` | DECIMAL(15,2) | |
| `current_price` | DECIMAL(15,2) | Cập nhật sau mỗi bid |
| `highest_bidder_id` | BIGINT | nullable |
| `status` | ENUM | `ACTIVE`, `ENDED`, `SELECTING`, `COMPLETED` |
| `ended_at` | TIMESTAMP | Thời điểm tự động kết thúc |

### bid-db — `bids`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | BIGINT PK | |
| `auction_id` | BIGINT | FK logic đến auction |
| `bidder_id` | BIGINT | FK logic đến auth |
| `amount` | DECIMAL(15,2) | |
| `created_at` | TIMESTAMP | |

### selection-db — `selections`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | BIGINT PK | |
| `auction_id` | BIGINT UNIQUE | Mỗi phiên chỉ có 1 kết quả |
| `seller_id` | BIGINT | |
| `winner_id` | BIGINT | Bidder thắng |
| `winning_bid` | DECIMAL(15,2) | |
| `status` | ENUM | `CONFIRMED`, `CONTACTED`, `COMPLETED`, `CANCELLED` |

### user-db — `user_profiles`
| Cột | Kiểu | Ghi chú |
|---|---|---|
| `user_id` | BIGINT UNIQUE | Map 1-1 với `accounts.id` |
| `full_name` | VARCHAR | |
| `email` | VARCHAR | |
| `phone` | VARCHAR | |
| `address` | VARCHAR | |
| `reputation_score` | INT | |

---

## 8. Triển khai

Toàn bộ hệ thống chạy trong Docker Compose với network nội bộ `app-network`.

```bash
# Khởi động toàn bộ hệ thống
docker compose up --build

# Chỉ rebuild một service cụ thể
docker compose up --build bid-service
```

**Cổng truy cập từ bên ngoài:**

| URL | Mô tả |
|---|---|
| `http://localhost:18090` | Frontend (React) |
| `http://localhost:18080` | API Gateway |
| `ws://localhost:18086/ws` | WebSocket STOMP (bid realtime) |
| `http://localhost:18761` | Eureka Dashboard |

**Tài khoản test mặc định:**

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | ADMIN |

**Biến môi trường quan trọng** (xem `.env`):

| Biến | Mô tả |
|---|---|
| `JWT_SECRET` | Secret key ký JWT (dùng chung auth-service và gateway) |
| `AUCTION_DURATION_SECONDS` | Thời gian phiên đấu giá (mặc định 3600s = 1 giờ) |

