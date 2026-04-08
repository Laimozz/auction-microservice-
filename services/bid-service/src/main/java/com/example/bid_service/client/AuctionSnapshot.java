package com.example.bid_service.client;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;

/**
 * DTO nhận response từ auction-service.
 * Map với AuctionResponse phía auction-service.
 */
@Data
public class AuctionSnapshot {
    private Long id;
    private Long itemId;
    private Long sellerId;
    private BigDecimal startingPrice;
    private BigDecimal bidStep;
    private BigDecimal currentPrice;
    private Long highestBidderId;
    private String status;       // PENDING, ACTIVE, ENDED, SELECTING
    private LocalDateTime endedAt;
    private LocalDateTime createdAt;
}
