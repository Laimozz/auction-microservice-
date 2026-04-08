package com.example.selection_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.example.selection_service.dto.response.UserProfileResponse;

@FeignClient(name = "user-service")
public interface UserServiceClient {

    /**
     * Lấy hồ sơ user theo userId.
     *
     * TODO: Hiện tại user-service chỉ có GET /api/users/me (lấy profile của chính mình).
     *       Cần bổ sung endpoint GET /api/users/{userId}/profile bên user-service
     *       để cho phép service khác truy vấn profile theo userId.
     */
    @GetMapping("/api/users/{userId}/profile")
    UserProfileResponse getUserProfile(@PathVariable("userId") Long userId);
}
