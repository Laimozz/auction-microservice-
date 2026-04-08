package com.example.selection_service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;

/**
 * DTO nhận response từ bid-service — map với BidResponse bên bid-service.
 */
@Data
public class BidResponse {
    private Long id;
    private Long auctionId;
    private Long bidderId;
    private BigDecimal amount;
    private LocalDateTime createdAt;
}
