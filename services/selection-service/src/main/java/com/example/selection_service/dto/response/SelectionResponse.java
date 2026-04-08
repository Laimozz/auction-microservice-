package com.example.selection_service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.selection_service.Enum.SelectionStatus;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SelectionResponse {
    private Long id;
    private Long auctionId;
    private Long sellerId;
    private Long winnerId;
    private BigDecimal winningBid;
    private SelectionStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
