package com.example.bid_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.example.bid_service.dto.UserProfileResponse;

@FeignClient(name = "user-service")
public interface UserServiceClient {

    @GetMapping("/api/users/{userId}/profile")
    UserProfileResponse getUserProfile(@PathVariable("userId") Long userId);
}
