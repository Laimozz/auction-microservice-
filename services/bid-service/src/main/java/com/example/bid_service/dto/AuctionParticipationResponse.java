package com.example.bid_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

/**
 * Ghi chú:
 * DTO này đại diện cho một phiên đấu giá mà người dùng đã từng tham gia bid.
 */
@Data
@Builder
public class AuctionParticipationResponse {
    private Long auctionId;
    private BigDecimal lastBidAmount;
    private LocalDateTime lastBidAt;
    private Integer bidCount;
}
