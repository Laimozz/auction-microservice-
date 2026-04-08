package com.example.user_service.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import com.example.user_service.dto.response.UserProfileResponse;
import com.example.user_service.service.UserProfileService;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Ghi chú:
 * Nhóm test này kiểm tra hành vi của controller profile ở mức HTTP mà không cần chạy toàn bộ server.
 */
@ExtendWith(MockitoExtension.class)
class UserProfileControllerTests {

    @Mock
    private UserProfileService userProfileService;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void khoi_tao_mockMvc() {
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();

        UserProfileController controller = new UserProfileController(userProfileService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
            .setValidator(validator)
            .build();
    }

    @Test
    void goi_get_me_khong_co_auth_thi_ra_401() throws Exception {
        mockMvc.perform(get("/api/users/me"))
            .andExpect(status().isUnauthorized());

        verifyNoInteractions(userProfileService);
    }

    @Test
    void put_me_voi_email_sai_format_thi_ra_400() throws Exception {
        String requestBody = """
            {
              "fullName": "Nguyen Van Test",
              "email": "email-sai-format",
              "phone": "0900000004"
            }
            """;

        mockMvc.perform(
                put("/api/users/me")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
                    .contentType(APPLICATION_JSON)
                    .content(requestBody)
            )
            .andExpect(status().isBadRequest());

        verifyNoInteractions(userProfileService);
    }

    @Test
    void get_profile_theo_user_id_hop_le_thi_ra_200() throws Exception {
        UserProfileResponse response = UserProfileResponse.builder()
            .id(2L)
            .userId(88L)
            .fullName("Nguoi Thang")
            .email("winner@example.com")
            .phone("0900000099")
            .reputationScore(7)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        when(userProfileService.getUserProfileByUserId(88L)).thenReturn(response);

        mockMvc.perform(get("/api/users/88/profile"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.userId").value(88))
            .andExpect(jsonPath("$.fullName").value("Nguoi Thang"))
            .andExpect(jsonPath("$.email").value("winner@example.com"))
            .andExpect(jsonPath("$.phone").value("0900000099"));
    }

    @Test
    void put_me_hop_le_thi_ra_200() throws Exception {
        UserProfileResponse response = UserProfileResponse.builder()
            .id(1L)
            .userId(15L)
            .fullName("Nguyen Van Test")
            .email("nguyenvantest@example.com")
            .phone("0900000004")
            .avatarUrl("https://example.com/avatar.png")
            .address("TP HCM")
            .bio("Ho so hop le")
            .reputationScore(10)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        when(userProfileService.updateMyProfile(eq(15L), any())).thenReturn(response);

        String requestBody = objectMapper.writeValueAsString(new RequestBodyHopLe());

        mockMvc.perform(
                put("/api/users/me")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
                    .contentType(APPLICATION_JSON)
                    .content(requestBody)
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.userId").value(15))
            .andExpect(jsonPath("$.fullName").value("Nguyen Van Test"))
            .andExpect(jsonPath("$.email").value("nguyenvantest@example.com"))
            .andExpect(jsonPath("$.reputationScore").value(10));
    }

    /**
     * Ghi chú:
     * Class phụ trợ nhỏ để tạo JSON request hợp lệ, giúp test dễ đọc hơn.
     */
    private static class RequestBodyHopLe {
        public String fullName = "Nguyen Van Test";
        public String email = "nguyenvantest@example.com";
        public String phone = "0900000004";
        public String avatarUrl = "https://example.com/avatar.png";
        public String address = "TP HCM";
        public String bio = "Ho so hop le";
    }
}
