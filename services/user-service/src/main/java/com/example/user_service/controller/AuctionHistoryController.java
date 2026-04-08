package com.example.user_service.controller;

import static org.springframework.http.HttpStatus.UNAUTHORIZED;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.dto.response.AuctionHistoryItemResponse;
import com.example.user_service.service.AuctionHistoryService;

import lombok.RequiredArgsConstructor;

/**
 * Ghi chú:
 * Controller này trả về lịch sử các phiên đấu giá mà người dùng hiện tại đã từng tham gia.
 */
@RestController
@RequestMapping("/api/users/me/auction-history")
@RequiredArgsConstructor
public class AuctionHistoryController {

    private final AuctionHistoryService auctionHistoryService;

    @GetMapping
    public ResponseEntity<List<AuctionHistoryItemResponse>> getMyAuctionHistory(Authentication authentication) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(auctionHistoryService.getMyAuctionHistory(userId));
    }

    private Long extractUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Không tìm thấy thông tin người dùng từ gateway");
        }
        return Long.parseLong(authentication.getName());
    }
}
