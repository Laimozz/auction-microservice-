package com.example.selection_service.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.selection_service.dto.request.UpdateSelectionStatusRequest;
import com.example.selection_service.dto.response.BidderContactResponse;
import com.example.selection_service.dto.response.SelectionResponse;
import com.example.selection_service.service.SelectionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/selections")
@RequiredArgsConstructor
public class SelectionController {

    private final SelectionService selectionService;

    // ─── Health check ────────────────────────────────────────────────────

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    // ─── Xác nhận kết quả đấu giá (tự động chọn người cao nhất) ─────────

    /**
     * POST /api/selections/auction/{auctionId}/confirm
     * Seller xác nhận kết quả → hệ thống tự động chọn người đấu giá cao nhất.
     */
    @PostMapping("/auction/{auctionId}/confirm")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<SelectionResponse> confirmAuctionResult(
        @PathVariable Long auctionId,
        Authentication authentication
    ) {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(selectionService.confirmAuctionResult(auctionId, sellerId));
    }

    // ─── Xem kết quả đấu giá ────────────────────────────────────────────

    /**
     * GET /api/selections/auction/{auctionId}
     * Xem ai thắng trong phiên đấu giá
     */
    @GetMapping("/auction/{auctionId}")
    public ResponseEntity<SelectionResponse> getSelectionByAuction(@PathVariable Long auctionId) {
        return ResponseEntity.ok(selectionService.getSelectionByAuction(auctionId));
    }

    // ─── Xem thông tin liên hệ người thắng ──────────────────────────────

    /**
     * GET /api/selections/{selectionId}/contact
     * Seller xem SĐT / email của người thắng.
     */
    @GetMapping("/{selectionId}/contact")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<BidderContactResponse> getWinnerContact(
        @PathVariable Long selectionId,
        Authentication authentication
    ) {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(selectionService.getWinnerContact(selectionId, sellerId));
    }

    // ─── Danh sách selections của seller ─────────────────────────────────

    /**
     * GET /api/selections/my
     * Seller xem tất cả kết quả đấu giá của mình.
     */
    @GetMapping("/my")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<List<SelectionResponse>> getMySelections(Authentication authentication) {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(selectionService.getMySelections(sellerId));
    }

    // ─── Cập nhật trạng thái ─────────────────────────────────────────────

    /**
     * PUT /api/selections/{selectionId}/status
     * Seller cập nhật trạng thái: CONTACTED, COMPLETED, CANCELLED
     */
    @PutMapping("/{selectionId}/status")
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<SelectionResponse> updateStatus(
        @PathVariable Long selectionId,
        @Valid @RequestBody UpdateSelectionStatusRequest request,
        Authentication authentication
    ) {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(selectionService.updateStatus(selectionId, sellerId, request.getStatus()));
    }
}
