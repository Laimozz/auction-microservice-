package com.example.user_service.client;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Getter;
import lombok.Setter;

/**
 * Ghi chú:
 * DTO này nhận dữ liệu participation từ bid-service để phục vụ lịch sử đấu giá.
 */
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class BidParticipationClientResponse {

    private Long auctionId;

    private BigDecimal lastBidAmount;

    private LocalDateTime lastBidAt;

    private Integer bidCount;
}
