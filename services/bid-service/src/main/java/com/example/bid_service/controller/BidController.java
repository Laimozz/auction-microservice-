package com.example.bid_service.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.bid_service.dto.AuctionParticipationResponse;
import com.example.bid_service.dto.BidRequest;
import com.example.bid_service.dto.BidResponse;
import com.example.bid_service.service.BidService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidService bidService;

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @PostMapping("/{auctionId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BidResponse> placeBid(
        @PathVariable Long auctionId,
        @Valid @RequestBody BidRequest request,
        Authentication authentication
    ) {
        Long bidderId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(bidService.placeBid(auctionId, bidderId, request));
    }

    @GetMapping("/{auctionId}/history")
    public ResponseEntity<List<BidResponse>> bidHistory(@PathVariable Long auctionId) {
        return ResponseEntity.ok(bidService.getBidHistory(auctionId));
    }

    @GetMapping("/{auctionId}/ranking")
    public ResponseEntity<List<BidResponse>> bidRanking(@PathVariable Long auctionId) {
        return ResponseEntity.ok(bidService.getBidRanking(auctionId));
    }

    @GetMapping("/my/participations")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AuctionParticipationResponse>> getMyParticipations(Authentication authentication) {
        Long bidderId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(bidService.getParticipatedAuctions(bidderId));
    }

    @GetMapping("/internal/users/{userId}/participations")
    public ResponseEntity<List<AuctionParticipationResponse>> getParticipations(@PathVariable Long userId) {
        return ResponseEntity.ok(bidService.getParticipatedAuctions(userId));
    }
}
