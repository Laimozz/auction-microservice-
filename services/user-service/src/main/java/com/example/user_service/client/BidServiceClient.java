package com.example.user_service.client;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Ghi chú:
 * Feign client này dùng để lấy lịch sử các phiên mà người dùng đã từng tham gia bid.
 */
@FeignClient(name = "bid-service", url = "${bid-service.base-url}")
public interface BidServiceClient {

    @GetMapping("/api/bids/internal/users/{userId}/participations")
    List<BidParticipationClientResponse> getParticipations(@PathVariable("userId") Long userId);
}
