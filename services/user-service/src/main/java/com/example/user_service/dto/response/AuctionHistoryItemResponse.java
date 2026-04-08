package com.example.user_service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Ghi chú:
 * DTO này trả về một phiên đấu giá mà người dùng đã từng tham gia.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuctionHistoryItemResponse {

    private Long auctionId;

    private BigDecimal lastBidAmount;

    private LocalDateTime lastBidAt;

    private Integer bidCount;
}
