package com.example.bid_service.dto;

import lombok.Data;

@Data
public class UserProfileResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String avatarUrl;
    private String address;
    private String bio;
    private Integer reputationScore;
}
