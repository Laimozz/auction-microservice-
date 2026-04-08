package com.example.user_service.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Ghi chú:
 * DTO này dùng cho API cập nhật hồ sơ của người dùng hiện tại.
 */
@Data
public class UpdateMyProfileRequest {

    @Size(max = 100)
    private String fullName;

    @Email
    @Size(max = 255)
    private String email;

    @Size(max = 20)
    private String phone;

    @Size(max = 500)
    private String avatarUrl;

    @Size(max = 255)
    private String address;

    @Size(max = 1000)
    private String bio;
}
