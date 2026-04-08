package com.example.user_service.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.dto.request.UpdateMyProfileRequest;
import com.example.user_service.dto.response.UserProfileResponse;
import com.example.user_service.service.UserProfileService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

/**
 * Ghi chú:
 * Controller này quản lý các API hồ sơ cá nhân của người dùng hiện tại.
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserProfileService userProfileService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(Authentication authentication) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(userProfileService.getMyProfile(userId));
    }

    /**
     * Ghi chú:
     * Endpoint này phục vụ cho lời gọi liên service, hiện được selection-service dùng để lấy profile theo userId.
     */
    @GetMapping("/{userId}/profile")
    public ResponseEntity<UserProfileResponse> getUserProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userProfileService.getUserProfileByUserId(userId));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMyProfile(
        Authentication authentication,
        @Valid @RequestBody UpdateMyProfileRequest request
    ) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(userProfileService.updateMyProfile(userId, request));
    }

    private Long extractUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Không tìm thấy thông tin người dùng từ gateway");
        }
        return Long.parseLong(authentication.getName());
    }
}
