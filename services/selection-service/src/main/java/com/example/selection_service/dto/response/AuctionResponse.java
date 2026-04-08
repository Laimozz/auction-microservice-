package com.example.selection_service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;

/**
 * DTO nhận response từ auction-service — map với AuctionResponse bên auction-service.
 */
@Data
public class AuctionResponse {
    private Long id;
    private Long itemId;
    private Long sellerId;
    private BigDecimal startingPrice;
    private BigDecimal currentPrice;
    private Long highestBidderId;
    private String status;
    private LocalDateTime createdAt;
}
