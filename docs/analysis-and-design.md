# 📊 Phân Tích & Thiết Kế Hệ Thống — Auction Platform

Tài liệu này trình bày phân tích nghiệp vụ và thiết kế hướng dịch vụ cho hệ thống đấu giá trực tuyến, xây dựng theo kiến trúc microservices.

**Tài liệu tham khảo:**
1. *Service-Oriented Architecture: Analysis and Design for Services and Microservices* — Thomas Erl (2nd Edition)
2. *Microservices Patterns: With Examples in Java* — Chris Richardson
3. *Bài tập — Phát triển phần mềm hướng dịch vụ* — Hung DN (2024)

---

## 1. 🎯 Bài Toán

- **Domain:** Thương mại điện tử — Đấu giá tài sản giá trị cao (nghệ thuật, cổ vật, trang sức)
- **Vấn đề:** Thị trường tài sản quý hiếm thiếu một nền tảng minh bạch, đáng tin cậy, cho phép người bán định giá theo thị trường và người mua cạnh tranh công bằng theo thời gian thực.
- **Người dùng / Actor:**

| Actor | Vai trò |
|---|---|
| **Guest** | Xem danh sách phiên, xem lịch sử bid công khai |
| **Seller** (`ROLE_USER`) | Đăng sản phẩm, tạo phiên đấu giá, xác nhận kết quả |
| **Admin** (`ROLE_ADMIN`) | Duyệt / từ chối sản phẩm trước khi đấu giá |
| **Bidder** (`ROLE_USER`) | Tham gia đặt giá trong phiên đang diễn ra |

- **Phạm vi:**
  - **Trong scope:** Đăng ký / đăng nhập, quản lý sản phẩm, phê duyệt, tạo phiên, đặt giá realtime, anti-snipe, xác nhận kết quả, lộ thông tin liên hệ người thắng, hồ sơ cá nhân.
  - **Ngoài scope:** Thanh toán trực tuyến, vận chuyển, tranh chấp hàng hoá.

---

## 2. 🧩 Phân Tích Hướng Dịch Vụ

### 2.1 Phân Rã Quy Trình Nghiệp Vụ

| Bước | Hoạt động | Actor | Mô tả |
|------|-----------|-------|-------|
| 1 | Đăng ký / Đăng nhập | Guest | Tạo tài khoản hoặc xác thực bằng username/password; nhận JWT |
| 2 | Cập nhật hồ sơ | Seller/Bidder | Nhập đủ SĐT và email (bắt buộc trước khi đặt giá) |
| 3 | Đăng sản phẩm | Seller | Upload ảnh lên Cloudinary, nhập thông tin, chọn giá khởi điểm |
| 4 | Phê duyệt sản phẩm | Admin | Xem danh sách pending, duyệt (APPROVED) hoặc từ chối (REJECTED) kèm lý do |
| 5 | Tạo phiên đấu giá | Seller | Chọn item đã APPROVED → hệ thống tạo phiên ACTIVE, tự đặt `endedAt` |
| 6 | Theo dõi phiên | Guest/Bidder | Xem danh sách phiên, chi tiết phiên, lịch sử bid |
| 7 | Đặt giá realtime | Bidder | Gửi giá qua REST; nhận kết quả broadcast qua WebSocket STOMP |
| 8 | Anti-snipe tự động | Hệ thống | Nếu bid trong vòng 5 phút cuối → gia hạn `endedAt` thêm 5 phút |
| 9 | Tự động đóng phiên | Hệ thống | Scheduler quét mỗi 60 giây; chuyển ACTIVE → ENDED khi hết `endedAt` |
| 10 | Xác nhận kết quả | Seller | Gọi selection-service → tự động chọn bidder giá cao nhất làm winner |
| 11 | Lộ thông tin người thắng | Seller | Xem SĐT + email của winner để liên hệ giao dịch |
| 12 | Cập nhật trạng thái giao dịch | Seller | Đánh dấu CONTACTED / COMPLETED / CANCELLED |

### 2.2 Nhận Diện Thực Thể

| Thực thể | Thuộc tính chính | Thuộc về service |
|---|---|---|
| **Account** | id, username, password (BCrypt), role (USER/ADMIN) | `auth-service` |
| **Item** | id, name, description, startingPrice, bidStep, category, imageUrls[], sellerId, status (PENDING/APPROVED/REJECTED), rejectionReason | `item-service` |
| **Auction** | id, itemId, sellerId, startingPrice, bidStep, currentPrice, highestBidderId, status (ACTIVE/ENDED/SELECTING/COMPLETED), endedAt | `auction-service` |
| **Bid** | id, auctionId, bidderId, amount, createdAt | `bid-service` |
| **Selection** | id, auctionId, sellerId, winnerId, winningBid, status (PENDING/CONTACTED/COMPLETED/CANCELLED) | `selection-service` |
| **UserProfile** | userId, fullName, email, phone, address, reputationScore | `user-service` |
| **WatchlistItem** | id, userId, auctionId | `user-service` |

### 2.3 Nhận Diện Ứng Viên Dịch Vụ

Các service được nhận diện dựa trên:
- **Phân rã theo khả năng nghiệp vụ (Business Capability):** Mỗi nhóm chức năng có vòng đời và tốc độ thay đổi riêng
- **Bounded Context (DDD):** Mỗi service sở hữu hoàn toàn domain model của nó, không chia sẻ DB
- **Ranh giới dữ liệu:** Giao tiếp qua API, không join DB chéo

| Ứng viên | Lý do tách riêng |
|---|---|
| `auth-service` | Xác thực / phân quyền là concern cắt ngang, cần isolate để bảo mật |
| `item-service` | Vòng đời item (PENDING→APPROVED) độc lập với vòng đời phiên đấu giá |
| `auction-service` | Quản lý state machine phức tạp (ACTIVE→ENDED→SELECTING→COMPLETED) + scheduler |
| `bid-service` | Tần suất write rất cao (nhiều bid/giây), cần tách để scale độc lập; sở hữu WebSocket |
| `selection-service` | Logic xác nhận kết quả và lộ thông tin nhạy cảm tách riêng để kiểm soát quyền truy cập |
| `user-service` | Profile, watchlist, lịch sử — ít thay đổi, đọc nhiều hơn ghi |

---

## 3. 🔄 Thiết Kế Hướng Dịch Vụ

### 3.1 Service Inventory

| Service | Trách nhiệm | Loại | Tech Stack |
|---|---|---|---|
| `gateway` | Xác thực JWT, định tuyến, inject user headers | Utility | Spring Cloud Gateway |
| `eureka-server` | Service registry, load balancing nội bộ | Utility | Spring Cloud Netflix Eureka |
| `auth-service` | Đăng ký, đăng nhập, phát/refresh JWT | Entity | Spring Boot + PostgreSQL |
| `item-service` | CRUD item, upload ảnh Cloudinary, phê duyệt | Entity | Spring Boot + PostgreSQL + Cloudinary |
| `auction-service` | Vòng đời phiên, scheduler đóng phiên tự động | Entity + Task | Spring Boot + PostgreSQL + Quartz |
| `bid-service` | Đặt giá, validate, anti-snipe, WebSocket broadcast | Task | Spring Boot + PostgreSQL + STOMP |
| `selection-service` | Xác nhận kết quả, lộ thông tin người thắng | Task | Spring Boot + PostgreSQL |
| `user-service` | Hồ sơ cá nhân, watchlist, lịch sử đấu giá | Entity | Spring Boot + PostgreSQL |
| `frontend` | SPA giao diện người dùng | UI | React + Vite + Nginx |

### 3.2 Khả Năng Dịch Vụ (Interface Design)

**auth-service** — Xác thực & Phân quyền

| Khả năng | Method | Endpoint | Input | Output |
|---|---|---|---|---|
| Đăng ký | POST | `/api/auth/register` | `{username, password}` | `{token, username, role}` |
| Đăng nhập | POST | `/api/auth/login` | `{username, password}` | `{token, username, role}` |
| Health check | GET | `/health` | — | `{status: "ok"}` |

**item-service** — Quản lý Sản Phẩm

| Khả năng | Method | Endpoint | Auth | Input | Output |
|---|---|---|---|---|---|
| Đăng sản phẩm | POST | `/api/items` | ROLE_USER | multipart form (name, desc, price, images…) | `Item` |
| Xem sản phẩm của tôi | GET | `/api/items/my` | ROLE_USER | — | `Item[]` |
| Xem chi tiết sản phẩm | GET | `/api/items/{id}` | Public | — | `Item` |
| Duyệt sản phẩm | PUT | `/api/items/{id}/approve` | ROLE_ADMIN | — | `Item` |
| Từ chối sản phẩm | PUT | `/api/items/{id}/reject` | ROLE_ADMIN | `{reason}` | `Item` |
| Xem tất cả (admin) | GET | `/api/items/all` | ROLE_ADMIN | — | `Item[]` |
| Xem pending (admin) | GET | `/api/items/pending` | ROLE_ADMIN | — | `Item[]` |

**auction-service** — Vòng Đời Phiên Đấu Giá

| Khả năng | Method | Endpoint | Auth | Input | Output |
|---|---|---|---|---|---|
| Tạo phiên từ item APPROVED | POST | `/api/auctions` | ROLE_USER | `{itemId}` | `Auction` |
| Danh sách tất cả phiên | GET | `/api/auctions` | Public | — | `Auction[]` |
| Chi tiết phiên | GET | `/api/auctions/{id}` | Public | — | `Auction` |
| Danh sách phiên của tôi | GET | `/api/auctions/my` | ROLE_USER | — | `Auction[]` |
| Kết thúc phiên thủ công | PUT | `/api/auctions/{id}/end` | ROLE_USER (seller) | — | `Auction` |
| Gia hạn phiên (anti-snipe) | PUT | `/api/auctions/{id}/extend` | Internal | `?minutes=N` | `Auction` |
| Cập nhật giá hiện tại | PUT | `/api/auctions/{id}/bid-update` | Internal | `{bidderId, amount}` | — |
| Chuyển sang SELECTING | PUT | `/api/auctions/{id}/selecting` | Internal | — | `Auction` |

**bid-service** — Đặt Giá & Realtime

| Khả năng | Method | Endpoint | Auth | Input | Output |
|---|---|---|---|---|---|
| Đặt giá | POST | `/api/bids/{auctionId}` | ROLE_USER | `{amount}` | `BidResponse` |
| Lịch sử bid của phiên | GET | `/api/bids/{auctionId}/history` | Public | — | `Bid[]` |
| Xếp hạng bidder | GET | `/api/bids/{auctionId}/ranking` | Public | — | `Bid[]` |
| Lịch sử tham gia của user | GET | `/api/bids/internal/users/{id}/participations` | Internal | — | `Participation[]` |
| WebSocket subscribe | WS | `/topic/auctions/{id}` | — | — | `BidResponse` broadcast |

**selection-service** — Xác Nhận Kết Quả

| Khả năng | Method | Endpoint | Auth | Input | Output |
|---|---|---|---|---|---|
| Xác nhận kết quả phiên | POST | `/api/selections/{auctionId}/confirm` | ROLE_USER (seller) | — | `Selection` |
| Xem kết quả phiên | GET | `/api/selections/{auctionId}` | Public | — | `Selection` |
| Xem thông tin liên hệ winner | GET | `/api/selections/{id}/contact` | ROLE_USER (seller) | — | `{name, phone, email}` |
| Danh sách kết quả của tôi | GET | `/api/selections/my` | ROLE_USER | — | `Selection[]` |
| Cập nhật trạng thái | PUT | `/api/selections/{id}/status` | ROLE_USER (seller) | `{status}` | `Selection` |

**user-service** — Hồ Sơ Người Dùng

| Khả năng | Method | Endpoint | Auth | Input | Output |
|---|---|---|---|---|---|
| Xem hồ sơ của tôi | GET | `/api/users/me` | ROLE_USER | — | `UserProfile` |
| Cập nhật hồ sơ | PUT | `/api/users/me` | ROLE_USER | `{fullName, email, phone, address}` | `UserProfile` |
| Lịch sử đấu giá | GET | `/api/users/me/bid-history` | ROLE_USER | — | `Participation[]` |
| Watchlist | GET | `/api/users/me/watchlist` | ROLE_USER | — | `WatchlistItem[]` |
| Thêm vào watchlist | POST | `/api/users/me/watchlist/{auctionId}` | ROLE_USER | — | `WatchlistItem` |
| Xóa khỏi watchlist | DELETE | `/api/users/me/watchlist/{auctionId}` | ROLE_USER | — | — |
| Xem profile user (internal) | GET | `/api/users/{id}/profile` | Internal | — | `UserProfile` |

### 3.3 Tương Tác Giữa Các Dịch Vụ

#### Luồng 1: Đăng ký & Cập nhật hồ sơ

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant AuthService
    participant UserService

    Client->>Gateway: POST /api/auth/register
    Gateway->>AuthService: Forward request
    AuthService->>AuthService: Hash password, lưu Account
    AuthService-->>Client: JWT token + role

    Client->>Gateway: PUT /api/users/me (fullName, email, phone)
    Gateway->>Gateway: Verify JWT, inject X-User-Id header
    Gateway->>UserService: Forward với X-User-Id
    UserService->>UserService: Upsert UserProfile
    UserService-->>Client: UserProfile updated
```

#### Luồng 2: Đăng sản phẩm & Phê duyệt

```mermaid
sequenceDiagram
    participant Seller
    participant Gateway
    participant ItemService
    participant Cloudinary
    participant Admin

    Seller->>Gateway: POST /api/items (multipart: name, images...)
    Gateway->>ItemService: Forward với X-User-Id = sellerId
    ItemService->>Cloudinary: Upload ảnh, nhận imageUrls
    ItemService->>ItemService: Lưu Item với status=PENDING
    ItemService-->>Seller: Item (PENDING)

    Admin->>Gateway: PUT /api/items/{id}/approve
    Gateway->>ItemService: Forward với X-User-Role = ADMIN
    ItemService->>ItemService: Chuyển status = APPROVED
    ItemService-->>Admin: Item (APPROVED)
```

#### Luồng 3: Tạo phiên & Đặt giá realtime (luồng chính)

```mermaid
sequenceDiagram
    participant Seller
    participant Bidder
    participant Gateway
    participant AuctionService
    participant BidService
    participant AllClients

    Seller->>Gateway: POST /api/auctions (itemId)
    Gateway->>AuctionService: Forward
    AuctionService->>AuctionService: Verify item APPROVED, tạo Auction ACTIVE
    AuctionService-->>Seller: Auction (endedAt = now + duration)

    Bidder->>BidService: CONNECT ws://host/ws (WebSocket STOMP)
    Bidder->>BidService: SUBSCRIBE /topic/auctions/{id}

    Bidder->>Gateway: POST /api/bids/{auctionId} (amount)
    Gateway->>BidService: Forward với X-User-Id = bidderId
    BidService->>AuctionService: GET /api/auctions/{id} (Feign)
    BidService->>BidService: Validate status=ACTIVE, amount >= currentPrice + bidStep
    BidService->>BidService: Kiểm tra bidder có đủ SĐT/email (Feign → UserService)
    BidService->>BidService: Lưu Bid vào DB

    alt Còn dưới 5 phút
        BidService->>AuctionService: PUT /extend?minutes=5 (Feign)
        Note over BidService: antiSnipeTriggered = true
    end

    BidService->>AuctionService: PUT /bid-update (bidderId, amount) (Feign)
    BidService->>AllClients: Broadcast /topic/auctions/{id} (WebSocket)
    BidService-->>Bidder: BidResponse (antiSnipeTriggered: true/false)
```

#### Luồng 4: Đóng phiên & Xác nhận kết quả

```mermaid
sequenceDiagram
    participant Scheduler
    participant AuctionService
    participant Seller
    participant Gateway
    participant SelectionService
    participant BidService
    participant UserService

    Scheduler->>AuctionService: Quét mỗi 60s
    AuctionService->>AuctionService: Tìm ACTIVE có endedAt < now
    AuctionService->>AuctionService: Chuyển sang ENDED

    Seller->>Gateway: POST /api/selections/{auctionId}/confirm
    Gateway->>SelectionService: Forward với X-User-Id = sellerId
    SelectionService->>AuctionService: GET /api/auctions/{id} (Feign)
    SelectionService->>SelectionService: Kiểm tra status=ENDED, seller khớp
    SelectionService->>BidService: GET /api/bids/{id}/ranking (Feign)
    SelectionService->>SelectionService: Chọn bidder giá cao nhất làm winner
    SelectionService->>SelectionService: Lưu Selection (status=PENDING)
    SelectionService->>AuctionService: PUT /selecting (Feign)
    SelectionService-->>Seller: Selection (winnerId, winningBid)

    Seller->>Gateway: GET /api/selections/{id}/contact
    Gateway->>SelectionService: Forward
    SelectionService->>UserService: GET /api/users/{winnerId}/profile (Feign)
    SelectionService-->>Seller: BidderContactResponse (name, phone, email)
```

### 3.4 Ranh Giới Dữ Liệu

| Thực thể dữ liệu | Service sở hữu | Pattern truy cập từ service khác |
|---|---|---|
| Account (credentials) | `auth-service` | Không ai truy cập trực tiếp — chỉ qua JWT |
| Item | `item-service` | `auction-service` gọi Feign để lấy snapshot khi tạo phiên |
| Auction | `auction-service` | `bid-service`, `selection-service` gọi Feign để đọc/cập nhật trạng thái |
| Bid | `bid-service` | `selection-service` gọi Feign lấy ranking; `user-service` gọi Feign lấy lịch sử |
| Selection | `selection-service` | Không service nào truy cập ngược |
| UserProfile | `user-service` | `bid-service` gọi Feign để validate SĐT/email; `selection-service` gọi để lộ thông tin |

---

## 4. 📋 API Specifications

Đặc tả OpenAPI 3.0 đầy đủ cho từng service:

| Service | File |
|---|---|
| auth-service | [`docs/api-specs/auth-service.yaml`](api-specs/auth-service.yaml) |
| item-service | [`docs/api-specs/item-service.yaml`](api-specs/item-service.yaml) |
| auction-service | [`docs/api-specs/auction-service.yaml`](api-specs/auction-service.yaml) |
| bid-service | [`docs/api-specs/bid-service.yaml`](api-specs/bid-service.yaml) |
| selection-service | [`docs/api-specs/selection-service.yaml`](api-specs/selection-service.yaml) |
| user-service | [`docs/api-specs/user-service.yaml`](api-specs/user-service.yaml) |

---

## 5. 🗄️ Data Model

### auth-service — `accounts`

```
┌────────────────────────┐
│        accounts        │
├────────────────────────┤
│ id          BIGINT PK  │
│ username    VARCHAR(50)│  UNIQUE NOT NULL
│ password    TEXT       │  BCrypt hash
│ role        ENUM       │  USER | ADMIN
└────────────────────────┘
```

### item-service — `items` + `item_images`

```
┌────────────────────────────┐      ┌──────────────────────┐
│           items            │      │      item_images      │
├────────────────────────────┤      ├──────────────────────┤
│ id             BIGINT PK   │◄─────│ item_id  BIGINT FK   │
│ name           VARCHAR     │      │ image_url TEXT        │
│ description    TEXT        │      └──────────────────────┘
│ starting_price DECIMAL(15,2│
│ bid_step       DECIMAL(15,2│
│ category       VARCHAR     │
│ seller_id      BIGINT      │  (logic FK → accounts.id)
│ status         ENUM        │  PENDING | APPROVED | REJECTED
│ rejection_reason VARCHAR   │  nullable
│ created_at     TIMESTAMP   │
│ updated_at     TIMESTAMP   │
└────────────────────────────┘
```

### auction-service — `auctions`

```
┌─────────────────────────────┐
│           auctions          │
├─────────────────────────────┤
│ id               BIGINT PK  │
│ item_id          BIGINT     │  (logic FK → items.id)
│ seller_id        BIGINT     │  (logic FK → accounts.id)
│ starting_price   DECIMAL    │
│ bid_step         DECIMAL    │
│ current_price    DECIMAL    │  Cập nhật sau mỗi bid
│ highest_bidder_id BIGINT    │  nullable
│ status           ENUM       │  ACTIVE | ENDED | SELECTING | COMPLETED
│ ended_at         TIMESTAMP  │  Tự động tính = now + duration
│ created_at       TIMESTAMP  │
└─────────────────────────────┘
```

### bid-service — `bids`

```
┌────────────────────────┐
│          bids          │
├────────────────────────┤
│ id         BIGINT PK   │
│ auction_id BIGINT      │  (logic FK → auctions.id)
│ bidder_id  BIGINT      │  (logic FK → accounts.id)
│ amount     DECIMAL(15,2│
│ created_at TIMESTAMP   │
└────────────────────────┘
```

### selection-service — `selections`

```
┌──────────────────────────┐
│        selections        │
├──────────────────────────┤
│ id          BIGINT PK    │
│ auction_id  BIGINT UNIQUE│  Mỗi phiên chỉ có 1 kết quả
│ seller_id   BIGINT       │
│ winner_id   BIGINT       │
│ winning_bid DECIMAL(15,2)│
│ status      ENUM         │  PENDING | CONTACTED | COMPLETED | CANCELLED
│ created_at  TIMESTAMP    │
│ updated_at  TIMESTAMP    │
└──────────────────────────┘
```

### user-service — `user_profiles` + `watchlist_items`

```
┌────────────────────────────┐      ┌──────────────────────────┐
│       user_profiles        │      │      watchlist_items      │
├────────────────────────────┤      ├──────────────────────────┤
│ user_id         BIGINT PK  │      │ id          BIGINT PK     │
│ full_name       VARCHAR    │      │ user_id     BIGINT FK     │
│ email           VARCHAR    │      │ auction_id  BIGINT        │
│ phone           VARCHAR    │      │ created_at  TIMESTAMP     │
│ address         TEXT       │      └──────────────────────────┘
│ reputation_score INT       │
└────────────────────────────┘
```

---

## 6. ❗ Yêu Cầu Phi Chức Năng

| Yêu cầu | Mô tả | Giải pháp áp dụng |
|---|---|---|
| **Hiệu năng** | Phản hồi API < 500ms trong điều kiện bình thường | Feign với connection pool; chỉ load dữ liệu cần thiết |
| **Realtime** | Cập nhật bid phải đến tất cả client trong < 1s | WebSocket STOMP broadcast tại `bid-service` |
| **Khả năng mở rộng** | Mỗi service có thể scale độc lập | Database per service; stateless JWT; Docker Compose |
| **Tính sẵn sàng** | Các service quan trọng (gateway, bid) không bị ảnh hưởng khi service phụ lỗi | try-catch Feign call; graceful degradation |
| **Bảo mật** | Xác thực mọi request có dữ liệu nhạy cảm | JWT HS256 tại Gateway; role-based access control |
| **Nhất quán dữ liệu** | Không bid sau khi phiên kết thúc; không tạo phiên từ item chưa duyệt | Pessimistic lock (`findByIdForUpdate`) cho các thao tác cập nhật trạng thái |
| **Audit / Traceability** | Toàn bộ lịch sử bid được lưu vĩnh viễn | `bids` không bao giờ bị xoá; `created_at` không thay đổi |
| **Tính minh bạch** | Guest có thể xem lịch sử bid và xếp hạng | Endpoint history & ranking là public (không cần JWT) |
| **Config bên ngoài** | Không hardcode secret, URL, duration | Biến môi trường qua Docker Compose + `.env` |
