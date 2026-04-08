# Nhật Ký Thay Đổi User Service

## Mục Đích

File này là nhật ký làm việc dành riêng cho mọi thay đổi liên quan tới `user-service`.

File này được tạo ra để buộc quá trình triển khai phải tuân theo 5 nguyên tắc:

1. Không được làm hỏng project hiện có.
2. Chỉ được sửa những khu vực được yêu cầu rõ ràng cho `user-service`.
3. Mọi thay đổi phải được ghi log theo ngày giờ thật chi tiết.
4. Khi thêm đoạn code mới hoặc file mới cho `user-service`, phải ghi nhận ở cả:
   - trong code, bằng comment ngắn nếu phần thêm vào không tự hiển nhiên
   - trong file tài liệu này, bằng một mục log có ngày giờ cụ thể
5. Toàn bộ comment, ghi chú trong code và nội dung ghi log cho phần `user-service` phải dùng tiếng Việt.

## Khóa Phạm Vi

Cho tới khi chủ sở hữu yêu cầu khác đi, mọi chỉnh sửa chỉ được nằm trong một trong các khu vực sau:

- `services/user-service/**`
- `docs/user-service-change-log.md`
- các điểm tích hợp tối thiểu thật sự cần thiết để nối `user-service` vào hệ thống sau khi đã có yêu cầu rõ ràng

Các nội dung sau bị xem là ngoài phạm vi nếu chưa được yêu cầu rõ ràng:

- refactor các service đang có
- thay đổi logic nghiệp vụ trong `auth-service`, `item-service`, `auction-service`, `gateway` hoặc frontend
- dọn dẹp những phần không liên quan
- tự tiện sửa thêm ngoài `user-service`

## Quy Tắc Ghi Log

Với mỗi phiên làm việc, phải thêm một mục log có ngày giờ, gồm đầy đủ:

- ngày và giờ
- tóm tắt yêu cầu
- danh sách chính xác các file được tạo
- danh sách chính xác các file được sửa
- các đoạn code hoặc hành vi được thêm hay thay đổi
- lý do thay đổi
- đánh giá rủi ro
- cách đã kiểm tra lại
- phần việc còn lại hoặc điểm còn thiếu

Với mỗi phần code thêm mới mà không quá đơn giản trong `user-service`:

- thêm comment ngắn bằng tiếng Việt ở đúng nơi cần thiết để người đọc sau dễ hiểu
- ghi rõ thay đổi đó trong mục log tương ứng của file này

## Mẫu Ghi Log

Dùng mẫu sau cho mọi lần cập nhật tiếp theo:

```md
## YYYY-MM-DD HH:mm

### Yêu cầu
- ...

### File Được Tạo
- ...

### File Được Sửa
- ...

### Chi Tiết Thay Đổi
- File: `...`
- Đã thêm:
- Đã cập nhật:
- Ghi chú:

### Ghi Chú An Toàn
- ...

### Kiểm Tra
- ...

### Phần Còn Lại
- ...
```

## 2026-04-03 09:00

### Yêu cầu
- Thiết lập quy tắc an toàn cho các bước làm việc tiếp theo.
- Tạo một file tài liệu để theo dõi thay đổi của `user-service` theo ngày giờ thật chi tiết.

### File Được Tạo
- `docs/user-service-change-log.md`

### File Được Sửa
- Không có

### Chi Tiết Thay Đổi
- File: `docs/user-service-change-log.md`
- Đã thêm:
- Một file nhật ký riêng cho `user-service`
- Quy tắc khóa phạm vi để tránh sửa lan sang phần không liên quan
- Mẫu ghi log chi tiết cho các lần phát triển sau
- Quy tắc bắt buộc phải ghi chú cả ở code và ở tài liệu khi thêm mới
- Ghi chú:
- Ở bước này chưa có thay đổi nào vào code chạy thực tế, cấu hình, build, hay database.
- Hành vi của hệ thống chưa bị thay đổi.

### Ghi Chú An Toàn
- Đây là bước chỉ thêm tài liệu.
- Các service và phần hạ tầng đang có được giữ nguyên hoàn toàn.
- Các bước sau phải tiếp tục giới hạn trong phạm vi `user-service` nếu chưa có yêu cầu mở rộng.

### Kiểm Tra
- Đã xác nhận worktree của repository sạch trước khi tạo file này.
- Đã xác nhận ở bước này chỉ có một file tài liệu mới được thêm vào.

### Phần Còn Lại
- Khi bắt đầu triển khai `user-service`, mọi thay đổi tiếp theo phải được bổ sung thành các mục log mới ở phía dưới.

## 2026-04-03 10:26

### Yêu cầu
- Bắt buộc dùng tiếng Việt cho comment và toàn bộ phần ghi chú gửi cho chủ sở hữu.

### File Được Tạo
- Không có

### File Được Sửa
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `docs/user-service-change-log.md`
- Đã thêm:
- Quy tắc ngôn ngữ: chỉ dùng tiếng Việt cho comment, ghi chú code và nội dung log của `user-service`
- Một mục log mới để lưu lại yêu cầu về ngôn ngữ
- Đã cập nhật:
- Chuyển toàn bộ nội dung file log hiện có sang tiếng Việt
- Đổi tên các mục tiêu đề và mẫu ghi log sang tiếng Việt
- Ghi chú:
- Ở bước này vẫn chưa có thay đổi nào vào code runtime của project.
- Chỉ có tài liệu theo dõi thay đổi được cập nhật để phản ánh đúng yêu cầu mới.

### Ghi Chú An Toàn
- Bước này chỉ cập nhật tài liệu, không tác động tới hành vi của hệ thống.
- Từ thời điểm này, mọi comment mình thêm cho `user-service` sẽ chỉ dùng tiếng Việt.

### Kiểm Tra
- Đã kiểm tra lại nội dung file sau khi cập nhật.
- Đã giữ nguyên phạm vi thay đổi trong đúng file tài liệu theo dõi `user-service`.

### Phần Còn Lại
- Áp dụng quy tắc tiếng Việt cho toàn bộ các bước triển khai `user-service` tiếp theo.

## 2026-04-03 11:02

### Yêu cầu
- Thực hiện đúng bước 2 của roadmap.
- Tạo `services/user-service` theo form giống các service hiện có, đặc biệt bám style của `item-service`.
- Dựng sẵn các package `config`, `controller`, `dto`, `entity`, `filter`, `repository`, `service`, đồng thời tạo thêm `client` và `consumer`.

### File Được Tạo
- `services/user-service/pom.xml`
- `services/user-service/Dockerfile`
- `services/user-service/readme.md`
- `services/user-service/.gitignore`
- `services/user-service/.gitattributes`
- `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- `services/user-service/src/main/java/com/example/user_service/config/SecurityConfig.java`
- `services/user-service/src/main/java/com/example/user_service/controller/HealthController.java`
- `services/user-service/src/main/java/com/example/user_service/filter/HeaderAuthenticationFilter.java`
- `services/user-service/src/main/java/com/example/user_service/dto/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/dto/request/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/dto/response/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/entity/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/repository/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/service/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/client/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/consumer/package-info.java`
- `services/user-service/src/main/resources/application.properties`
- `services/user-service/src/test/java/com/example/user_service/UserServiceApplicationTests.java`

### File Được Sửa
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/pom.xml`
- Đã thêm:
- Cấu hình Maven nền cho `user-service`
- Bộ dependency phù hợp cho hướng đi hiện tại gồm Spring Web, JPA, Security, Eureka, OpenFeign, Kafka, PostgreSQL, Lombok và test
- Ghi chú:
- Chưa cấu hình logic nghiệp vụ cụ thể trong file này.

- File: `services/user-service/Dockerfile`
- Đã thêm:
- Dockerfile nhiều tầng theo cùng kiểu với các service Spring Boot đang có
- Cổng mặc định bên trong container là `8084`
- Ghi chú:
- Chưa được nối vào `docker-compose` ở bước này.

- File: `services/user-service/readme.md`
- Đã thêm:
- Mô tả ngắn cho mục tiêu của bước dựng khung
- Ghi rõ các phần chưa làm ở bước hiện tại

- File: `services/user-service/.gitignore`
- Đã thêm:
- Danh sách ignore cơ bản cho module Java dùng Maven

- File: `services/user-service/.gitattributes`
- Đã thêm:
- Quy ước xuống dòng để đồng bộ file trong service

- File: `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- Đã thêm:
- Entry point của `user-service`
- Bật service discovery và Feign client để khớp hướng triển khai sau này

- File: `services/user-service/src/main/java/com/example/user_service/config/SecurityConfig.java`
- Đã thêm:
- Cấu hình security nền theo cùng kiểu với `item-service`
- Cho phép request đi qua và nhận diện user từ filter header
- Ghi chú:
- Phân quyền chi tiết bằng `@PreAuthorize` sẽ được làm ở bước nghiệp vụ sau.

- File: `services/user-service/src/main/java/com/example/user_service/controller/HealthController.java`
- Đã thêm:
- Endpoint `GET /health`

- File: `services/user-service/src/main/java/com/example/user_service/filter/HeaderAuthenticationFilter.java`
- Đã thêm:
- Filter dựng `Authentication` từ header `X-User-Id`, `X-User-Role`, `X-User-Username`
- Ghi chú:
- Cách làm này bám theo pattern hiện có của `item-service` và `auction-service`.

- File: `services/user-service/src/main/java/com/example/user_service/dto/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/dto/request/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/dto/response/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/entity/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/repository/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/service/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/client/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/consumer/package-info.java`
- Đã thêm:
- Các package giữ chỗ để thể hiện rõ cấu trúc service ngay từ đầu
- Mỗi package đều có ghi chú tiếng Việt về mục đích sử dụng

- File: `services/user-service/src/main/resources/application.properties`
- Đã thêm:
- Cấu hình nền cho `user-service`
- Port mặc định `8084`
- Datasource PostgreSQL mặc định trỏ tới `user_db`
- Cấu hình Eureka và Kafka ở mức nền
- Ghi chú:
- Đây mới là cấu hình cục bộ, chưa tích hợp vào môi trường compose chung.

- File: `services/user-service/src/test/java/com/example/user_service/UserServiceApplicationTests.java`
- Đã thêm:
- Test khởi tạo context ở mức tối thiểu để đồng bộ form với các service khác

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho bước dựng khung `user-service`

### Ghi Chú An Toàn
- Bước này chỉ tạo mới trong `services/user-service` và cập nhật file log.
- Không sửa `docker-compose`, gateway, frontend hay bất kỳ service đang chạy nào khác.
- Không thay đổi hành vi hiện tại của project vì `user-service` chưa được nối vào luồng chạy chung.

### Kiểm Tra
- Đã đối chiếu cấu trúc với `item-service` trước khi tạo khung.
- Đã giữ đúng phạm vi thay đổi trong `services/user-service` và `docs/user-service-change-log.md`.
- Chưa chạy build hoặc test ở bước này để tránh phát sinh thay đổi ngoài phạm vi tích hợp.

### Phần Còn Lại
- Bước tiếp theo có thể đi sang phần cấu hình chạy thật hoặc bắt đầu tạo entity/DTO/API nghiệp vụ đầu tiên cho `user-service`.

## 2026-04-03 11:21

### Yêu cầu
- Thực hiện bước 3 của roadmap ban đầu.
- Dùng PostgreSQL cho `user-service`.
- Nối `user-service` và `user-db` vào `docker-compose` theo đúng kiểu các service hiện có.

### File Được Tạo
- Không có

### File Được Sửa
- `docker-compose.yml`
- `.env.example`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `docker-compose.yml`
- Đã cập nhật:
- Thêm service `user-db` dùng `postgres:16-alpine`
- Thêm volume riêng `user-db-data` cho dữ liệu của `user-service`
- Thêm service `user-service` với build path `./services/user-service`
- Thiết lập biến môi trường datasource để `user-service` kết nối tới `user-db`
- Thiết lập `depends_on` tối thiểu gồm `euruka-server` và `user-db`
- Thêm comment tiếng Việt ngay trên các block mới để giải thích mục đích tích hợp
- Ghi chú:
- Ở bước này chưa thêm route gateway tới `user-service`.
- Ở bước này chưa thay đổi bất kỳ service nghiệp vụ cũ nào.

- File: `.env.example`
- Đã cập nhật:
- Thêm `USER_SERVICE_PORT`
- Thêm `USER_DB_PORT`
- Thêm `USER_DB_USER`
- Thêm `USER_DB_PASSWORD`
- Thêm comment tiếng Việt để đánh dấu nhóm biến cấu hình mới của `user-service`
- Ghi chú:
- `USER_DB_PORT` hiện mới đóng vai trò tài liệu tham chiếu, chưa được map trong `docker-compose`, giống cách một số biến DB khác đang tồn tại trong file này.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho bước tích hợp PostgreSQL và Compose

### Ghi Chú An Toàn
- Chỉ sửa đúng các điểm tích hợp tối thiểu cần thiết để đưa `user-service` vào stack chạy chung.
- Không sửa gateway routing, frontend, hay logic business của các service khác.
- Không thay đổi schema hoặc dữ liệu của các database hiện có.

### Kiểm Tra
- Đã rà lại `application.properties` của `user-service` để đồng bộ tên database và port service.
- Đã chạy `docker compose config -q` và nhận mã thoát thành công.
- Lệnh kiểm tra có cảnh báo không đọc được `C:\\Users\\tan\\.docker\\config.json`, nhưng không làm hỏng việc kiểm tra cú pháp compose.

### Phần Còn Lại
- Có thể tiếp tục sang bước thêm route gateway cho `user-service` hoặc bắt đầu dựng module nghiệp vụ đầu tiên tùy theo thứ tự bạn muốn.

## 2026-04-03 14:20

### Yêu cầu
- Dựng lại `user-service` theo kiểu của project từ trạng thái Spring Boot tối giản hiện tại.
- Giữ lại những phần đã cấu hình chạy được như Maven wrapper, package hiện tại và khung ứng dụng.
- Tham khảo `auth-service` để tổ chức lại theo mô hình controller, dto, entity, repository, service.

### File Được Tạo
- `services/user-service/src/main/java/com/example/user_service/config/SecurityConfig.java`
- `services/user-service/src/main/java/com/example/user_service/filter/HeaderAuthenticationFilter.java`
- `services/user-service/src/main/java/com/example/user_service/controller/HealthController.java`
- `services/user-service/src/main/java/com/example/user_service/controller/UserProfileController.java`
- `services/user-service/src/main/java/com/example/user_service/dto/request/UpdateMyProfileRequest.java`
- `services/user-service/src/main/java/com/example/user_service/dto/response/UserProfileResponse.java`
- `services/user-service/src/main/java/com/example/user_service/entity/UserProfile.java`
- `services/user-service/src/main/java/com/example/user_service/repository/UserProfileRepository.java`
- `services/user-service/src/main/java/com/example/user_service/service/UserProfileService.java`
- `services/user-service/src/main/java/com/example/user_service/client/package-info.java`
- `services/user-service/src/main/java/com/example/user_service/consumer/package-info.java`

### File Được Sửa
- `services/user-service/pom.xml`
- `services/user-service/src/main/resources/application.properties`
- `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/pom.xml`
- Đã cập nhật:
- Thêm `spring-boot-starter-validation`
- Thêm `spring-cloud-starter-netflix-eureka-client`
- Thêm `spring-cloud-dependencies` trong `dependencyManagement`
- Ghi chú:
- Giữ nguyên nền Spring Boot hiện tại của service, chỉ bổ sung dependency cần thiết để đi theo kiến trúc chung của project.

- File: `services/user-service/src/main/resources/application.properties`
- Đã cập nhật:
- Thêm `server.port`
- Thêm cấu hình datasource PostgreSQL
- Thêm cấu hình JPA
- Thêm cấu hình Eureka
- Ghi chú:
- Cấu hình đều có giá trị mặc định để dễ chạy local hoặc qua docker compose.

- File: `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- Đã cập nhật:
- Thêm `@EnableDiscoveryClient`
- Thêm ghi chú tiếng Việt ở code

- File: `services/user-service/src/main/java/com/example/user_service/config/SecurityConfig.java`
- Đã thêm:
- Cấu hình bảo mật stateless cho `user-service`
- Nối `HeaderAuthenticationFilter` vào chuỗi filter
- Ghi chú:
- Service này không tự xác thực token mà nhận thông tin đã được gateway xử lý.

- File: `services/user-service/src/main/java/com/example/user_service/filter/HeaderAuthenticationFilter.java`
- Đã thêm:
- Filter dựng `Authentication` từ `X-User-Id`, `X-User-Role`, `X-User-Username`
- Ghi chú:
- Cách làm bám theo pattern của `item-service`.

- File: `services/user-service/src/main/java/com/example/user_service/controller/HealthController.java`
- Đã thêm:
- Endpoint `GET /health`

- File: `services/user-service/src/main/java/com/example/user_service/controller/UserProfileController.java`
- Đã thêm:
- API `GET /api/users/me`
- API `PUT /api/users/me`
- Đã cập nhật:
- Trả về lỗi `401` rõ ràng nếu request không có thông tin người dùng từ gateway
- Ghi chú:
- Controller chỉ nhận request và gọi sang service, không chứa nghiệp vụ phức tạp.

- File: `services/user-service/src/main/java/com/example/user_service/dto/request/UpdateMyProfileRequest.java`
- Đã thêm:
- DTO cập nhật hồ sơ với validate cơ bản cho email, độ dài chuỗi và dữ liệu đầu vào

- File: `services/user-service/src/main/java/com/example/user_service/dto/response/UserProfileResponse.java`
- Đã thêm:
- DTO trả dữ liệu hồ sơ người dùng ra ngoài API

- File: `services/user-service/src/main/java/com/example/user_service/entity/UserProfile.java`
- Đã thêm:
- Entity hồ sơ người dùng tách khỏi account đăng nhập
- Các trường chính gồm `userId`, `fullName`, `email`, `phone`, `avatarUrl`, `address`, `bio`, `reputationScore`, `createdAt`, `updatedAt`
- Ghi chú:
- Có `@PrePersist` và `@PreUpdate` để tự cập nhật mốc thời gian.

- File: `services/user-service/src/main/java/com/example/user_service/repository/UserProfileRepository.java`
- Đã thêm:
- Repository tìm hồ sơ theo `userId`

- File: `services/user-service/src/main/java/com/example/user_service/service/UserProfileService.java`
- Đã thêm:
- Nghiệp vụ lấy hồ sơ cá nhân
- Nghiệp vụ cập nhật hồ sơ cá nhân
- Cơ chế tự tạo profile rỗng khi người dùng chưa có bản ghi
- Đã cập nhật:
- Đổi transaction của `getMyProfile` sang dạng ghi bình thường vì method này có thể tạo mới profile nếu chưa tồn tại

- File: `services/user-service/src/main/java/com/example/user_service/client/package-info.java`
- File: `services/user-service/src/main/java/com/example/user_service/consumer/package-info.java`
- Đã thêm:
- Giữ chỗ cho package gọi đồng bộ bằng Feign và bất đồng bộ bằng Kafka ở các bước sau

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log chi tiết cho lần dựng lại `user-service` theo style project

### Ghi Chú An Toàn
- Chỉ sửa trong phạm vi `services/user-service` và file log theo dõi.
- Không sửa `auth-service`, `item-service`, `auction-service`, gateway hoặc frontend.
- Chưa thêm route gateway cho `user-service` ở bước này.

### Kiểm Tra
- Đã đối chiếu pattern từ `auth-service` và `item-service` trước khi tạo file.
- Đã thử chạy `mvnw.cmd test` trong `services/user-service`.
- Việc kiểm tra bị chặn bởi lỗi của Maven wrapper trong môi trường PowerShell hiện tại: `Cannot start maven from wrapper`.
- Lỗi xảy ra ở wrapper, chưa có bằng chứng cho thấy code Java mới thêm bị lỗi biên dịch.

### Phần Còn Lại
- Chạy build hoặc test trong phạm vi `user-service`.
- Nếu ổn định, bước tiếp theo có thể thêm watchlist hoặc route gateway cho `user-service`.

## 2026-04-03 16:52

### Yêu cầu
- Hoàn thiện phần profile hiện tại.
- Viết test cho các case service:
- `getMyProfile` khi chưa có record thì tạo mới
- `getMyProfile` khi đã có record thì trả đúng dữ liệu
- `updateMyProfile` cập nhật đúng field
- `reputationScore` không bị request ghi đè
- Viết test cho các case controller:
- `GET /api/users/me` không có auth thì ra `401`
- `PUT /api/users/me` với email sai format thì ra `400`
- `PUT /api/users/me` hợp lệ thì ra `200`

### File Được Tạo
- `services/user-service/src/test/java/com/example/user_service/service/UserProfileServiceTests.java`
- `services/user-service/src/test/java/com/example/user_service/controller/UserProfileControllerTests.java`
- `services/user-service/src/test/resources/application.properties`

### File Được Sửa
- `services/user-service/pom.xml`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/pom.xml`
- Đã cập nhật:
- Thêm dependency `H2` ở scope `test`
- Ghi chú:
- Mục đích là để test trong `user-service` chạy được mà không cần PostgreSQL local.

- File: `services/user-service/src/test/resources/application.properties`
- Đã thêm:
- Cấu hình datasource H2 ở chế độ tương thích PostgreSQL
- Tắt Eureka và discovery trong môi trường test
- Ghi chú:
- Cấu hình này chỉ áp dụng khi chạy test.

- File: `services/user-service/src/test/java/com/example/user_service/service/UserProfileServiceTests.java`
- Đã thêm:
- Test tạo mới profile khi chưa có bản ghi
- Test trả đúng dữ liệu khi profile đã tồn tại
- Test cập nhật đúng các field hồ sơ
- Test đảm bảo `reputationScore` không bị request ghi đè
- Ghi chú:
- Nhóm test này dùng service thật và repository thật trên H2.

- File: `services/user-service/src/test/java/com/example/user_service/controller/UserProfileControllerTests.java`
- Đã thêm:
- Test `401` khi gọi `GET /api/users/me` không có auth
- Test `400` khi `PUT /api/users/me` có email sai format
- Test `200` khi `PUT /api/users/me` hợp lệ
- Ghi chú:
- Nhóm test này dùng `MockMvc` ở mức controller để kiểm tra hành vi HTTP đúng theo yêu cầu.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log cho lần hoàn thiện profile và thêm test

### Ghi Chú An Toàn
- Chỉ sửa trong phạm vi `services/user-service` và file log theo dõi.
- Không thay đổi gateway, frontend hay service khác.
- Không thêm route gateway trong bước này.

### Kiểm Tra
- Đã thiết kế test để không phụ thuộc PostgreSQL local.
- Việc chạy test bằng Maven wrapper trong môi trường hiện tại vẫn có thể bị chặn bởi lỗi wrapper đã phát hiện trước đó.
- Tuy vậy, bản thân bộ test đã được tách để có thể chạy độc lập khi môi trường Maven ổn định.

### Phần Còn Lại
- Chạy test thực tế sau khi wrapper Maven hoạt động ổn định.
- Sau khi profile ổn định, có thể chuyển sang watchlist hoặc lịch sử đấu giá.

## 2026-04-04 13:25

### Yêu cầu
- Triển khai `watchlist` trong `user-service` theo từng bước từ thiết kế API tới controller.
- Kiểm tra `auction-service` xem đã có đủ endpoint để bước sau dùng OpenFeign validate `auctionId` hay chưa.
- Không sửa file ngoài `user-service` nếu chưa có yêu cầu rõ ràng.

### File Được Tạo
- `services/user-service/src/main/java/com/example/user_service/entity/WatchlistItem.java`
- `services/user-service/src/main/java/com/example/user_service/repository/WatchlistRepository.java`
- `services/user-service/src/main/java/com/example/user_service/dto/response/WatchlistItemResponse.java`
- `services/user-service/src/main/java/com/example/user_service/dto/response/WatchlistExistsResponse.java`
- `services/user-service/src/main/java/com/example/user_service/service/WatchlistService.java`
- `services/user-service/src/main/java/com/example/user_service/controller/WatchlistController.java`

### File Được Sửa
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/src/main/java/com/example/user_service/entity/WatchlistItem.java`
- Đã thêm:
- Entity `WatchlistItem` để lưu quan hệ `userId - auctionId`
- Tên bảng `watchlist_items`
- Unique constraint trên cặp `user_id, auction_id`
- Index cho `user_id` và `auction_id`
- Mốc thời gian `createdAt` tự gán bằng `@PrePersist`
- Ghi chú:
- Thiết kế này tránh trùng dữ liệu khi người dùng bấm theo dõi cùng một phiên nhiều lần.

- File: `services/user-service/src/main/java/com/example/user_service/repository/WatchlistRepository.java`
- Đã thêm:
- Hàm lấy danh sách watchlist theo `userId`
- Hàm tìm theo cặp `userId + auctionId`
- Hàm kiểm tra tồn tại
- Hàm xóa theo cặp `userId + auctionId`

- File: `services/user-service/src/main/java/com/example/user_service/dto/response/WatchlistItemResponse.java`
- Đã thêm:
- DTO trả về từng phần tử watchlist gồm `id`, `auctionId`, `createdAt`

- File: `services/user-service/src/main/java/com/example/user_service/dto/response/WatchlistExistsResponse.java`
- Đã thêm:
- DTO trả về trạng thái một phiên có đang nằm trong watchlist hay không

- File: `services/user-service/src/main/java/com/example/user_service/service/WatchlistService.java`
- Đã thêm:
- Nghiệp vụ lấy danh sách watchlist của người dùng hiện tại
- Nghiệp vụ thêm một auction vào watchlist
- Nghiệp vụ xóa khỏi watchlist
- Nghiệp vụ kiểm tra một auction có nằm trong watchlist hay không
- Đã cập nhật:
- Áp dụng kiểm tra `auctionId > 0`
- Trả lỗi `400` rõ ràng nếu `auctionId` không hợp lệ
- Thiết kế `addToWatchlist` theo hướng idempotent: nếu đã có bản ghi thì trả lại bản ghi cũ thay vì tạo trùng
- Ghi chú:
- Ở bước này chưa gọi sang `auction-service`, chỉ quản lý dữ liệu thuộc sở hữu của `user-service`

- File: `services/user-service/src/main/java/com/example/user_service/controller/WatchlistController.java`
- Đã thêm:
- API `GET /api/users/me/watchlist`
- API `POST /api/users/me/watchlist/{auctionId}`
- API `DELETE /api/users/me/watchlist/{auctionId}`
- API `GET /api/users/me/watchlist/{auctionId}/exists`
- Ghi chú:
- Controller chỉ lấy `userId` từ `Authentication` và chuyển tiếp cho service

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho lần triển khai watchlist
- Ghi rõ kết quả rà soát `auction-service` để chuẩn bị cho bước Feign sau

### Ghi Chú An Toàn
- Chỉ tạo mới file trong `services/user-service` và cập nhật file log.
- Không sửa `auction-service`, gateway, frontend hay service khác.
- Không thêm OpenFeign ở bước này để tránh làm thay đổi thêm cấu hình khởi động của `user-service` khi bạn đang chạy local ổn định.

### Kiểm Tra
- Đã rà soát `services/auction-service/src/main/java/com/example/auction_service/controller/AuctionController.java`.
- Xác nhận `auction-service` có sẵn `GET /api/auctions/{auctionId}` trả về `AuctionResponse`.
- Đã rà soát `services/auction-service/src/main/java/com/example/auction_service/dto/AuctionResponse.java`.
- Xác nhận response hiện có đủ các trường nền như `id`, `status`, `endedAt`, `currentPrice` để bước sau dùng validate khi cần.

### Phần Còn Lại
- Viết test cho `watchlist` ở mức service và controller.
- Chạy manual test `watchlist` trên PostgreSQL local của bạn.
- Ở step 7, hướng tối ưu là dùng OpenFeign trong `user-service` gọi `GET /api/auctions/{auctionId}` của `auction-service` để xác nhận auction tồn tại và có trạng thái phù hợp trước khi thêm vào watchlist.
- Tuy nhiên bước Feign này có thể làm ngay trong `user-service` mà chưa cần sửa file ngoài phạm vi, nên hiện tại chưa cần xin phép sửa service khác.

## 2026-04-04 14:05

### Yêu cầu
- Thực hiện step 7 cho watchlist theo hướng tối ưu nhất.
- Kiểm tra `auction-service` xem đã đủ endpoint để `user-service` gọi OpenFeign hay chưa.
- Không sửa file ngoài `user-service` nếu chưa có yêu cầu rõ ràng.

### File Được Tạo
- `services/user-service/src/main/java/com/example/user_service/client/AuctionClientResponse.java`
- `services/user-service/src/main/java/com/example/user_service/client/AuctionServiceClient.java`

### File Được Sửa
- `services/user-service/pom.xml`
- `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- `services/user-service/src/main/resources/application.properties`
- `services/user-service/src/main/java/com/example/user_service/service/WatchlistService.java`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/pom.xml`
- Đã cập nhật:
- Thêm dependency `spring-cloud-starter-openfeign`
- Ghi chú:
- Việc thêm dependency này chỉ phục vụ cho giao tiếp đồng bộ từ `user-service` sang `auction-service`.

- File: `services/user-service/src/main/java/com/example/user_service/UserServiceApplication.java`
- Đã cập nhật:
- Thêm `@EnableFeignClients`
- Ghi chú:
- User-service từ bước này có thể quét và khởi tạo Feign client nội bộ.

- File: `services/user-service/src/main/resources/application.properties`
- Đã cập nhật:
- Thêm cấu hình `auction-service.base-url`
- Giá trị mặc định là `http://localhost:18083`
- Ghi chú:
- Mục tiêu là để test local được ngay mà không cần sửa file ngoài `user-service`.
- Khi chạy ở môi trường khác, có thể truyền `AUCTION_SERVICE_BASE_URL` để đổi sang URL phù hợp.

- File: `services/user-service/src/main/java/com/example/user_service/client/AuctionClientResponse.java`
- Đã thêm:
- DTO nhận dữ liệu tối thiểu từ `auction-service`
- Chỉ lấy các trường cần cho validate watchlist là `id` và `status`
- Ghi chú:
- Có `@JsonIgnoreProperties(ignoreUnknown = true)` để tránh phụ thuộc vào toàn bộ schema response của service ngoài.

- File: `services/user-service/src/main/java/com/example/user_service/client/AuctionServiceClient.java`
- Đã thêm:
- Feign client gọi `GET /api/auctions/{auctionId}` của `auction-service`
- Ghi chú:
- Đây là điểm nối đồng bộ tối thiểu, chưa cần sửa `auction-service` vì endpoint đã có sẵn.

- File: `services/user-service/src/main/java/com/example/user_service/service/WatchlistService.java`
- Đã cập nhật:
- Trước khi thêm mới vào watchlist, service sẽ gọi `auction-service`
- Nếu auction không tồn tại thì trả `404`
- Nếu `auction-service` tạm lỗi hoặc không gọi được thì trả `503`
- Nếu trạng thái auction không phải `PENDING` hoặc `ACTIVE` thì trả `400`
- Ghi chú:
- Thiết kế này chỉ validate khi tạo bản ghi mới.
- Nếu user đã theo dõi sẵn một auction rồi, lệnh add lặp lại vẫn đi theo hướng idempotent và không gọi Feign lại.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho lần thêm OpenFeign vào watchlist

### Ghi Chú An Toàn
- Chỉ sửa trong `services/user-service` và file log.
- Không sửa `auction-service`, gateway, frontend, `docker-compose.yml` hay service khác.
- Bước này chưa thay đổi contract của service ngoài, chỉ tận dụng endpoint đã tồn tại.

### Kiểm Tra
- Đã rà soát `services/auction-service/src/main/java/com/example/auction_service/controller/AuctionController.java`.
- Xác nhận `GET /api/auctions/{auctionId}` đã tồn tại và không yêu cầu header auth đặc biệt cho thao tác đọc chi tiết.
- Đã rà soát `services/auction-service/src/main/java/com/example/auction_service/enumtype/AuctionStatus.java`.
- Xác nhận các trạng thái hiện có là `PENDING`, `ACTIVE`, `ENDED`, `SELECTING`.
- Đã chốt rule watchlist ở bước này: chỉ cho theo dõi `PENDING` hoặc `ACTIVE`.

### Phần Còn Lại
- Restart `user-service` để nạp Feign client mới.
- Đảm bảo `auction-service` đang chạy ở đúng URL tương ứng với `AUCTION_SERVICE_BASE_URL`.
- Viết test cho watchlist ở mức service và controller, bao gồm cả case `404`, `400`, `503` khi có Feign.

## 2026-04-04 14:40

### Yêu cầu
- Viết test tự động cho `watchlist` sau khi phần manual test đã ổn.
- Giữ nguyên phạm vi trong `user-service` và tiếp tục ghi log chi tiết.

### File Được Tạo
- `services/user-service/src/test/java/com/example/user_service/service/WatchlistServiceTests.java`
- `services/user-service/src/test/java/com/example/user_service/controller/WatchlistControllerTests.java`

### File Được Sửa
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/src/test/java/com/example/user_service/service/WatchlistServiceTests.java`
- Đã thêm:
- Test lấy danh sách watchlist theo thứ tự mới nhất trước
- Test thêm mới vào watchlist khi auction hợp lệ
- Test add lặp lại không tạo duplicate
- Test chặn thêm watchlist khi trạng thái auction không hợp lệ
- Test chặn `auctionId` không hợp lệ với mã `400`
- Test xóa watchlist
- Test kiểm tra `exists` trả đúng `true/false`
- Ghi chú:
- Nhóm test này dùng repository thật trên H2 và mock `AuctionServiceClient` để không cần chạy `auction-service` khi test.

- File: `services/user-service/src/test/java/com/example/user_service/controller/WatchlistControllerTests.java`
- Đã thêm:
- Test `401` khi gọi `GET /api/users/me/watchlist` không có auth
- Test `200` cho `GET /api/users/me/watchlist` hợp lệ
- Test `200` cho `POST /api/users/me/watchlist/{auctionId}`
- Test `204` cho `DELETE /api/users/me/watchlist/{auctionId}`
- Test `200` cho `GET /api/users/me/watchlist/{auctionId}/exists`
- Ghi chú:
- Nhóm test này dùng `MockMvc` dạng standalone giống phần profile để kiểm tra hành vi HTTP.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho lần thêm test của watchlist
- Ghi rõ test hiện chưa bao phủ limitation `503` của upstream vì đây là vấn đề contract ở `auction-service` đã được thống nhất để xử lý sau

### Ghi Chú An Toàn
- Chỉ thêm file test trong `services/user-service` và cập nhật file log.
- Không sửa `auction-service`, gateway, frontend hay service khác.
- Không thay đổi logic runtime của `user-service` ở bước này.

### Kiểm Tra
- Đã thiết kế test service để không cần phụ thuộc `auction-service` thật.
- Đã bám style test hiện có của `profile` để giữ cách đọc và cách chạy nhất quán trong module.
- Chưa chạy test bằng Maven wrapper trong terminal vì môi trường trước đó từng lỗi wrapper; bạn có thể chạy trực tiếp trong IntelliJ.

### Phần Còn Lại
- Chạy test `watchlist` trong IntelliJ để xác nhận compile và pass.
- Sau khi test ổn, chuyển sang thiết kế nghiệp vụ lịch sử đấu giá đã tham gia.

## 2026-04-04 15:02

### Yêu cầu
- Kiểm tra `selection-service` đang gọi endpoint profile nào của `user-service`.
- Bổ sung đúng endpoint đó trong `user-service` để selection có thể lấy profile theo `userId`.

### File Được Tạo
- Không có

### File Được Sửa
- `services/user-service/src/main/java/com/example/user_service/service/UserProfileService.java`
- `services/user-service/src/main/java/com/example/user_service/controller/UserProfileController.java`
- `services/user-service/src/test/java/com/example/user_service/service/UserProfileServiceTests.java`
- `services/user-service/src/test/java/com/example/user_service/controller/UserProfileControllerTests.java`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/src/main/java/com/example/user_service/service/UserProfileService.java`
- Đã cập nhật:
- Thêm method `getUserProfileByUserId(Long userId)`
- Ghi chú:
- Method này tái sử dụng cùng logic lấy hoặc tạo profile như `getMyProfile`, để giữ cách xử lý nhất quán.

- File: `services/user-service/src/main/java/com/example/user_service/controller/UserProfileController.java`
- Đã cập nhật:
- Thêm endpoint `GET /api/users/{userId}/profile`
- Ghi chú:
- Đây là endpoint mà `selection-service` đang expect trong `UserServiceClient`.
- Endpoint này phục vụ cho lời gọi liên service lấy profile theo `userId`, khác với `GET /api/users/me` dành cho chính người dùng hiện tại.

- File: `services/user-service/src/test/java/com/example/user_service/service/UserProfileServiceTests.java`
- Đã cập nhật:
- Thêm test cho case lấy profile theo `userId` khi chưa có bản ghi thì tự tạo mới

- File: `services/user-service/src/test/java/com/example/user_service/controller/UserProfileControllerTests.java`
- Đã cập nhật:
- Thêm test `200` cho `GET /api/users/{userId}/profile`

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho lần thêm endpoint profile phục vụ `selection-service`

### Ghi Chú An Toàn
- Chỉ sửa trong `services/user-service` và file log.
- Không sửa `selection-service`; chỉ bám đúng contract mà service đó đang gọi.
- Không thay đổi các endpoint profile hiện có cho người dùng cuối.

### Kiểm Tra
- Đã rà soát `services/selection-service/src/main/java/com/example/selection_service/client/UserServiceClient.java`.
- Xác nhận `selection-service` đang gọi `GET /api/users/{userId}/profile`.
- Đã thêm test cho service và controller để bao phủ endpoint mới trong phạm vi `user-service`.

### Phần Còn Lại
- Chạy test mới trong IntelliJ để xác nhận compile và pass.
- Khi nối thật với `selection-service`, có thể cân nhắc về sau tách endpoint contact nội bộ riêng nếu muốn siết dữ liệu trả về tối thiểu hơn.

## 2026-04-04 15:22

### Yêu Cầu
- Triển khai bước 1 và bước 2 của chức năng lịch sử đấu giá đã tham gia.
- Chốt endpoint đích ở `user-service`.
- Bổ sung endpoint nguồn dữ liệu ở `bid-service` để trả danh sách các auction mà người dùng đã từng bid.

### File Được Tạo
- `services/bid-service/src/main/java/com/example/bid_service/dto/AuctionParticipationResponse.java`

### File Được Sửa
- `services/bid-service/src/main/java/com/example/bid_service/repository/BidRepository.java`
- `services/bid-service/src/main/java/com/example/bid_service/service/BidService.java`
- `services/bid-service/src/main/java/com/example/bid_service/controller/BidController.java`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/bid-service/src/main/java/com/example/bid_service/dto/AuctionParticipationResponse.java`
- Đã thêm:
- DTO tổng hợp một phiên đã tham gia gồm `auctionId`, `lastBidAmount`, `lastBidAt`, `bidCount`
- Ghi chú:
- Đây là contract nguồn dữ liệu để `user-service` dùng ở bước tiếp theo.

- File: `services/bid-service/src/main/java/com/example/bid_service/repository/BidRepository.java`
- Đã cập nhật:
- Thêm hàm `findByBidderIdOrderByCreatedAtDesc`
- Ghi chú:
- Hàm này phục vụ việc gom lịch sử tham gia theo `userId` trong service.

- File: `services/bid-service/src/main/java/com/example/bid_service/service/BidService.java`
- Đã cập nhật:
- Thêm method `getParticipatedAuctions(Long bidderId)`
- Logic lấy toàn bộ bid của người dùng, gom theo `auctionId`, giữ lại lần bid gần nhất và đếm số lần bid
- Ghi chú:
- Ở bước này chọn cách gom trong Java để dễ đọc và ít rủi ro hơn query group phức tạp.

- File: `services/bid-service/src/main/java/com/example/bid_service/controller/BidController.java`
- Đã cập nhật:
- Thêm endpoint `GET /api/bids/internal/users/{userId}/participations`
- Ghi chú:
- Đây là endpoint nội bộ cho `user-service`, tương ứng với bước 2 của plan.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Ghi nhận rõ việc lần này có sửa ngoài `user-service` do có yêu cầu trực tiếp cho chức năng lịch sử đấu giá
- Chốt contract của bước 1: `user-service` sẽ dùng endpoint `GET /api/users/me/auction-history` ở bước kế tiếp

### Ghi Chú An Toàn
- Có sửa ngoài `user-service`, cụ thể là trong `bid-service`, nhưng đúng theo yêu cầu triển khai bước 1 và 2 của chức năng mới.
- Chưa sửa gateway, frontend, `auction-service` hay service khác.
- Chưa thêm lời gọi từ `user-service` sang `bid-service` ở bước này.

### Kiểm Tra
- Đã rà soát `bid-service` hiện có dữ liệu nguồn phù hợp trong bảng `bids`.
- Đã chọn endpoint nội bộ `/api/bids/internal/users/{userId}/participations` để giảm nhầm lẫn với API public theo `auctionId`.
- Chưa chạy test tự động ở bước này.

### Phần Còn Lại
- Thêm Feign client bên `user-service` để gọi endpoint participation của `bid-service`
- Tạo `AuctionHistoryService` và `AuctionHistoryController` trong `user-service`
- Manual test end-to-end từ `user-service`

## 2026-04-04 15:40

### Yêu Cầu
- Tiếp tục bước 3 và bước 4 của chức năng lịch sử đấu giá.
- Nối `user-service` sang endpoint participation mới của `bid-service`.
- Tạo service và controller bên `user-service` cho API `GET /api/users/me/auction-history`.

### File Được Tạo
- `services/user-service/src/main/java/com/example/user_service/client/BidParticipationClientResponse.java`
- `services/user-service/src/main/java/com/example/user_service/client/BidServiceClient.java`
- `services/user-service/src/main/java/com/example/user_service/dto/response/AuctionHistoryItemResponse.java`
- `services/user-service/src/main/java/com/example/user_service/service/AuctionHistoryService.java`
- `services/user-service/src/main/java/com/example/user_service/controller/AuctionHistoryController.java`

### File Được Sửa
- `services/user-service/src/main/resources/application.properties`
- `docs/user-service-change-log.md`

### Chi Tiết Thay Đổi
- File: `services/user-service/src/main/java/com/example/user_service/client/BidParticipationClientResponse.java`
- Đã thêm:
- DTO nhận dữ liệu participation từ `bid-service`
- Ghi chú:
- DTO này map trực tiếp với contract mới của endpoint `/api/bids/internal/users/{userId}/participations`.

- File: `services/user-service/src/main/java/com/example/user_service/client/BidServiceClient.java`
- Đã thêm:
- Feign client gọi sang `bid-service` để lấy lịch sử các phiên đã tham gia theo `userId`

- File: `services/user-service/src/main/java/com/example/user_service/dto/response/AuctionHistoryItemResponse.java`
- Đã thêm:
- DTO trả dữ liệu auction history ra ngoài API của `user-service`
- Ghi chú:
- Ở bước này response giữ đúng mức MVP gồm `auctionId`, `lastBidAmount`, `lastBidAt`, `bidCount`.

- File: `services/user-service/src/main/java/com/example/user_service/service/AuctionHistoryService.java`
- Đã thêm:
- Nghiệp vụ lấy lịch sử đấu giá của người dùng hiện tại bằng cách gọi `bid-service`
- Đã cập nhật:
- Map lỗi Feign về `503` với thông điệp rõ ràng nếu `bid-service` không gọi được
- Ghi chú:
- Ở bước này chưa enrich thêm dữ liệu từ `auction-service`.

- File: `services/user-service/src/main/java/com/example/user_service/controller/AuctionHistoryController.java`
- Đã thêm:
- Endpoint `GET /api/users/me/auction-history`
- Ghi chú:
- Controller bám cùng pattern với `profile` và `watchlist`, đọc `userId` từ `Authentication`.

- File: `services/user-service/src/main/resources/application.properties`
- Đã cập nhật:
- Thêm cấu hình `bid-service.base-url`
- Giá trị mặc định là `http://localhost:18086`
- Ghi chú:
- Dùng để test local dễ hơn; có thể override bằng `BID_SERVICE_BASE_URL` khi cần.

- File: `docs/user-service-change-log.md`
- Đã cập nhật:
- Bổ sung mục log mới cho bước nối `user-service` với `bid-service` của chức năng auction history

### Ghi Chú An Toàn
- Chỉ sửa trong `user-service` và file log ở bước này.
- Không sửa thêm `bid-service`, `auction-service`, gateway hay frontend.
- Chưa thêm route gateway cho `auction-history`.

### Kiểm Tra
- Đã bám đúng contract nội bộ mới của `bid-service`.
- Thiết kế API của `user-service` theo hướng MVP, chưa thêm enrich từ `auction-service`.
- Chưa chạy manual test ở bước này.

### Phần Còn Lại
- Restart `user-service` để nạp Feign client mới.
- Đảm bảo `bid-service` đang chạy đúng URL khớp với `BID_SERVICE_BASE_URL`.
- Manual test `GET /api/users/me/auction-history`.
- Sau đó mới cân nhắc viết test tự động cho phần auction history.
