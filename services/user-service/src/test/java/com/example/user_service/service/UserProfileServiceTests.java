package com.example.user_service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.example.user_service.dto.request.UpdateMyProfileRequest;
import com.example.user_service.dto.response.UserProfileResponse;
import com.example.user_service.entity.UserProfile;
import com.example.user_service.repository.UserProfileRepository;

/**
 * Ghi chú:
 * Nhóm test này kiểm tra nghiệp vụ profile bằng service thật và database test H2.
 */
@SpringBootTest
class UserProfileServiceTests {

    @Autowired
    private UserProfileService userProfileService;

    @Autowired
    private UserProfileRepository userProfileRepository;

    @BeforeEach
    void lam_sach_du_lieu() {
        userProfileRepository.deleteAll();
    }

    @Test
    void getMyProfile_khi_chua_co_record_thi_tao_moi() {
        Long userId = 101L;

        UserProfileResponse response = userProfileService.getMyProfile(userId);

        assertNotNull(response.getId());
        assertEquals(userId, response.getUserId());
        assertEquals(0, response.getReputationScore());
        assertTrue(userProfileRepository.findByUserId(userId).isPresent());
    }

    @Test
    void getMyProfile_khi_da_co_record_thi_tra_dung_du_lieu() {
        UserProfile profile = userProfileRepository.save(
            UserProfile.builder()
                .userId(202L)
                .fullName("Nguyen Van A")
                .email("a@example.com")
                .phone("0900000001")
                .address("Ha Noi")
                .bio("Nguoi dung da ton tai")
                .reputationScore(15)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build()
        );

        UserProfileResponse response = userProfileService.getMyProfile(profile.getUserId());

        assertEquals(profile.getUserId(), response.getUserId());
        assertEquals("Nguyen Van A", response.getFullName());
        assertEquals("a@example.com", response.getEmail());
        assertEquals(15, response.getReputationScore());
    }

    @Test
    void getUserProfileByUserId_khi_chua_co_record_thi_tao_moi() {
        Long userId = 909L;

        UserProfileResponse response = userProfileService.getUserProfileByUserId(userId);

        assertNotNull(response.getId());
        assertEquals(userId, response.getUserId());
        assertTrue(userProfileRepository.findByUserId(userId).isPresent());
    }

    @Test
    void updateMyProfile_cap_nhat_dung_cac_truong() {
        UpdateMyProfileRequest request = new UpdateMyProfileRequest();
        request.setFullName("Tran Thi B");
        request.setEmail("b@example.com");
        request.setPhone("0900000002");
        request.setAvatarUrl("https://example.com/avatar-b.png");
        request.setAddress("Da Nang");
        request.setBio("Cap nhat ho so");

        UserProfileResponse response = userProfileService.updateMyProfile(303L, request);
        UserProfile savedProfile = userProfileRepository.findByUserId(303L).orElseThrow();

        assertEquals("Tran Thi B", response.getFullName());
        assertEquals("b@example.com", response.getEmail());
        assertEquals("0900000002", response.getPhone());
        assertEquals("https://example.com/avatar-b.png", response.getAvatarUrl());
        assertEquals("Da Nang", response.getAddress());
        assertEquals("Cap nhat ho so", response.getBio());

        assertEquals("Tran Thi B", savedProfile.getFullName());
        assertEquals("b@example.com", savedProfile.getEmail());
        assertEquals("0900000002", savedProfile.getPhone());
    }

    @Test
    void reputationScore_khong_bi_request_ghi_de() {
        UserProfile profile = userProfileRepository.save(
            UserProfile.builder()
                .userId(404L)
                .fullName("Le Van C")
                .email("c@example.com")
                .reputationScore(88)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build()
        );

        UpdateMyProfileRequest request = new UpdateMyProfileRequest();
        request.setFullName("Le Van C Moi");
        request.setEmail("c-moi@example.com");
        request.setPhone("0900000003");

        UserProfileResponse response = userProfileService.updateMyProfile(profile.getUserId(), request);
        UserProfile savedProfile = userProfileRepository.findByUserId(profile.getUserId()).orElseThrow();

        assertEquals(88, response.getReputationScore());
        assertEquals(88, savedProfile.getReputationScore());
        assertEquals("Le Van C Moi", savedProfile.getFullName());
        assertEquals("c-moi@example.com", savedProfile.getEmail());
    }
}
