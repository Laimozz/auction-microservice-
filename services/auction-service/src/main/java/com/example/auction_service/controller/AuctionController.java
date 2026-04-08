package com.example.auction_service.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.springframework.http.HttpStatus.UNAUTHORIZED;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.auction_service.dto.AuctionResponse;
import com.example.auction_service.service.AuctionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auctions")
@RequiredArgsConstructor
public class AuctionController {

    private final AuctionService auctionService;

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    /**
     * POST /api/auctions/from-item/{itemId}
     * Seller tạo phiên đấu giá từ item đã APPROVED.
     */
    @PostMapping("/from-item/{itemId}")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<AuctionResponse> createFromItem(
        @PathVariable Long itemId,
        Authentication authentication
    ) {
        Long sellerId = Long.valueOf(authentication.getName());
        return ResponseEntity.ok(auctionService.createFromApprovedItem(itemId, sellerId));
    }

    /**
     * GET /api/auctions
     * Danh sách tất cả phiên đấu giá.
     */
    @GetMapping
    public ResponseEntity<List<AuctionResponse>> list() {
        return ResponseEntity.ok(auctionService.getAllAuctions());
    }

    /**
     * GET /api/auctions/my
     * Danh sách phiên đấu giá do seller hiện tại tạo.
     */
    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AuctionResponse>> myAuctions(Authentication authentication) {
        Long sellerId = extractUserId(authentication);
        return ResponseEntity.ok(auctionService.getAuctionsBySeller(sellerId));
    }

    /**
     * GET /api/auctions/{auctionId}
     * Chi tiết một phiên đấu giá.
     */
    @GetMapping("/{auctionId}")
    public ResponseEntity<AuctionResponse> detail(@PathVariable Long auctionId) {
        return ResponseEntity.ok(auctionService.getAuctionById(auctionId));
    }

    /**
     * PUT /api/auctions/{auctionId}/end
     * Seller kết thúc phiên thủ công.
     */
    @PutMapping("/{auctionId}/end")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<AuctionResponse> endAuction(
        @PathVariable Long auctionId,
        Authentication authentication
    ) {
        Long sellerId = Long.valueOf(authentication.getName());
        return ResponseEntity.ok(auctionService.endAuction(auctionId, sellerId));
    }

    /**
     * PUT /api/auctions/{auctionId}/selecting
     * Chuyển trạng thái sang SELECTING (gọi bởi selection-service).
     */
    @PutMapping("/{auctionId}/selecting")
    public ResponseEntity<AuctionResponse> markSelecting(@PathVariable Long auctionId) {
        return ResponseEntity.ok(auctionService.markSelecting(auctionId));
    }

    /**
     * PUT /api/auctions/{auctionId}/extend
     * Gia hạn thời gian kết thúc (gọi bởi bid-service khi anti-snipe kích hoạt).
     */
    @PutMapping("/{auctionId}/extend")
    public ResponseEntity<AuctionResponse> extendAuction(
        @PathVariable Long auctionId,
        @RequestParam(defaultValue = "5") int minutes
    ) {
        return ResponseEntity.ok(auctionService.extendAuction(auctionId, minutes));
    }

    /**
     * PUT /api/auctions/{auctionId}/bid-update
     * Cập nhật currentPrice và highestBidderId sau khi bid thành công (gọi bởi bid-service).
     */
    @PutMapping("/{auctionId}/bid-update")
    public ResponseEntity<Void> updateBid(
        @PathVariable Long auctionId,
        @RequestParam Long bidderId,
        @RequestParam BigDecimal amount
    ) {
        auctionService.updateCurrentBid(auctionId, bidderId, amount);
        return ResponseEntity.ok().build();
    }

    private Long extractUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Không tìm thấy thông tin người dùng từ gateway");
        }
        return Long.valueOf(authentication.getName());
    }
}
