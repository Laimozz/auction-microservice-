package com.example.user_service.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.user_service.dto.request.UpdateMyProfileRequest;
import com.example.user_service.dto.response.UserProfileResponse;
import com.example.user_service.entity.UserProfile;
import com.example.user_service.repository.UserProfileRepository;

import lombok.RequiredArgsConstructor;

/**
 * Ghi chú:
 * Service này xử lý nghiệp vụ hồ sơ người dùng ở mức tối thiểu để user-service có API đầu tiên.
 */
@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    @Transactional
    public UserProfileResponse getMyProfile(Long userId) {
        return toResponse(findOrCreateProfile(userId));
    }

    @Transactional
    public UserProfileResponse getUserProfileByUserId(Long userId) {
        return toResponse(findOrCreateProfile(userId));
    }

    @Transactional
    public UserProfileResponse updateMyProfile(Long userId, UpdateMyProfileRequest request) {
        UserProfile profile = findOrCreateProfile(userId);
        profile.setFullName(request.getFullName());
        profile.setEmail(request.getEmail());
        profile.setPhone(request.getPhone());
        profile.setAvatarUrl(request.getAvatarUrl());
        profile.setAddress(request.getAddress());
        profile.setBio(request.getBio());

        return toResponse(userProfileRepository.save(profile));
    }

    private UserProfile findOrCreateProfile(Long userId) {
        return userProfileRepository.findByUserId(userId)
            .orElseGet(() -> userProfileRepository.save(
                UserProfile.builder()
                    .userId(userId)
                    .build()
            ));
    }

    private UserProfileResponse toResponse(UserProfile profile) {
        return UserProfileResponse.builder()
            .id(profile.getId())
            .userId(profile.getUserId())
            .fullName(profile.getFullName())
            .email(profile.getEmail())
            .phone(profile.getPhone())
            .avatarUrl(profile.getAvatarUrl())
            .address(profile.getAddress())
            .bio(profile.getBio())
            .reputationScore(profile.getReputationScore())
            .createdAt(profile.getCreatedAt())
            .updatedAt(profile.getUpdatedAt())
            .build();
    }
}
