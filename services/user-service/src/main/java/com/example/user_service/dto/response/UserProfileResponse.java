package com.example.user_service.dto.response;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Value;

/**
 * Ghi chú:
 * DTO trả dữ liệu hồ sơ người dùng ra ngoài API.
 */
@Value
@Builder
public class UserProfileResponse {
    Long id;
    Long userId;
    String fullName;
    String email;
    String phone;
    String avatarUrl;
    String address;
    String bio;
    Integer reputationScore;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
