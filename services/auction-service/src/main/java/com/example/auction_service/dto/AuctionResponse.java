package com.example.auction_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.auction_service.enumtype.AuctionStatus;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuctionResponse {
    private Long id;
    private Long itemId;
    private Long sellerId;
    private BigDecimal startingPrice;
    private BigDecimal bidStep;
    private BigDecimal currentPrice;
    private Long highestBidderId;
    private AuctionStatus status;
    private LocalDateTime endedAt;
    private LocalDateTime createdAt;
}
