package com.example.selection_service.dto.response;

import lombok.Data;

/**
 * DTO nhận response từ user-service — map với UserProfileResponse bên user-service.
 */
@Data
public class UserProfileResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String avatarUrl;
    private String address;
}
