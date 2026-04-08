package com.example.user_service.controller;

import static org.springframework.http.HttpStatus.UNAUTHORIZED;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.dto.response.WatchlistExistsResponse;
import com.example.user_service.dto.response.WatchlistItemResponse;
import com.example.user_service.service.WatchlistService;

import lombok.RequiredArgsConstructor;

/**
 * Ghi chú:
 * Controller này quản lý các API theo dõi phiên đấu giá yêu thích của người dùng hiện tại.
 */
@RestController
@RequestMapping("/api/users/me/watchlist")
@RequiredArgsConstructor
public class WatchlistController {

    private final WatchlistService watchlistService;

    @GetMapping
    public ResponseEntity<List<WatchlistItemResponse>> getMyWatchlist(Authentication authentication) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(watchlistService.getMyWatchlist(userId));
    }

    @PostMapping("/{auctionId}")
    public ResponseEntity<WatchlistItemResponse> addToWatchlist(
        Authentication authentication,
        @PathVariable Long auctionId
    ) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(watchlistService.addToWatchlist(userId, auctionId));
    }

    @DeleteMapping("/{auctionId}")
    public ResponseEntity<Void> removeFromWatchlist(
        Authentication authentication,
        @PathVariable Long auctionId
    ) {
        Long userId = extractUserId(authentication);
        watchlistService.removeFromWatchlist(userId, auctionId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{auctionId}/exists")
    public ResponseEntity<WatchlistExistsResponse> isInWatchlist(
        Authentication authentication,
        @PathVariable Long auctionId
    ) {
        Long userId = extractUserId(authentication);
        return ResponseEntity.ok(watchlistService.isInWatchlist(userId, auctionId));
    }

    private Long extractUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Không tìm thấy thông tin người dùng từ gateway");
        }
        return Long.parseLong(authentication.getName());
    }
}
